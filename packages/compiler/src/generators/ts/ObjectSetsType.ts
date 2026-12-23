import type { Logger } from "@rdfx/logger";
import { camelCase, trainCase } from "change-case";
import plur from "plur";
import type { AbstractUserDefinedType } from "./AbstractUserDefinedType.js";
import type { ObjectDiscriminatedUnionType } from "./ObjectDiscriminatedUnionType.js";
import type { ObjectIntersectionType } from "./ObjectIntersectionType.js";
import type { ObjectType } from "./ObjectType.js";
import type { Reusables } from "./Reusables.js";
import type { TsGenerator } from "./TsGenerator.js";
import { type Code, code, joinCode } from "./ts-poet-wrapper.js";

export class ObjectSetsType {
  private readonly configuration: TsGenerator.Configuration;
  private readonly namedObjectTypes: readonly (
    | ObjectDiscriminatedUnionType
    | ObjectIntersectionType
    | ObjectType
  )[];
  private readonly reusables: Reusables;

  constructor({
    configuration,
    namedObjectTypes,
    reusables,
  }: {
    configuration: TsGenerator.Configuration;
    logger: Logger;
    namedObjectTypes: readonly (
      | ObjectDiscriminatedUnionType
      | ObjectIntersectionType
      | ObjectType
    )[];
    reusables: Reusables;
  }) {
    this.configuration = configuration;
    this.namedObjectTypes = namedObjectTypes;
    this.reusables = reusables;
  }

  get declaration(): Code {
    const objectSetTypes = this.namedObjectTypes.reduce(
      (acc, namedObjectType) => {
        namedObjectType.objectSetType.ifJust((objectSetType) => {
          acc[ObjectSetsType.propertyName(namedObjectType)] = objectSetType;
        });
        return acc;
      },
      {} as Record<string, AbstractUserDefinedType.ObjectSetType>,
    );

    const syntheticNamePrefix = this.configuration.syntheticNamePrefix;

    if (Object.keys(objectSetTypes).length === 0) {
      return code`export type ${syntheticNamePrefix}ObjectSets = Record<string, never>;`;
    }

    const declarations: Code[] = [];
    const companionObjectDeclarations: Record<string, Code> = {};

    declarations.push(code`\
export interface ${syntheticNamePrefix}ObjectSets {
${joinCode(
  Object.entries(objectSetTypes).map(
    ([propertyName, objectSetType]) =>
      code`${propertyName}: ${objectSetType.expression};`,
  ),
  { on: "\n" },
)}
}`);

    if (this.configuration.features.has("RdfjsDatasetObjectSet")) {
      companionObjectDeclarations["fromRdfjsDataset"] = code`\
export function fromRdfjsDataset(dataset: ${this.reusables.imports.DatasetCore}, options?: { graph?: Exclude<${this.reusables.imports.Quad_Graph}, ${this.reusables.imports.Variable}> }): ${syntheticNamePrefix}ObjectSets {
  const objectSets: Partial<${syntheticNamePrefix}ObjectSets> = {};
  const delegateOptions = { ...options, objectSets: objectSets as ${syntheticNamePrefix}ObjectSets };
  ${joinCode(
    Object.entries(objectSetTypes).map(
      ([propertyName, objectSetType]) =>
        code`objectSets.${propertyName} = ${objectSetType.expression}.fromRdfjsDataset(dataset, delegateOptions);`,
    ),
    { on: "\n" },
  )}
  return objectSets as ${syntheticNamePrefix}ObjectSets;
}`;
    }

    if (this.configuration.features.has("SparqlObjectSet")) {
      companionObjectDeclarations["fromSparql"] = code`\
export function fromSparql(sparqlClient: ${this.reusables.snippets.SparqlQueryClient}, options?: { graph?: Exclude<${this.reusables.imports.Quad_Graph}, ${this.reusables.imports.Variable}> }): ${syntheticNamePrefix}ObjectSets {
  const objectSets: Partial<${syntheticNamePrefix}ObjectSets> = {};
  const delegateOptions = { ...options, objectSets: objectSets as ${syntheticNamePrefix}ObjectSets };
  ${joinCode(
    Object.entries(objectSetTypes).map(
      ([propertyName, objectSetType]) =>
        code`objectSets.${propertyName} = ${objectSetType.expression}.fromSparql(sparqlClient, delegateOptions);`,
    ),
    { on: "\n" },
  )}
  return objectSets as ${syntheticNamePrefix}ObjectSets;
}`;
    }

    if (Object.keys(companionObjectDeclarations).length > 0) {
      declarations.push(code`\
export namespace ${syntheticNamePrefix}ObjectSets {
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

  static propertyName(
    namedObjectType:
      | ObjectDiscriminatedUnionType
      | ObjectIntersectionType
      | ObjectType,
  ): string {
    const nameParts = trainCase(namedObjectType.name.unsafeCoerce()).split("-");
    return camelCase(
      `${nameParts.slice(0, nameParts.length - 1).join("")}${plur(nameParts[nameParts.length - 1])}`,
    );
  }
}
