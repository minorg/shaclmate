import type { BlankNode, NamedNode } from "@rdfjs/types";

import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";
import type { AbstractType_DiscriminatedType } from "./_AbstractType/AbstractType_DiscriminatedType.js";
import { AbstractType_FromJsFunction } from "./_AbstractType/AbstractType_FromJsFunction.js";
import { AbstractType_GraphqlType } from "./_AbstractType/AbstractType_GraphqlType.js";
import type {
  AbstractType_JsonType,
  AbstractType_JsonTypeFactory,
} from "./_AbstractType/AbstractType_JsonType.js";
import { AbstractType_JsType } from "./_AbstractType/AbstractType_JsType.js";
import { AbstractConstruct } from "./AbstractConstruct.js";
import type { Callable } from "./Callable.js";
import { SchemaObject } from "./SchemaObject.js";
import {
  type Code,
  code,
  def,
  joinCode,
  literalOf,
} from "./ts-poet-wrapper.js";

/**
 * Abstract base class all types.
 */
export abstract class AbstractType extends AbstractConstruct {
  /**
   * If true, export declarations associated with this type from the generated module.
   */
  readonly export: boolean;

  /**
   * Inline TypeScript type expression.
   */
  protected abstract readonly inlineExpression: Code;

  /**
   * Factory for AbstractType.JsonType.
   */
  protected readonly jsonTypeFactory: AbstractType.JsonTypeFactory;

  /**
   * A version of this type with an intrinsic discriminant property.
   */
  abstract readonly discriminatedType: Maybe<AbstractType.DiscriminatedType>;

  /**
   * A function that compares two property values of this type, returning a $EqualsResult.
   */
  abstract readonly equalsFunction: Callable;

  /**
   * A function that takes a filter of filterType (below) and a value of this type
   * and returns true if the value passes the filter.
   */
  abstract readonly filterFunction: Callable;

  /**
   * Composite type for filtering instances of this type e.g., SomeObject.Filter with filters for each property.
   */
  abstract readonly filterType: Code;

  /**
   * Function that converts a value of one or more source JavaScript types to this type and returns Either<Error, ThisType>.
   *
   * The source types should include this type.
   *
   * The function should not perform validation (e.g., checking array lengths). That will be done by validationFunction in conjunction with this function.
   *
   * If unspecified, uses an identity function (i.e., function identity(value: ThisType): Either<Error, ThisType>).
   */
  abstract readonly fromJsFunction: Maybe<AbstractType.FromJsFunction>;

  /**
   * A function that converts an instance of jsonObjectType to an Either<Error, ThisType>.
   */
  abstract readonly fromJsonObjectFunction: Callable;

  /**
   * A function that converts an instance of jsonValueType to an Either<Error, ThisType>.
   */
  abstract readonly fromJsonValueFunction: Callable;

  /**
   * A FromRdfResourceValuesFunction that converts a Either<Error, rdfjsResource.Resource.Values> to a
   * Either<Error, rdfjsResource.Resource.Values<this type>>.
   *
   * These functions are used to deserialize property values in an ObjectType, either directly (a property with this type) or indirectly (a property with a type like OptionType
   * that has a type parameter of this type).
   *
   * Some types need to filter on the set of all objects/values of a (subject, predicate). For example, all sh:hasValue values must be present in the set for any values
   * to be considered valid. Similarly, values may also need to be sorted. For example, specifying preferredLanguages should sort the values in the order of the specified languages so that the first value
   * (if it exists) is always of the first preferred language.
   *
   * The function takes two parameters, a rdfjsResource.Resource.Values and a parameters object with the following parameters:
   *   context: unanticipated properties (...) passed to Object.fromRdf
   *   focusResource: the Resource passed to Object.fromRdf
   *   graph: DefaultGraph | NamedNode | undefined to match (subject, predicate, object) triples in; if undefined, match triples in all graphs
   *   ignoreRdfType: whether the RDF type of objects/object unions should be ignored
   *   objectSets: the $ObjectSets passed to Object.fromRdf
   *   preferredLanguages: the preferred languages array (e.g., ["en"]) passed to Object.fromRdf
   *   propertyPath: the PropertyPath of the object's property
   */
  abstract readonly fromRdfResourceValuesFunction: Callable;

  /**
   * Declarations for GraphQL arguments to pass to this the graphqlResolveExpression.
   */
  abstract readonly graphqlArgs: Maybe<
    Record<
      string,
      {
        type: Code;
      }
    >
  >;

  /**
   * GraphQL-compatible version of the type.
   */
  abstract readonly graphqlType: AbstractType.GraphqlType;

  /**
   * A function that takes a  Hasher and a value of this type, calls hasher.update on the value, and returns the Hasher.
   */
  abstract readonly hashFunction: Callable;

  /**
   * JavaScript type(s) the type.
   */
  abstract readonly jsTypes: readonly AbstractType.JsType[];

  /**
   * JSON object form of this type.
   */
  abstract readonly jsonObjectType: AbstractType.JsonType & {
    readonly kind: "JsonDiscriminatedUnion" | "JsonIntersection" | "JsonObject";
  };

  /**
   * JSON value form of this type. May be the same as the JSON object form.
   */
  abstract readonly jsonValueType: AbstractType.JsonType;

  /**
   * Type discriminant.
   */
  abstract readonly kind: string;

  /**
   * Is a value of this type mutable?
   */
  abstract readonly mutable: boolean;

  /**
   * Name for this type.
   */
  readonly name: Maybe<string>;

  /**
   * Does this type directly or indirectly reference itself?
   */
  abstract readonly recursive: boolean;

  /**
   * Is this type an ObjectType or does it reference an object type?
   */
  abstract readonly referencesNamedType: boolean;

  /**
   * Identifier of the shape this type was derived from.
   */
  readonly shapeIdentifier: BlankNode | NamedNode;

  /**
   * A function that converts an instance of this type to the jsonObjectType.
   */
  abstract readonly toJsonObjectFunction: Callable;

  /**
   * A function that converts an instance of this type to the jsonValueType.
   */
  abstract readonly toJsonValueFunction: Callable;

  /**
   * The type(s) of the array elements produced by the toRdfResourceValuesExpression.
   */
  abstract readonly toRdfResourceValueTypes: ReadonlySet<
    "BlankNode" | "NamedNode" | "Literal"
  >;

  /**
   * A type guard function of the form
   *   (x: unknown) => x is ThisType
   * that returns true if x is a value of ThisType.
   */
  abstract readonly typeGuardFunction: Callable;

  /**
   * Function that takes
   * - a schema of this.schema.type
   * - a value of this.type
   *
   * and validates the value against the schema, returning
   * - Left(Error) if validation fails or
   * - Right(the value) if validatios succeeds
   *
   * If unspecified, uses an identity function (i.e., function identity(schema: unknown, value: ThisType): Either<Error, ThisType>).
   */
  abstract readonly validationFunction: Maybe<Callable>;

  /**
   * A ValueSparqlConstructTriplesFunction that returns an array of sparqljs.Triple's for a property value of this type.
   *
   * The function takes a parameters object with the following parameters:
   * - filter: an instance of filterType | undefined
   * - ignoreRdfType: boolean
   * - schema: instance of this.schema.type
   * - valueVariable: rdfjs.Variable of the value of this type
   * - variablePrefix: string prefix to use for new variables
   */
  abstract readonly valueSparqlConstructTriplesFunction: Callable;

  /**
   * A ValueSparqlWherePatternsFunction that returns an array of SparqlPattern's for a property value of this type.
   *
   * The function takes a parameters object with the following parameters:
   * - filter: an instance of filterType | undefined
   * - preferredLanguages: array of preferred language code (strings) | undefined
   * - propertyPatterns: array of sparqljs.Pattern's for the property; may be empty
   * - schema: instance of this.schema.type
   * - valueVariable: rdfjs.Variable of the value of this type
   * - variablePrefix: string prefix to use for new variables
   */
  abstract readonly valueSparqlWherePatternsFunction: Callable;

  constructor({
    jsonTypeFactory,
    name,
    shapeIdentifier,
    ...superParameters
  }: {
    export: boolean;
    jsonTypeFactory: AbstractType.JsonTypeFactory;
    name: Maybe<string>;
    shapeIdentifier: BlankNode | NamedNode;
  } & Omit<
    ConstructorParameters<typeof AbstractConstruct>[0],
    "descriptions"
  >) {
    super({ ...superParameters, descriptions: [] });
    this.export = superParameters["export"];
    this.jsonTypeFactory = jsonTypeFactory;
    this.name = name;
    this.shapeIdentifier = shapeIdentifier;
  }

  /**
   * The declaration of named types.
   */
  @Memoize()
  get declaration(): Maybe<Code> {
    const name = this.name.extract();
    if (!name) {
      return Maybe.empty();
    }

    const declarations: Code[] = [];

    if (this.configuration.features.has("Object.type")) {
      declarations.push(
        code`${this.comment.orDefault("")}${this.export ? "export " : ""}type ${def(name)} = ${this.inlineExpression};`,
      );
    }

    const companionObjectDeclarations = Object.entries(
      this.companionObjectDeclarations(name),
    );
    if (companionObjectDeclarations.length > 0) {
      declarations.push(code`\
${this.export ? "export " : ""}namespace ${def(name)} {
${joinCode(
  companionObjectDeclarations
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map((_) => _[1]),
  { on: "\n\n" },
)}
}`);
    }

    return Maybe.of(joinCode(declarations, { on: "\n\n" }));
  }

  /**
   * Expression of this type. If the type has a name it will be that name (a reference). Otherwise it will be the .inlineExpression.
   */
  @Memoize()
  get expression(): Code {
    return this.name
      .map((name) => code`${name}`)
      .orDefaultLazy(() => this.inlineExpression);
  }

  /**
   * TypeScript object describing this type, for runtime use.
   */
  get schema(): SchemaObject<SchemaObject.Type> {
    return new SchemaObject({
      properties: {
        kind: code`kind: ${literalOf(this.kind)}`,
      },
      type: new SchemaObject.AbstractType(this.kind),
      variable: this.name.map((name) => code`${name}.schema`),
    });
  }

  /**
   * An expression that resolves a value of this type in the GraphQL server.
   */
  abstract graphqlResolveExpression(parameters: {
    variables: {
      args: Code;
      value: Code;
    };
  }): Code;

  /**
   * An expression that converts a value of this type to a value that can be logged.
   */
  abstract toLoggableExpression(parameters: {
    variables: { value: Code };
  }): Code;

  /**
   * An expression that converts a property value of this type to a value or an array of values that can be .add'd to a Resource with
   *   resource.add(predicate, convertedValue, graph)
   *
   * variables are runtime variables, most derived from the parameters of the ObjectType's fromRdf function:
   *   graph: DefaultGraph | NamedNode | undefined to .add to; if undefined, add to the default graph
   *   propertyPath: predicate path (NamedNode) or InversePath on a predicate path
   *   resource: the Resource to .add to
   *   resourceSet: ResourceSet for any new Resources needed while conversion (of e.g., nested objects)
   *   value: value of this type, to be converted to (BlankNode | Literal | NamedNode | bigint | boolean | number | string) or an array of the same
   */
  abstract toRdfResourceValuesExpression(parameters: {
    variables: {
      graph: Code;
      propertyPath: Code;
      resource: Code;
      resourceSet: Code;
      value: Code;
    };
  }): Code;

  /**
   * An expression that converts a value of this type to a human-readable string (toString).
   */
  abstract toStringExpression(parameters: { variables: { value: Code } }): Code;

  protected companionObjectDeclarations(_name: string): Record<string, Code> {
    const companionObjectDeclarations: Record<string, Code> = {};

    if (this.configuration.features.has("Object.schema")) {
      companionObjectDeclarations["schema"] =
        code`export const schema = ${this.schema.literalExpression};`;
      companionObjectDeclarations["Schema"] =
        code`export type Schema = typeof schema;`;
    }

    return companionObjectDeclarations;
  }
}

export namespace AbstractType {
  export type FromJsFunction = AbstractType_FromJsFunction;
  export namespace FromJsFunction {
    export const SourceType = AbstractType_FromJsFunction.SourceType;
    export type SourceType = AbstractType_FromJsFunction.SourceType;
  }
  export type DiscriminatedType = AbstractType_DiscriminatedType;
  export const GraphqlType = AbstractType_GraphqlType;
  export type GraphqlType = AbstractType_GraphqlType;
  export type JsType = AbstractType_JsType;
  export const JsType = AbstractType_JsType;
  export type JsonType = AbstractType_JsonType;
  export type JsonTypeFactory = AbstractType_JsonTypeFactory;
}
