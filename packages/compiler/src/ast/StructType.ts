import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";
import { PropertyPath } from "@rdfx/resource";
import type { NodeKind } from "@shaclmate/shacl-ast";
import { rdf } from "@tpluscode/rdf-ns-builders";
import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { AbstractConstruct } from "./AbstractConstruct.js";
import { AbstractType } from "./AbstractType.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import { DefaultValueType } from "./DefaultValueType.js";
import { arrayEquals } from "./equals.js";
import type { IdentifierType } from "./IdentifierType.js";
import { IriType } from "./IriType.js";
import { literalToJson } from "./literalToJson.js";
import { OptionType } from "./OptionType.js";
import { SetType } from "./SetType.js";
import { Type } from "./Type.js";

function mergeTerms<TermT extends BlankNode | Literal | NamedNode>(
  inNewTerms: Iterable<TermT>,
  outMergedTerms: TermT[],
): void {
  for (const newTerm of inNewTerms) {
    if (!outMergedTerms.some((mergedTerm) => mergedTerm.equals(newTerm))) {
      outMergedTerms.push(newTerm);
    }
  }
}

export class StructType extends AbstractType {
  private finalized: boolean = false;

  /**
   * Fields of this StructType.
   *
   * Mutable to support cycle-handling logic in the compiler.
   */
  readonly #fields: StructType.Field[] = [];

  /**
   * If true, the code for this StructType is defined externally and should not be generated.
   *
   * Defaults to false.
   */
  readonly extern: boolean;

  /**
   * Identifier type, derived from the node shape's node kinds.
   */
  readonly identifierType: BlankNodeType | IdentifierType | IriType;

  /**
   * Type discriminant.
   */
  readonly kind = "Struct";

  /**
   * Fixed node kinds.
   */
  override readonly nodeKinds = nodeKinds;

  /**
   * Was this type synthesized or did it come from SHACL?
   */
  readonly synthetic: boolean;

  /**
   * TypeScript imports to add to generated code.
   *
   * This is often used in conjunction with extern=true to import the extern'd StructType code in order for generated
   * code to reference it.
   *
   * import { MyType } from "./MyType.js"
   */
  readonly tsImports: readonly string[];

  constructor({
    extern,
    identifierType,
    synthetic,
    tsImports,
    ...superParameters
  }: {
    extern: boolean;
    identifierType: BlankNodeType | IdentifierType | IriType;
    synthetic: boolean;
    tsImports: readonly string[];
  } & ConstructorParameters<typeof AbstractType>[0]) {
    super(superParameters);
    this.extern = extern;
    this.identifierType = identifierType;
    this.synthetic = synthetic;
    this.tsImports = tsImports;
  }

  get fields(): readonly StructType.Field[] {
    if (!this.finalized) {
      throw new Error(`${this} is not finalized`);
    }
    return this.#fields;
  }

  finalize(): void {
    invariant(!this.finalized);

    this.#fields.sort((left, right) => {
      if (left.order < right.order) {
        return -1;
      }
      if (left.order > right.order) {
        return 1;
      }
      return 0;
    });

    this.finalized = true;
  }

  // get identifierField(): Maybe<StructType.IdentifierField> {
  //   return Maybe.fromNullable(
  //     this.fields.find((field) => field.kind === "Identifier"),
  //   );
  // }

  override get recursive(): boolean {
    return this.fields.some((field) => field.recursive);
  }

  addField(field: StructType.Field): void {
    invariant(!this.finalized, "struct type is already finalized");
    invariant(
      Object.is(field.structType, this),
      "field has unexpected .structType",
    );
    this.#fields.push(field);
  }

  override equals(other: StructType): boolean {
    // Don't recurse
    return this.shapeIdentifier.equals(other.shapeIdentifier);
  }

  @Memoize()
  get rdfType(): Maybe<
    DefaultValueType<IriType> | IriType | OptionType<IriType> | SetType<IriType>
  > {
    // Pick up the first field with sh:path rdf:type if there is one.
    let rdfType:
      | DefaultValueType<IriType>
      | IriType
      | OptionType<IriType>
      | SetType<IriType>
      | undefined;
    let rdfItemType: IriType | undefined;
    for (const field of this.fields) {
      if (!PropertyPath.equals(field.path, rdf.type)) {
        continue;
      }

      switch (field.type.kind) {
        case "Iri":
          rdfItemType = field.type;
          rdfType = field.type;
          break;
        case "DefaultValue":
        case "Option":
        case "Set":
          if (field.type.itemType.kind === "Iri") {
            rdfType = field.type as
              | DefaultValueType<IriType>
              | OptionType<IriType>
              | SetType<IriType>;
          }
      }

      break;
    }

    if (!rdfType) {
      // Common case, no property shape on sh:path rdf:type
      if (this.identifierType.classes.length > 0) {
        // The struct node shape had an sh:class, use that.
        return Maybe.of(new IriType(this.identifierType));
      } else {
        return Maybe.empty();
      }
    }

    if (this.identifierType.classes.length === 0) {
      // No sh:class on the struct node shape
      return Maybe.of(rdfType);
    }

    // Combine the sh:class on the struct node shape with the rdf:type property shape
    const classSet = new TermSet<NamedNode>();
    for (const class_ of this.identifierType.classes) {
      classSet.add(class_);
    }
    invariant(rdfItemType);
    for (const class_ of rdfItemType.classes) {
      classSet.add(class_);
    }

    const mergedRdfItemType = new IriType({
      classes: [...classSet],
      comments: rdfItemType.comments,
      hasValue: rdfItemType.hasValue,
      in: rdfItemType.in,
      labels: rdfItemType.labels,
      name: rdfItemType.name,
      shapeIdentifier: rdfItemType.shapeIdentifier,
    });

    switch (rdfType.kind) {
      case "DefaultValue":
        return Maybe.of(
          new DefaultValueType({
            defaultValue: rdfType.defaultValue,
            itemType: mergedRdfItemType,
          }),
        );
      case "Iri":
        return Maybe.of(mergedRdfItemType);
      case "Option":
        return Maybe.of(
          new OptionType({
            itemType: mergedRdfItemType,
          }),
        );
      case "Set":
        return Maybe.of(
          new SetType({
            hasValues: rdfType.hasValues,
            itemType: mergedRdfItemType,
            minCount: rdfType.minCount,
            mutable: rdfType.mutable,
          }),
        );
      default:
        rdfType satisfies never;
        throw new RangeError();
    }
  }

  override toJSON() {
    return {
      ...super.toJSON(),
      synthetic: this.synthetic ? true : undefined,
    };
  }
}

const nodeKinds: ReadonlySet<NodeKind> = new Set(["BlankNode", "IRI"]);

export namespace StructType {
  /**
   * Struct field derived from a SHACL property shape.
   */
  export class Field extends AbstractConstruct {
    /**
     * StructType this field belongs to.
     */
    readonly structType: StructType;

    /**
     * Descriptions from sh:description.
     */
    readonly descriptions: readonly Literal[];

    /**
     * Should the field and its value be displayed in a toString()-type representation?
     */
    readonly display: boolean;

    /**
     * Minimum cardinality of this field, derived from sh:minCount.
     */
    readonly minCount: bigint;

    /**
     * The field should be mutable in generated code i.e., it should be re-assignable. The field value may or may
     * not be mutable.
     */
    readonly mutable: boolean;

    /**
     * Name of this field, derived from shaclmate:name, sh:name, sh:path, or a label.
     */
    readonly name: string;

    /**
     * Relative order of this field, derived from sh:order.
     */
    readonly order: number;

    /**
     * SHACL property path (https://www.w3.org/TR/shacl/#field-paths)
     */
    readonly path: PropertyPath;

    /**
     * Identifier of the field shape.
     */
    readonly shapeIdentifier: BlankNode | NamedNode;

    /**
     * Type of this field.
     */
    readonly type: Type;

    constructor({
      descriptions,
      display,
      minCount,
      mutable,
      name,
      order,
      path,
      shapeIdentifier,
      structType,
      type,
      ...superParameters
    }: {
      descriptions: readonly Literal[];
      display: boolean;
      minCount: bigint;
      mutable: boolean;
      name: string;
      order: number;
      path: PropertyPath;
      shapeIdentifier: BlankNode | NamedNode;
      structType: StructType;
      type: Type;
    } & ConstructorParameters<typeof AbstractConstruct>[0]) {
      super(superParameters);
      this.descriptions = descriptions;
      this.display = display;
      this.minCount = minCount;
      this.mutable = mutable;
      this.name = name;
      this.order = order;
      this.path = path;
      this.shapeIdentifier = shapeIdentifier;
      this.structType = structType;
      this.type = type;
    }

    override equals(other: Field): boolean {
      return this.shapeIdentifier.equals(other.shapeIdentifier);
    }

    @Memoize()
    get recursive(): boolean {
      const DEBUG = false;

      const rootField = this;
      const rootStructType = this.structType;

      function helper(
        stack: {
          field: StructType.Field;
          fieldType?: readonly Type[];
          structType: StructType;
        }[],
      ): boolean {
        const currentStackFrame = stack.at(-1)!;
        const { field, fieldType, structType } = currentStackFrame;

        if (DEBUG) {
          process.stderr.write(
            `${[
              stack.length.toString(),
              rootField,
              rootStructType,
              field,
              fieldType
                ? `[${fieldType.map(Type.toString).join(", ")}]`
                : "undefined",
              structType,
            ].join(",")}\n`,
          );
        }

        for (const lowerStackFrame of stack.slice(0, -1)) {
          if (
            !Type.equals(
              currentStackFrame.structType,
              lowerStackFrame.structType,
            )
          ) {
            continue;
          }
          if (!currentStackFrame.field.equals(lowerStackFrame.field)) {
            continue;
          }
          if (
            !arrayEquals(Type.equals)(
              currentStackFrame.fieldType ?? [],
              lowerStackFrame.fieldType ?? [],
            )
          ) {
            continue;
          }

          // We've seen this combination before and don't want to recurse further, to avoid infinite recursion
          if (DEBUG) {
            process.stderr.write("recursion detected, halting");
          }
          return true;
        }

        if (!fieldType) {
          return helper(
            stack.concat({
              field,
              fieldType: [field.type],
              structType,
            }),
          );
        }

        invariant(fieldType.length > 0);
        const currentFieldType = fieldType.at(-1)!;

        switch (currentFieldType.kind) {
          case "BlankNode":
          case "Identifier":
          case "Iri":
          case "Literal":
          case "Term":
            return false;
          case "LazyOption":
          case "LazySet":
          case "Lazy": {
            if (
              helper(
                stack.concat({
                  field,
                  fieldType: fieldType.concat(currentFieldType.partialType),
                  structType,
                }),
              )
            ) {
              return true;
            }

            if (
              helper(
                stack.concat({
                  field,
                  fieldType: fieldType.concat(currentFieldType.resolveType),
                  structType,
                }),
              )
            ) {
              return true;
            }

            return false;
          }

          case "Struct": {
            if (DEBUG) {
              process.stderr.write(`recurse into ${currentFieldType}`);
            }
            for (const field of currentFieldType.fields) {
              if (
                helper(
                  stack.concat({
                    structType: currentFieldType,
                    field,
                  }),
                )
              ) {
                return true;
              }
            }

            return false;
          }
          case "Intersection":
          case "DiscriminatedUnion": {
            if (DEBUG) {
              process.stderr.write(`recurse into ${currentFieldType}`);
            }
            for (const member of currentFieldType.members) {
              if (
                helper(
                  stack.concat({
                    field,
                    fieldType: fieldType.concat(member.type),
                    structType,
                  }),
                )
              ) {
                return true;
              }
            }
            return false;
          }
          case "DefaultValue":
          case "List":
          case "Option":
          case "Set":
            return helper(
              stack.concat({
                field,
                fieldType: fieldType.concat(currentFieldType.itemType),
                structType,
              }),
            );
        }
      }

      return helper([{ structType: rootStructType, field: rootField }]);
    }

    override toJSON() {
      return {
        ...super.toJSON(),
        comments:
          this.comments.length > 0
            ? this.comments.map(literalToJson)
            : undefined,
        descriptions:
          this.descriptions.length > 0
            ? this.descriptions.map(literalToJson)
            : undefined,
        labels: !this.labels.isEmpty ? this.labels.toJSON() : undefined,
        mutable: this.mutable ? true : undefined,
        name: this.name,
        order: this.order,
        path: PropertyPath.toString(this.path),
        recursive: this.recursive ? true : undefined,
        shapeIdentifier: this.shapeIdentifier,
        type: this.type.toJSON(),
      };
    }
  }
}
