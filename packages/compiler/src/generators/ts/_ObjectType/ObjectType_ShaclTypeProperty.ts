import type { NamedNode } from "@rdfjs/types";
import { rdf, rdfs } from "@tpluscode/rdf-ns-builders";

import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";

import type { SchemaObject } from "../SchemaObject.js";
import {
  arrayOf,
  type Code,
  code,
  joinCode,
  literalOf,
} from "../ts-poet-wrapper.js";
import { ObjectType_AbstractProperty } from "./ObjectType_AbstractProperty.js";

export class ObjectType_ShaclTypeProperty extends ObjectType_AbstractProperty {
  override readonly createFunctionParameter: ObjectType_AbstractProperty["createFunctionParameter"] =
    Maybe.empty();
  override readonly declaration: ObjectType_AbstractProperty["declaration"] =
    Maybe.empty();
  override readonly filterProperty: ObjectType_AbstractProperty["filterProperty"] =
    Maybe.empty();
  override readonly graphqlField: ObjectType_AbstractProperty["graphqlField"] =
    Maybe.empty();
  override readonly hashFunctionParameter: ObjectType_AbstractProperty["hashFunctionParameter"] =
    Maybe.empty();
  override readonly kind = "ShaclType";
  override readonly mutable = false;
  override readonly recursive = false;
  readonly shaclTypes: readonly NamedNode[];

  constructor({
    configuration,
    shaclTypes,
    ...superParameters
  }: {
    shaclTypes: readonly NamedNode[];
  } & Omit<
    ConstructorParameters<typeof ObjectType_AbstractProperty>[0],
    "comments" | "descriptions" | "labels" | "name"
  >) {
    super({
      ...superParameters,
      comments: [],
      configuration,
      descriptions: [],
      labels: ObjectType_AbstractProperty.LabelsByType.empty,
      name: `${configuration.syntheticNamePrefix}shaclType`,
    });
    this.shaclTypes = shaclTypes;
    invariant(shaclTypes.length > 0);
  }

  @Memoize()
  get jsonObjectMember(): ObjectType_AbstractProperty["jsonObjectMember"] {
    return Maybe.of({
      description: Maybe.empty(),
      label: Maybe.empty(),
      name: "@type",
      optional: false,
      recursive: this.recursive,
      type:
        this.shaclTypes.length === 1
          ? this.jsonTypeFactory.createJsonStringType({
              default: this.shaclTypes[0].value,
            })
          : this.jsonTypeFactory.createJsonArrayType(
              this.jsonTypeFactory.createJsonStringType(),
              {
                default: this.shaclTypes.map((shaclType) => shaclType.value),
                minCount: 1n,
              },
            ),
      uiSchemaElement: Maybe.empty(),
    });
  }

  @Memoize()
  override get schema(): Maybe<SchemaObject<SchemaObject.UserDefinedType>> {
    // Will be part of the ObjectType's schema
    return Maybe.empty();
  }

  @Memoize()
  private get shaclTypesExpression(): Code {
    return this.objectType.schemaVariable
      .map(
        (objectTypeSchemaVariable) =>
          code`${objectTypeSchemaVariable}.shaclTypes`,
      )
      .orDefaultLazy(
        () =>
          code`${arrayOf(...this.shaclTypes.map((shaclType) => this.rdfjsTermExpression(shaclType)))}`,
      );
  }

  override createInitializer(): Maybe<Code> {
    return Maybe.empty();
  }

  @Memoize()
  override equalsExpression(): Maybe<Code> {
    return Maybe.empty();
  }

  @Memoize()
  override filterExpression(): Maybe<Code> {
    return Maybe.empty();
  }

  override fromJsonObjectInitializer(): Maybe<Code> {
    return Maybe.empty();
  }

  override fromRdfResourceValuesInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["fromRdfResourceValuesInitializer"]
  >[0]): Maybe<Code> {
    const { options: _options, ...otherVariables } = variables;
    const parameters: Record<string, Code> = otherVariables;
    parameters["shaclTypes"] = this.shaclTypesExpression;
    return Maybe.of(
      code`${this.name}: ${this.reusables.snippets.ShaclTypeProperty_fromRdf}(${parameters})`,
    );
  }

  override hashStatements(): readonly Code[] {
    return [];
  }

  override sparqlConstructTriplesExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["sparqlConstructTriplesExpression"]
  >[0]): Maybe<Code> {
    const rdfClassVariable = code`${this.reusables.imports.dataFactory}.variable!(\`\${${variables.variablePrefix}}RdfClass\`)`;
    const rdfTypeVariable = code`${this.reusables.imports.dataFactory}.variable!(\`\${${variables.variablePrefix}}RdfType\`)`;
    return Maybe.of(
      code`${variables.ignoreRdfType} ? [] : [${joinCode(
        [
          code`{ subject: ${variables.focusIdentifier}, predicate: ${this.rdfjsTermExpression(rdf.type)}, object: ${rdfTypeVariable} }`,
          code`{ subject: ${rdfTypeVariable}, predicate: ${this.rdfjsTermExpression(rdfs.subClassOf)}, object: ${rdfClassVariable} }`,
        ],
        {
          on: ",",
        },
      )}]`,
    );
  }

  override sparqlWherePatternsExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["sparqlWherePatternsExpression"]
  >[0]): ReturnType<
    ObjectType_AbstractProperty["sparqlWherePatternsExpression"]
  > {
    const rdfClassVariable = code`${this.reusables.imports.dataFactory}.variable!(\`\${${variables.variablePrefix}}RdfClass\`)`;
    const rdfTypeVariable = code`${this.reusables.imports.dataFactory}.variable!(\`\${${variables.variablePrefix}}RdfType\`)`;

    let patterns: Code[] = [];
    for (const [shaclTypeI, shaclType] of this.shaclTypes.entries()) {
      patterns.push(
        code`${this.reusables.snippets.sparqlInstancesOfPattern}({ rdfType: ${this.objectType.schemaVariable.map((objectTypeSchemaVariable) => code`${objectTypeSchemaVariable}.shaclTypes[${literalOf(shaclTypeI)}]`).orDefault(this.rdfjsTermExpression(shaclType))}, subject: ${variables.focusIdentifier} })`,
      );
    }
    // Pull in any rdf:type on the instance.
    patterns = patterns.concat(
      code`{ triples: [{ subject: ${variables.focusIdentifier}, predicate: ${this.rdfjsTermExpression(rdf.type)}, object: ${rdfTypeVariable} }], type: "bgp" as const }`,
      code`{
patterns: [
  {
    triples: [
      {
        subject: ${rdfTypeVariable},
        predicate: {
          items: [${this.rdfjsTermExpression(rdfs.subClassOf)}],
          pathType: "+" as const,
          type: "path" as const
        },
        object: ${rdfClassVariable}
      }
    ],
    type: "bgp" as const
  }
],
type: "optional" as const
}`,
    );

    return Maybe.of({
      patterns: code`${variables.ignoreRdfType} ? [] : [${joinCode(patterns, {
        on: ",",
      })}]`,
    });
  }

  @Memoize()
  override toJsonObjectInitializer(): Maybe<Code> {
    return Maybe.of(
      code`"@type":
          ${
            this.shaclTypes.length === 1
              ? code`${literalOf(this.shaclTypes[0].value)}`
              : code`${arrayOf(...this.shaclTypes.map((shaclType) => shaclType.value))}`
          }`,
    );
  }

  override toLoggableInitializer(): Maybe<Code> {
    return Maybe.empty();
  }

  override toRdfResourceValuesStatements({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toRdfResourceValuesStatements"]
  >[0]): readonly Code[] {
    return [
      code`\
if (!${variables.ignoreRdfType}) {
  ${variables.resource}.add(${this.rdfjsTermExpression(rdf.type)}, ${this.shaclTypesExpression}, ${variables.graph});
}`,
    ];
  }

  override toStringInitializer(): Maybe<Code> {
    return Maybe.empty();
  }

  override typeGuardExpression(): Maybe<Code> {
    return Maybe.empty();
  }
}
