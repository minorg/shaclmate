import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import { PropertyPath } from "@rdfx/resource";
import type { NodeKind } from "@shaclmate/shacl-ast";

import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { AbstractConstruct } from "./AbstractConstruct.js";
import { AbstractType } from "./AbstractType.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import type { DefaultValueType } from "./DefaultValueType.js";
import { arrayEquals } from "./equals.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IriType } from "./IriType.js";
import { LabelsByType } from "./LabelsByType.js";
import { literalToJson } from "./literalToJson.js";
import type { OptionType } from "./OptionType.js";
import type { SetType } from "./SetType.js";
import { Type } from "./Type.js";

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

  get identifierField(): Maybe<StructType.IdentifierField> {
    return Maybe.fromNullable(
      this.fields.find((field) => field.kind === "Identifier"),
    );
  }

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

  override toJSON() {
    return {
      ...super.toJSON(),
      synthetic: this.synthetic ? true : undefined,
    };
  }
}

const nodeKinds: ReadonlySet<NodeKind> = new Set(["BlankNode", "IRI"]);

export namespace StructType {
  abstract class AbstractField extends AbstractConstruct {
    /**
     * Type discriminant.
     */
    abstract readonly kind: "Identifier" | "RdfType" | "Shacl";

    /**
     * Relative order of this field among the fields of the struct.
     */
    abstract readonly order: number;

    /**
     * Does the field directly or indirectly reference the StructType itself?
     */
    abstract readonly recursive: boolean;

    /**
     * StructType this field belongs to.
     */
    readonly structType: StructType;

    constructor({
      structType,
      ...superParameters
    }: { structType: StructType } & ConstructorParameters<
      typeof AbstractConstruct
    >[0]) {
      super(superParameters);
      this.structType = structType;
    }

    override toJSON() {
      return {
        ...super.toJSON(),
        kind: this.kind,
      };
    }
  }

  export class IdentifierField extends AbstractField {
    override readonly kind = "Identifier";
    override readonly order = 0;
    override readonly recursive = false;

    /**
     * Identifier type.
     */
    readonly type: BlankNodeType | IdentifierType | IriType;

    constructor({
      type,
      ...superParameters
    }: {
      type: BlankNodeType | IdentifierType | IriType;
    } & Omit<
      ConstructorParameters<typeof AbstractField>[0],
      "comments" | "labels"
    >) {
      super({ ...superParameters, comments: [], labels: LabelsByType.empty });
      this.type = type;
    }
  }

  /**
   * Struct field derived from sh:class on a SHACL node shape or a SHACL property shape on rdf:type.
   */
  export class RdfTypeField extends AbstractField {
    override readonly kind = "RdfType";
    override readonly order = 0;
    override readonly recursive = false;

    /**
     * Classes of the struct, derived from sh:class.
     *
     * sh:class considers subclasses while sh:hasValue and sh:in do not.
     *
     * sh:hasValue and sh:in are properties of the objects of (?struct, rdf:type, ?object),
     * and can be checked without considering any other triples. That's why
     * those constraints are folded into the type (IriType or cardinalities of it)
     * while sh:class is treated separately.
     */
    readonly classes: readonly NamedNode[];

    /**
     *
     */
    readonly type:
      | DefaultValueType<IriType>
      | IriType
      | OptionType<IriType>
      | SetType<IriType>;

    constructor({
      classes,
      type,
      ...superParameters
    }: {
      classes: readonly NamedNode[];
      type: RdfTypeField["type"];
    } & Omit<
      ConstructorParameters<typeof AbstractField>[0],
      "comments" | "labels"
    >) {
      super({ ...superParameters, comments: [], labels: LabelsByType.empty });
      this.classes = classes;
      this.type = type;
    }
  }

  /**
   * Struct field derived from a SHACL property shape.
   */
  export class ShaclField extends AbstractField {
    /**
     * Descriptions from sh:description.
     */
    readonly descriptions: readonly Literal[];

    /**
     * Should the field and its value be displayed in a toString()-type representation?
     */
    readonly display: boolean;

    /**
     * Type discriminant.
     */
    override readonly kind = "Shacl";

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
      type: Type;
    } & ConstructorParameters<typeof AbstractField>[0]) {
      super(superParameters);
      this.descriptions = descriptions;
      this.display = display;
      this.minCount = minCount;
      this.mutable = mutable;
      this.name = name;
      this.order = order;
      this.path = path;
      this.shapeIdentifier = shapeIdentifier;
      this.type = type;
    }

    override equals(other: ShaclField): boolean {
      return this.shapeIdentifier.equals(other.shapeIdentifier);
    }

    @Memoize()
    override get recursive(): boolean {
      const DEBUG = false;

      const rootField = this;
      const rootStructType = this.structType;

      function helper(
        stack: {
          field: StructType.ShaclField;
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
                field.kind === "Shacl" &&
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

  export type Field = IdentifierField | RdfTypeField | ShaclField;
}
