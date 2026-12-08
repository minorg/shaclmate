import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import { PropertyPath } from "@rdfx/resource";
import type { NodeKind } from "@shaclmate/shacl-ast";

import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";

import { AbstractType } from "./AbstractType.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import { arrayEquals } from "./equals.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IriType } from "./IriType.js";
import type { LabelsByType } from "./LabelsByType.js";
import { literalToJson } from "./literalToJson.js";
import { Type } from "./Type.js";

export class StructType extends AbstractType {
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
   * The expected rdf:type of instances of this StructType.
   *
   * This is usually the identifier of an sh:NodeShape that is also an rdfs:Class (i.e., a node shape with implicit
   * class targets).
   */
  readonly fromRdfType: Maybe<NamedNode>;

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
   * rdf:type's that will be added to this object when it's serialized toRdf.
   *
   * This is usually the identifier of an sh:NodeShape that is also an rdfs:Class (i.e., a node shape with implicit
   * class targets).
   */
  readonly toRdfTypes: readonly NamedNode[];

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
    fromRdfType,
    identifierType,
    synthetic,
    toRdfTypes,
    tsImports,
    ...superParameters
  }: {
    extern: boolean;
    fromRdfType: Maybe<NamedNode>;
    identifierType: BlankNodeType | IdentifierType | IriType;
    synthetic: boolean;
    toRdfTypes: readonly NamedNode[];
    tsImports: readonly string[];
  } & ConstructorParameters<typeof AbstractType>[0]) {
    super(superParameters);
    this.extern = extern;
    this.fromRdfType = fromRdfType;
    this.identifierType = identifierType;
    this.synthetic = synthetic;
    this.toRdfTypes = toRdfTypes;
    this.tsImports = tsImports;
  }

  get fields(): readonly StructType.Field[] {
    return this.#fields;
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

  sortFields(): void {
    this.#fields.sort((left, right) => {
      if (left.order < right.order) {
        return -1;
      }
      if (left.order > right.order) {
        return 1;
      }
      return 0;
    });
  }

  override toJSON() {
    return {
      ...super.toJSON(),
      fromRdfType: this.fromRdfType.extract(),
      synthetic: this.synthetic ? true : undefined,
      toRdfTypes: this.toRdfTypes.length > 0 ? this.toRdfTypes : undefined,
    };
  }
}

const nodeKinds: ReadonlySet<NodeKind> = new Set(["BlankNode", "IRI"]);

export namespace StructType {
  abstract class AbstractField {
    /**
     * Type discriminant.
     */
    abstract readonly kind: "Identifier" | "Shacl";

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

    constructor({ structType }: { structType: StructType }) {
      this.structType = structType;
    }

    toJSON() {
      return {
        kind: this.kind,
      };
    }

    toString(): string {
      return JSON.stringify(this.toJSON());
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
    } & ConstructorParameters<typeof AbstractField>[0]) {
      super(superParameters);
      this.type = type;
    }
  }

  export class ShaclField extends AbstractField {
    /**
     * Documentation comments from rdfs:comment.
     */
    readonly comments: readonly Literal[];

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
     * Human-readable labels from various sources.
     */
    readonly labels: LabelsByType;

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
      comments,
      descriptions,
      display,
      labels,
      minCount,
      mutable,
      name,
      order,
      path,
      shapeIdentifier,
      type,
      ...superParameters
    }: {
      comments: readonly Literal[];
      descriptions: readonly Literal[];
      display: boolean;
      labels: LabelsByType;
      minCount: bigint;
      mutable: boolean;
      name: string;
      order: number;
      path: PropertyPath;
      shapeIdentifier: BlankNode | NamedNode;
      type: Type;
    } & ConstructorParameters<typeof AbstractField>[0]) {
      super(superParameters);
      this.comments = comments;
      this.descriptions = descriptions;
      this.display = display;
      this.labels = labels;
      this.minCount = minCount;
      this.mutable = mutable;
      this.name = name;
      this.order = order;
      this.path = path;
      this.shapeIdentifier = shapeIdentifier;
      this.type = type;
    }

    equals(other: ShaclField): boolean {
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

  export type Field = IdentifierField | ShaclField;
}
