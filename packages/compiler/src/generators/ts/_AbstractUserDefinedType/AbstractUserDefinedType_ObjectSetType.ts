import { Memoize } from "typescript-memoize";

import type { ObjectDiscriminatedUnionType } from "../ObjectDiscriminatedUnionType.js";
import type { ObjectIntersectionType } from "../ObjectIntersectionType.js";
import type { ObjectType } from "../ObjectType.js";
import type { Reusables } from "../Reusables.js";
import type { TsGenerator } from "../TsGenerator.js";
import { arrayOf, type Code, code, joinCode } from "../ts-poet-wrapper.js";

export class AbstractUserDefinedType_ObjectSetType {
  private readonly configuration: TsGenerator.Configuration;
  private readonly objectType:
    | ObjectDiscriminatedUnionType
    | ObjectIntersectionType
    | ObjectType;
  private readonly reusables: Reusables;

  constructor({
    configuration,
    objectType,
    reusables,
  }: {
    configuration: TsGenerator.Configuration;
    objectType:
      | ObjectDiscriminatedUnionType
      | ObjectIntersectionType
      | ObjectType;
    reusables: Reusables;
  }) {
    this.configuration = configuration;
    this.objectType = objectType;
    this.reusables = reusables;
  }

  get declaration(): Code {
    const objectTypeName = this.objectType.name.unsafeCoerce();

    const typeParameters = code`<${this.objectType.discriminatedType.unsafeCoerce().expression}, ${objectTypeName}.Filter, ${this.objectType.identifierTypeAlias}>`;

    const declarations: Code[] = [
      code`export type ObjectSet = ${this.reusables.snippets.ObjectSet}${typeParameters};`,
    ];

    const companionObjectDeclarations: Record<string, Code> = {};

    const syntheticNamePrefix = this.configuration.syntheticNamePrefix;
    if (this.configuration.features.has("RdfjsDatasetObjectSet")) {
      declarations.push(
        code`export type RdfjsDatasetObjectSet = ${this.reusables.snippets.RdfjsDatasetObjectSet}${typeParameters};`,
      );

      let companionObjectsExpression: Code;
      if (this.objectType.kind === "ObjectDiscriminatedUnion") {
        /**
         * Recursively flatten the object discriminated unions members into an array of arrays of SHACL types.
         */
        function shaclTypesExpressions(
          memberObjectType:
            | ObjectDiscriminatedUnionType
            | ObjectIntersectionType
            | ObjectType,
        ): readonly Code[] {
          switch (memberObjectType.kind) {
            case "Object":
            case "ObjectIntersection":
              return [
                memberObjectType.shaclTypesExpression.orDefault(code`[]`),
              ];
            case "ObjectDiscriminatedUnion":
              return memberObjectType.members.flatMap((member) =>
                shaclTypesExpressions(member.type),
              );
          }
        }

        companionObjectsExpression = code`${arrayOf(
          ...this.objectType.members.map(
            (member) =>
              code`${{
                filter: this.objectType.filterFunction.annotatedUsage,
                fromRdfResource:
                  this.objectType.fromRdfResourceFunction.annotatedUsage,
                shaclTypes: code`${arrayOf(...shaclTypesExpressions(member.type))}`,
              }}`,
          ),
        )}`;
      } else {
        companionObjectsExpression = code`[${{
          filter: this.objectType.filterFunction.annotatedUsage,
          fromRdfResource:
            this.objectType.fromRdfResourceFunction.annotatedUsage,
          shaclTypes: [
            this.objectType.shaclTypesExpression.orDefault(code`[]`),
          ],
        }}]`;
      }

      companionObjectDeclarations["fromRdfjsDataset"] = code`\
export function fromRdfjsDataset(dataset: ${this.reusables.imports.DatasetCore}, options?: { graph?: Exclude<${this.reusables.imports.Quad_Graph}, ${this.reusables.imports.Variable}>; objectSets?: ${syntheticNamePrefix}ObjectSets }): RdfjsDatasetObjectSet {
  return new ${this.reusables.snippets.RdfjsDatasetObjectSet}({ companionObjects: ${companionObjectsExpression}, dataset, graph: options?.graph, objectSets: options?.objectSets });
}`;
    }

    if (this.configuration.features.has("SparqlObjectSet")) {
      declarations.push(
        code`export type SparqlObjectSet = ${this.reusables.snippets.SparqlObjectSet}${typeParameters};`,
      );

      companionObjectDeclarations["fromSparql"] = code`\
export function fromSparql(sparqlClient: ${this.reusables.snippets.SparqlQueryClient}, options?: { graph?: Exclude<${this.reusables.imports.Quad_Graph}, ${this.reusables.imports.Variable}>; objectSets?: ${syntheticNamePrefix}ObjectSets }): SparqlObjectSet {
  return new ${this.reusables.snippets.SparqlObjectSet}({ companionObject: ${this.objectType.expression}, graph: options?.graph, objectSets: options?.objectSets, sparqlClient });
}`;
    }

    if (Object.keys(companionObjectDeclarations).length > 0) {
      declarations.push(code`\
export namespace ObjectSet {
${joinCode(
  Object.entries(companionObjectDeclarations)
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map((_) => _[1]),
  { on: "\n\n" },
)}
}`);
    }

    return joinCode(declarations, { on: "\n\n" });
  }

  expression(
    type: "ObjectSet" | "RdfjsDatasetObjectSet" | "SparqlObjectSet",
  ): Code {
    return code`${this.objectType.name.unsafeCoerce()}.${type}`;
  }
}
