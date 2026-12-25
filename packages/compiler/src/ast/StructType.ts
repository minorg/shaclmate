import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import { PropertyPath } from "@rdfx/resource";
import type { NodeKind } from "@shaclmate/shacl-ast";
import type { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { AbstractConstruct } from "./AbstractConstruct.js";
import { AbstractType } from "./AbstractType.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import { arrayEquals } from "./equals.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IriType } from "./IriType.js";
import { literalToJson } from "./literalToJson.js";
import { Type } from "./Type.js";

export class StructType extends AbstractType {
  /**
   * Fields of this StructType.
   *
   * Mutable to support cycle-handling logic in the compiler.
   */
  readonly #fields: StructType.Field[] = [];

  private finalized: boolean = false;

  /**
   * If true, declarations associated with this StructType should be exported from the generated module(s).
   *
   * Corresponds to the export keyword in TypeScript.
   * Defaults to true.
   */
  readonly export: boolean;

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
   * SHACL types (https://www.w3.org/TR/shacl/#dfn-shacl-types) of this struct, derived from sh:class.
   */
  readonly shaclTypes: readonly NamedNode[];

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
    shaclTypes,
    synthetic,
    tsImports,
    ...superParameters
  }: {
    export: boolean;
    extern: boolean;
    identifierType: BlankNodeType | IdentifierType | IriType;
    shaclTypes: readonly NamedNode[];
    synthetic: boolean;
    tsImports: readonly string[];
  } & ConstructorParameters<typeof AbstractType>[0]) {
    super(superParameters);
    this.export = superParameters["export"];
    this.extern = extern;
    this.identifierType = identifierType;
    this.shaclTypes = shaclTypes;
    this.synthetic = synthetic;
    this.tsImports = tsImports;
  }

  get fields(): readonly StructType.Field[] {
    if (!this.finalized) {
      throw new Error(`${this.shapeIdentifier} is not finalized`);
    }
    return this.#fields;
  }

  get hasFields(): boolean {
    return this.#fields.length > 0;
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

  override toJSON() {
    return {
      ...super.toJSON(),
      shaclTypes: this.shaclTypes.length > 0 ? this.shaclTypes : undefined,
      synthetic: this.synthetic ? true : undefined,
    };
  }

  with({ name }: { name?: Maybe<string> }): StructType {
    const result = new StructType({
      comments: this.comments,
      export: this.export,
      extern: this.extern,
      identifierType: this.identifierType,
      labels: this.labels,
      name: name ?? this.name,
      shaclTypes: this.shaclTypes,
      shapeIdentifier: this.shapeIdentifier,
      synthetic: this.synthetic,
      tsImports: this.tsImports,
    });
    for (const field of this.fields) {
      // Assumes finalized
      result.addField(field);
    }
    result.finalize();
    return result;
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
     * Name of the JSON object member corresponding to this field.
     */
    readonly jsonName: string;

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
      mutable,
      jsonName,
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
      jsonName: string;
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
      this.mutable = mutable;
      this.jsonName = jsonName;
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
        descriptions:
          this.descriptions.length > 0
            ? this.descriptions.map(literalToJson)
            : undefined,
        mutable: this.mutable ? true : undefined,
        name: this.name,
        order: this.order,
        path: PropertyPath.toString(this.path),
        recursive: this.recursive ? true : undefined,
        shapeIdentifier: this.shapeIdentifier,
        type: this.type.toJSON(),
      };
    }

    with({ structType }: { structType?: StructType }): Field {
      return new Field({
        comments: this.comments,
        descriptions: this.descriptions,
        display: this.display,
        jsonName: this.jsonName,
        labels: this.labels,
        mutable: this.mutable,
        name: this.name,
        order: this.order,
        path: this.path,
        shapeIdentifier: this.shapeIdentifier,
        structType: structType ?? this.structType,
        type: this.type,
      });
    }
  }
}
