// biome-ignore-all lint/correctness/noUnusedVariables: namespace declaration merging
import type {
  BlankNode,
  Literal,
  NamedNode,
  Quad_Graph,
  Variable,
} from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import { expandIri, type NamespaceBuilder } from "@rdfx/iri";
import { LiteralFactory } from "@rdfx/literal";
import {
  PropertyPath as RdfxResourcePropertyPath,
  Resource,
} from "@rdfx/resource";
import { NTriplesIdentifier } from "@rdfx/string";
import { Either, Left, Maybe, Right } from "purify-ts";

type $_FromRdfResourceFunction<T> = (
  resource: Resource,
  options: {
    context: undefined | unknown;
    graph: Exclude<Quad_Graph, Variable> | undefined;
    ignoreRdfType: boolean;

    preferredLanguages: readonly string[] | undefined;
  },
) => Either<Error, T>;

namespace $Array {
  export function is<ItemT>(
    itemTypeGuard: $TypeGuardFunction<ItemT>,
  ): $TypeGuardFunction<readonly ItemT[]> {
    return (value): value is readonly ItemT[] =>
      Array.isArray(value) &&
      (value as readonly unknown[]).every(itemTypeGuard);
  }
}

namespace $Array {
  export function validate<ItemSchemaT, ItemValueT>(
    validateItem: $ValidationFunction<ItemSchemaT, ItemValueT>,
  ): $ValidationFunction<
    $Collection.Schema<ItemSchemaT>,
    readonly ItemValueT[]
  > {
    return (schema, valueArray) => {
      if (
        schema.minCount !== undefined &&
        valueArray.length < schema.minCount
      ) {
        return Left(
          new Error(
            `value array has length (${valueArray.length}) less than minCount (${schema.minCount})`,
          ),
        ) as Either<Error, readonly ItemValueT[]>;
      }

      return Either.sequence(
        valueArray.map((value) => validateItem(schema.itemType, value)),
      ) as Either<Error, readonly ItemValueT[]>;
    };
  }
}

namespace $BigInt {
  export const fromJs: $FromJsFunction<bigint | number | string, bigint> = (
    value,
  ) => Either.encase(() => BigInt(value));
}

namespace $BigInt {
  export function fromRdfResourceValues<BigIntT extends bigint>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<BigIntT, $Numeric.Schema<BigIntT>>
    >[1],
  ): Either<Error, Resource.Values<BigIntT>> {
    return $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) =>
          options.schema.in
            ? value.toBigInt(options.schema.in)
            : (value.toBigInt() as Either<Error, BigIntT>),
        ),
      );
  }
}

namespace $BigInt {
  export const is: $TypeGuardFunction<bigint> = (value) =>
    typeof value === "bigint";
}

namespace $BlankNode {
  export const is: $TypeGuardFunction<BlankNode> = (
    value,
  ): value is BlankNode =>
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value["termType"] === "BlankNode" &&
    "equals" in value &&
    typeof value["equals"] === "function" &&
    "value" in value &&
    typeof value["value"] === "string";
}

namespace $Boolean {
  export function fromRdfResourceValues<BooleanT extends boolean>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<BooleanT, $Boolean.Schema<BooleanT>>
    >[1],
  ): Either<Error, Resource.Values<BooleanT>> {
    return $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) =>
          options.schema.in
            ? value.toBoolean(options.schema.in)
            : (value.toBoolean() as Either<Error, BooleanT>),
        ),
      );
  }
}

namespace $Boolean {
  export const is: $TypeGuardFunction<boolean> = (value) =>
    typeof value === "boolean";
}

namespace $Boolean {
  export interface Schema<BooleanT extends boolean> {
    readonly datatype: NamedNode;
    readonly hasValues?: readonly Literal[];
    readonly in?: readonly BooleanT[];
    readonly kind: "Boolean";
  }
}

namespace $Collection {
  export interface Schema<ItemSchemaT> {
    readonly itemType: ItemSchemaT;
    readonly kind: "List" | "Set";
    readonly minCount?: number;
  }
}

/**
 * Remove undefined values from a record.
 */
function $compactRecord<KeyT extends string, ValueT extends {}>(
  record: Record<KeyT, ValueT | undefined>,
): Record<KeyT, ValueT> {
  return globalThis.Object.entries(record).reduce(
    (definedProperties, [propertyName, propertyValue]) => {
      if (propertyValue !== undefined) {
        definedProperties[propertyName as KeyT] = propertyValue as ValueT;
      }
      return definedProperties;
    },
    {} as Record<KeyT, ValueT>,
  );
}

/**
 * A NamedNode<IriT extends string> where IriT must be a string literal or union of string literals, not a string.
 */
type $ConstNamedNode<IriT extends string> = NamedNode<$PrimitiveLiteral<IriT>>;

namespace $ConstNamedNode {
  export function fromJs<IriT extends string>(
    value: IriT | $ConstNamedNode<IriT>,
    _options: { defaultNamespace: NamespaceBuilder | undefined },
  ): Either<Error, $ConstNamedNode<IriT>> {
    switch (typeof value) {
      case "object":
        return Either.of(value);
      case "string":
        return Either.of(
          dataFactory.namedNode<IriT>(
            value,
          ) as unknown as $ConstNamedNode<IriT>,
        );
    }
  }
}

function $ensureRdfResourceType(
  resource: Resource,
  types: readonly NamedNode[],
  options: { graph: Exclude<Quad_Graph, Variable> | undefined },
): Either<Error, undefined> {
  return resource
    .value($rdf_type, options)
    .chain((actualRdfTypeValue) => actualRdfTypeValue.toIri())
    .chain((actualRdfType) => {
      // Check the expected type and its known subtypes
      for (const type of types) {
        if (resource.isInstanceOf(type, options)) {
          return Right(undefined);
        }
      }

      return Left(
        new Error(
          `${resource.identifier} has unexpected RDF type (actual: ${actualRdfType}, expected one of ${types})`,
        ),
      );
    });
}

namespace $Float {
  export function fromRdfResourceValues<FloatT extends number>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<FloatT, $Numeric.Schema<FloatT>>
    >[1],
  ): Either<Error, Resource.Values<FloatT>> {
    return $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) =>
          options.schema.in
            ? value.toFloat(options.schema.in)
            : (value.toFloat() as Either<Error, FloatT>),
        ),
      );
  }
}

namespace $Float {
  export const is: $TypeGuardFunction<number> = (value) =>
    typeof value === "number";
}

type $FromJsFunction<
  SourceT,
  TargetT,
  DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
> = (
  source: SourceT,
  options: { defaultNamespace: DefaultNamespaceT | undefined },
) => Either<Error, TargetT>;

export type $FromRdfResourceFunction<T> = (
  resource: Resource,
  options?: {
    context?: unknown;
    graph?: Exclude<Quad_Graph, Variable>;
    ignoreRdfType?: boolean;

    preferredLanguages?: readonly string[];
  },
) => Either<Error, T>;

export type $FromRdfResourceValuesFunction<ValueT, ValueSchemaT> = (
  resourceValues: Resource.Values,
  options: {
    context?: unknown;
    graph?: Exclude<Quad_Graph, Variable>;
    focusResource: Resource;
    ignoreRdfType?: boolean;

    preferredLanguages?: readonly string[];
    propertyPath: $PropertyPath;
    schema: ValueSchemaT;
  },
) => Either<Error, Resource.Values<ValueT>>;

type $Identifier = BlankNode | NamedNode;

namespace $Identifier {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    value: $Identifier | (keyof DefaultNamespaceT & string) | undefined,
    { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
  ): Either<Error, $Identifier> {
    switch (typeof value) {
      case "object":
        return Either.of(value);
      case "string":
        return expandIri(value, { dataFactory: dataFactory, defaultNamespace });
      case "undefined":
        return Either.of(dataFactory.blankNode());
    }
  }
}

namespace $Identifier {
  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    $Identifier,
    $Identifier.Schema
  > = (values, options) =>
    $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) => values.chainMap((value) => value.toIdentifier()));
}

namespace $Identifier {
  export const is: $TypeGuardFunction<$Identifier> = (value) =>
    $BlankNode.is(value) || $NamedNode.is(value);
}

namespace $Identifier {
  export const parse = NTriplesIdentifier.parser(dataFactory);
}

namespace $Identifier {
  export interface Schema {
    readonly hasValues?: readonly NamedNode[];
    readonly kind: "Identifier";
  }
}

namespace $Identifier {
  export type Thunk = () => $Identifier;

  export namespace Thunk {
    export function fromJs<
      DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
    >(
      identifier:
        | Thunk
        | $Identifier
        | (keyof DefaultNamespaceT & string)
        | undefined,
      { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
    ): Either<Error, Thunk> {
      switch (typeof identifier) {
        case "function":
          return Either.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return Either.of(() => captureIdentifier);
        }
        case "string":
          return expandIri(identifier, {
            dataFactory: dataFactory,
            defaultNamespace,
          }).map((iri) => () => iri);
        case "undefined": {
          const captureIdentifier = dataFactory.blankNode();
          return Either.of(() => captureIdentifier);
        }
      }
    }
  }
}

function $identityFromJsFunction<T>(
  value: T,
  _options: { defaultNamespace: NamespaceBuilder | undefined },
): Either<Error, T> {
  return Either.of(value);
}

function $identityValidationFunction<T>(
  _schema: unknown,
  value: T,
): Either<Error, T> {
  return Either.of(value);
}

namespace $LangString {
  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Literal,
    $LangString.Schema
  > = (values, options) =>
    $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) => value.toLangString(options.schema.in)),
      );
}

namespace $LangString {
  export const is: $TypeGuardFunction<Literal> = (value): value is Literal =>
    $Literal.is(value) &&
    value.datatype.equals($rdf_langString) &&
    value.language.length > 0;
}

namespace $LangString {
  export type Schema = Omit<$Literal.Schema, "kind"> & {
    readonly kind: "LangString";
  };
}

namespace $List {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder,
    ItemSourceT,
    ItemTargetT,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
  ): $FromJsFunction<
    readonly ItemSourceT[],
    readonly ItemTargetT[],
    DefaultNamespaceT
  > {
    return (value, options) =>
      Either.sequence(
        value.map((value) => itemFromJs(value, options)),
      ) as Either<Error, readonly ItemTargetT[]>;
  }
}

namespace $List {
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(
    itemFromRdfResourceValues: $FromRdfResourceValuesFunction<
      ItemT,
      ItemSchemaT
    >,
  ): $FromRdfResourceValuesFunction<
    readonly ItemT[],
    $Collection.Schema<ItemSchemaT>
  > {
    return (values, options) =>
      values
        .chainMap((value) => value.toList({ graph: options.graph })) // Resource.Values<Resource.Value> to Resource.Values<Resource.Values>;
        .chain((valueLists) =>
          valueLists.chainMap((valueList) =>
            itemFromRdfResourceValues(
              Resource.Values.fromArray({
                focusResource: options.focusResource,
                propertyPath: options.propertyPath,
                values: valueList.toArray(),
              }),
              { ...options, schema: options.schema.itemType },
            ),
          ),
        ) // Resource.Values<Resource.Values> to Resource.Values<item type arrays>
        .map((valueLists) =>
          valueLists.map((valueList) => valueList.toArray()),
        ); // Convert inner Resource.Values to arrays
  }
}

namespace $Literal {
  export const fromJs: $FromJsFunction<
    bigint | boolean | Date | number | string | Literal,
    Literal
  > = (value) => {
    if (typeof value === "object") {
      if (value instanceof Date) {
        return Either.of($literalFactory.date(value));
      }
      return Either.of(value);
    }

    return Either.of($literalFactory.primitive(value));
  };
}

namespace $Literal {
  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Literal,
    $Literal.Schema
  > = (values, options) =>
    $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) => value.toLiteral(options.schema.in)),
      );
}

namespace $Literal {
  export const is: $TypeGuardFunction<Literal> = (value): value is Literal =>
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value["termType"] === "Literal" &&
    "datatype" in value &&
    $NamedNode.is(value["datatype"]) &&
    "equals" in value &&
    typeof value["equals"] === "function" &&
    "language" in value &&
    typeof value["language"] === "string" &&
    "value" in value &&
    typeof value["value"] === "string";
}

namespace $Literal {
  export interface Schema {
    readonly hasValues?: readonly Literal[];
    readonly in?: readonly Literal[];
    readonly kind: "Literal";
    readonly languageIn?: readonly string[];
  }
}

const $literalFactory = new LiteralFactory({ dataFactory: dataFactory });

namespace $Maybe {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder,
    ItemSourceT,
    ItemTargetT,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
  ): $FromJsFunction<
    ItemSourceT | Maybe<ItemTargetT> | undefined,
    Maybe<ItemTargetT>,
    DefaultNamespaceT
  > {
    return (value, options) => {
      switch (typeof value) {
        case "object": {
          if (Maybe.isMaybe(value)) {
            return Either.of(value as Maybe<ItemTargetT>);
          }
          break;
        }
        case "undefined":
          return Either.of(Maybe.empty());
      }

      return itemFromJs(value, options).map(Maybe.of);
    };
  }
}

namespace $Maybe {
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(
    itemFromRdfResourceValues: $FromRdfResourceValuesFunction<
      ItemT,
      ItemSchemaT
    >,
  ): $FromRdfResourceValuesFunction<Maybe<ItemT>, $Maybe.Schema<ItemSchemaT>> {
    return (values, options) =>
      itemFromRdfResourceValues(values, {
        ...options,
        schema: options.schema.itemType,
      }).map((values) =>
        values.length > 0
          ? values.map((value) => Maybe.of(value))
          : Resource.Values.fromValue<Maybe<ItemT>>({
              focusResource: options.focusResource,
              propertyPath: options.propertyPath,
              value: Maybe.empty(),
            }),
      );
  }
}

namespace $Maybe {
  export function is<ItemT>(
    itemTypeGuard: $TypeGuardFunction<ItemT>,
  ): $TypeGuardFunction<Maybe<ItemT>> {
    return (value): value is Maybe<ItemT> =>
      Maybe.isMaybe(value) && value.map(itemTypeGuard).orDefault(true);
  }
}

namespace $Maybe {
  export interface Schema<ItemSchemaT> {
    readonly itemType: ItemSchemaT;
    readonly kind: "Option";
  }
}

namespace $Maybe {
  export function validate<ItemSchemaT, ItemValueT>(
    validateItem: $ValidationFunction<ItemSchemaT, ItemValueT>,
  ) {
    return (
      schema: $Maybe.Schema<ItemSchemaT>,
      valueMaybe: Maybe<ItemValueT>,
    ): Either<Error, Maybe<ItemValueT>> =>
      valueMaybe
        .map((value) =>
          validateItem(schema.itemType, value).map(() => valueMaybe),
        )
        .orDefault(Either.of(valueMaybe));
  }
}

function $monkeyPatchObject<T extends object>(
  obj: T,
  methods: { toJson?: (obj: T) => object; $toString?: (obj: T) => string },
): T {
  if (
    methods.toJson &&
    (!globalThis.Object.prototype.hasOwnProperty.call(obj, "toJSON") ||
      typeof (obj as any).toJSON === "function")
  ) {
    const toJsonMethod = methods.toJson;
    (obj as any).toJSON = function (this: T, _key: string) {
      return toJsonMethod(this);
    };
  }

  if (
    methods.$toString &&
    (!globalThis.Object.prototype.hasOwnProperty.call(obj, "toString") ||
      typeof (obj as any).toJSON === "function")
  ) {
    const toStringMethod = methods.$toString;
    (obj as any).toString = function (this: T) {
      return toStringMethod(this);
    };
  }

  return obj;
}

namespace $NamedNode {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    value: NamedNode | (keyof DefaultNamespaceT & string),
    { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
  ): Either<Error, NamedNode> {
    switch (typeof value) {
      case "object":
        return Either.of(value);
      case "string":
        return expandIri(value, { dataFactory: dataFactory, defaultNamespace });
    }
  }
}

namespace $NamedNode {
  export function fromRdfResourceValues<IriT extends string = string>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<NamedNode<IriT>, $NamedNode.Schema<IriT>>
    >[1],
  ): Either<Error, Resource.Values<NamedNode<IriT>>> {
    return $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) =>
          options.schema.in
            ? value.toIri(options.schema.in)
            : (value.toIri() as Either<Error, NamedNode<IriT>>),
        ),
      );
  }
}

namespace $NamedNode {
  export const is: $TypeGuardFunction<NamedNode> = (
    value,
  ): value is NamedNode =>
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value["termType"] === "NamedNode" &&
    "equals" in value &&
    typeof value["equals"] === "function" &&
    "value" in value &&
    typeof value["value"] === "string";
}

namespace $NamedNode {
  export interface Schema<IriT extends string = string> {
    readonly hasValues?: readonly NamedNode[];
    readonly in?: readonly NamedNode<IriT>[];
    readonly kind: "Iri";
  }
}

namespace $Numeric {
  export interface Schema<T> {
    readonly datatype: NamedNode;
    readonly hasValues?: readonly Literal[];
    readonly in?: readonly T[];
    readonly kind: "BigDecimal" | "BigInt" | "Float" | "Int";
  }
}

type $Primitive = bigint | boolean | number | string;

export type $PrimitiveLiteral<
  T extends W,
  W extends $Primitive = $Primitive,
> = true extends
  | (bigint extends W ? ([bigint] extends [T] ? true : false) : false)
  | (boolean extends W ? ([boolean] extends [T] ? true : false) : false)
  | (number extends W ? ([number] extends [T] ? true : false) : false)
  | (string extends W ? ([string] extends [T] ? true : false) : false)
  ? never
  : T;

export type $PropertyPath = RdfxResourcePropertyPath;

export namespace $PropertyPath {
  export const fromRdfResource: $FromRdfResourceFunction<$PropertyPath> =
    RdfxResourcePropertyPath.fromResource;

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    $PropertyPath,
    object
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => fromRdfResource(resource, options)),
    );

  export const schema: Readonly<object> = {};

  export type Schema = typeof schema;

  export const $toString = RdfxResourcePropertyPath.toString;

  export const is: $TypeGuardFunction<$PropertyPath> = (
    value,
  ): value is $PropertyPath => {
    if (
      typeof value !== "object" ||
      value === null ||
      !("termType" in value) ||
      typeof value["termType"] !== "string"
    ) {
      return false;
    }

    switch (value["termType"]) {
      case "AlternativePath":
      case "SequencePath":
        return (
          "members" in value &&
          Array.isArray(value["members"]) &&
          (value["members"] as readonly unknown[]).every(is)
        );
      case "InversePath":
      case "OneOrMorePath":
      case "ZeroOrMorePath":
      case "ZeroOrOnePath":
        return "path" in value && is(value["path"]);
      case "NamedNode":
        return "value" in value && typeof value["value"] === "string";
      default:
        return false;
    }
  };
}

const $rdf_langString = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#langString",
);

const $rdf_subject = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#subject",
);

const $rdf_type = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
);

function $rdfResourceIdentifierValues(resource: Resource): Resource.Values {
  return new Resource.Value({
    dataFactory: dataFactory,
    focusResource: resource,
    propertyPath: $rdf_subject,
    term: resource.identifier,
  }).toValues();
}

const $rdfs_comment = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#comment",
);

const $rdfs_isDefinedBy = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#isDefinedBy",
);

const $rdfs_label = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#label",
);

const $rdfs_subClassOf = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#subClassOf",
);

function $sequenceRecord<T extends Record<string, unknown>>(
  record: { [K in keyof T]: Either<Error, T[K]> },
): Either<Error, T> {
  const result: { [K in keyof T]?: T[K] } = {};

  for (const key of globalThis.Object.keys(record) as Array<keyof T>) {
    const either = record[key];
    if (either.isLeft()) {
      return either as unknown as Either<Error, T>;
    }
    result[key] = either.extract() as T[typeof key];
  }

  return Right(result as T);
}

namespace $Set {
  export function fromJsScalar<
    DefaultNamespaceT extends NamespaceBuilder,
    ItemSourceT,
    ItemTargetT,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
  ): $FromJsFunction<
    ItemSourceT | readonly ItemSourceT[] | undefined,
    readonly ItemTargetT[],
    DefaultNamespaceT
  > {
    return (value, options) => {
      if (typeof value === "undefined") {
        return Either.of<Error, readonly ItemTargetT[]>(
          [] as unknown as readonly ItemTargetT[],
        );
      }
      if (Array.isArray(value)) {
        return Either.sequence(
          value.map((value) => itemFromJs(value, options)),
        ) as Either<Error, readonly ItemTargetT[]>;
      }
      return itemFromJs(value as ItemSourceT, options).map((value) => [
        value,
      ]) as Either<Error, readonly ItemTargetT[]>;
    };
  }
}

namespace $Set {
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(
    itemFromRdfResourceValues: $FromRdfResourceValuesFunction<
      ItemT,
      ItemSchemaT
    >,
  ): $FromRdfResourceValuesFunction<
    readonly ItemT[],
    $Collection.Schema<ItemSchemaT>
  > {
    return (values, options) =>
      itemFromRdfResourceValues(values, {
        ...options,
        schema: options.schema.itemType,
      })
        .map((values) => values.toArray())
        .map((valuesArray) =>
          Resource.Values.fromValue({
            focusResource: options.focusResource,
            propertyPath: options.propertyPath,
            value: valuesArray,
          }),
        );
  }
}

namespace $ShaclProperty {
  export function fromRdf<TypeT, TypeSchemaT>({
    focusResource,
    graph,
    propertySchema,
    typeFromRdfResourceValues,
    ...otherParameters
  }: {
    propertySchema: $ShaclProperty.Schema<TypeSchemaT>;
    typeFromRdfResourceValues: $FromRdfResourceValuesFunction<
      TypeT,
      TypeSchemaT
    >;
  } & Omit<
    Parameters<$FromRdfResourceValuesFunction<TypeT, TypeSchemaT>>[1],
    "propertyPath" | "schema"
  >): Either<Error, TypeT> {
    return typeFromRdfResourceValues(
      focusResource.values(propertySchema.path, { graph, unique: true }),
      {
        ...otherParameters,
        focusResource,
        graph,
        propertyPath: propertySchema.path,
        schema: propertySchema.type,
      },
    ).chain((values) => values.head());
  }
}

namespace $ShaclProperty {
  export interface Schema<TypeSchemaT> {
    readonly kind: "Shacl";
    readonly labels?: {
      readonly alternative?: readonly (string | Literal)[];
      readonly hidden?: readonly (string | Literal)[];
      readonly name?: readonly (string | Literal)[];
      readonly preferred?: readonly (string | Literal)[];
      readonly unqualified?: readonly (string | Literal)[];
    };
    readonly path: $PropertyPath;
    readonly type: TypeSchemaT;
  }
}

namespace $String {
  export function fromRdfResourceValues<StringT extends string>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<StringT, $String.Schema<StringT>>
    >[1],
  ): Either<Error, Resource.Values<StringT>> {
    return $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) =>
          options.schema.in
            ? value.toString(options.schema.in)
            : (value.toString() as Either<Error, StringT>),
        ),
      );
  }
}

namespace $String {
  export const is: $TypeGuardFunction<string> = (value) =>
    typeof value === "string";
}

namespace $String {
  export interface Schema<StringT extends string> {
    readonly datatype: NamedNode;
    readonly hasValues?: readonly Literal[];
    readonly in?: readonly StringT[];
    readonly languageIn?: readonly string[];
    readonly kind: "String";
  }
}

type $Term = BlankNode | Literal | NamedNode;

namespace $Term {
  export function fromRdfResourceValues<TermT extends $Term>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<TermT, $Term.Schema<TermT>>
    >[1],
  ): Either<Error, Resource.Values<TermT>> {
    const { focusResource, propertyPath, schema } = options;
    return $TermLike.fromRdfResourceValues(values, options).chain((values) =>
      values.chainMap((value) =>
        value.toTerm().chain((term) => {
          if (
            schema.in &&
            schema.in.length > 0 &&
            !schema.in.some((in_) => in_.equals(term))
          ) {
            return Left(
              new Resource.MistypedValueError({
                actualValue: term,
                expectedValueType: "Term in",
                focusResource,
                propertyPath,
              }),
            );
          }

          if (!schema.types.some((type) => term.termType === type)) {
            return Left(
              new Resource.MistypedValueError({
                actualValue: term,
                expectedValueType: "BlankNode | Literal | NamedNode",
                focusResource,
                propertyPath,
              }),
            );
          }

          return Right(term as TermT);
        }),
      ),
    );
  }
}

namespace $Term {
  export const is: $TypeGuardFunction<$Term> = (value) =>
    $BlankNode.is(value) || $Literal.is(value) || $NamedNode.is(value);
}

namespace $Term {
  export interface Schema<TermT extends $Term> {
    readonly hasValues?: readonly Exclude<TermT, BlankNode>[];
    readonly in?: readonly Exclude<TermT, BlankNode>[];
    readonly kind: "Term";
    readonly types: readonly TermT["termType"][];
  }
}

namespace $TermLike {
  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Resource.Value,
    {
      readonly hasValues?: readonly (Literal | NamedNode)[];
      readonly languageIn?: readonly string[];
    }
  > = (values, { preferredLanguages, schema: { hasValues, languageIn } }) => {
    let chain = Either.of<Error, Resource.Values>(values);

    if (hasValues && hasValues.length > 0) {
      chain = chain.chain((values) =>
        Either.sequence(
          hasValues.map((hasValue) =>
            values.find((value) => value.term.equals(hasValue)),
          ),
        ).map(() => values),
      );
    }

    if (languageIn && languageIn.length > 0) {
      chain = chain.chain((values) =>
        values.chainMap((value) =>
          value.toLiteral().chain((literal) =>
            languageIn.includes(literal.language)
              ? Right(value)
              : Left(
                  new Resource.MistypedValueError({
                    actualValue: literal,
                    expectedValueType: "Literal",
                    focusResource: value.focusResource,
                    propertyPath: value.propertyPath,
                  }),
                ),
          ),
        ),
      );
    }

    if (preferredLanguages && preferredLanguages.length > 0) {
      chain = chain.chain((values) => {
        const literals: Literal[] = [];
        const literalValues: Resource.Value[] = [];
        const nonLiteralValues: Resource.Value[] = [];

        for (const value of values) {
          const term = value.toTerm().unsafeCoerce();
          if (term.termType === "Literal") {
            literals.push(term);
            literalValues.push(value);
          } else {
            nonLiteralValues.push(value);
          }
        }

        // Return all literals for the first preferredLanguage, then all literals for the second preferredLanguage, etc.
        // Within a preferredLanguage the literals may be in any order.
        const preferredLanguageLiteralValues: Resource.Value[] = [];
        for (const preferredLanguage of preferredLanguages) {
          for (let literalI = 0; literalI < literals.length; literalI++) {
            if (literals[literalI].language === preferredLanguage) {
              preferredLanguageLiteralValues.push(literalValues[literalI]);
            }
          }
        }

        return Right(
          Resource.Values.fromArray({
            focusResource: values.focusResource,
            propertyPath: values.propertyPath,
            values: nonLiteralValues.concat(preferredLanguageLiteralValues),
          }),
        );
      });
    }

    return chain;
  };
}

export type $ToStringFunction<T> = (value: T) => string;

export type $ToStringRecordFunction<T> = (value: T) => Record<string, string>;

type $TypeGuardFunction<T> = (value: unknown) => value is T;

type $ValidationFunction<SchemaT, ValueT> = (
  schema: SchemaT,
  value: ValueT,
) => Either<Error, ValueT>;

function $wrap_FromRdfResourceFunction<T>(
  _fromRdfResourceFunction: $_FromRdfResourceFunction<T>,
): $FromRdfResourceFunction<T> {
  return (resource, options) => {
    const {
      context,
      graph,
      ignoreRdfType = false,
      preferredLanguages,
    } = options ?? {};
    return _fromRdfResourceFunction(resource, {
      context,
      graph,
      ignoreRdfType,
      preferredLanguages,
    });
  };
}

const $xsd_boolean = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#boolean",
);

const $xsd_double = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#double",
);

const $xsd_integer = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#integer",
);

const $xsd_string = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#string",
);

export type ValidationResult = {
  readonly $identifier: () => ValidationResult.Identifier;

  readonly details: readonly (BlankNode | NamedNode | Literal)[];

  readonly focusNode: BlankNode | NamedNode | Literal;

  readonly message: Maybe<string>;

  readonly path: Maybe<$PropertyPath>;

  readonly severity: Severity;

  readonly sourceConstraintComponent: NamedNode;

  readonly sourceShape: Maybe<$Identifier>;

  readonly value: Maybe<BlankNode | NamedNode | Literal>;
};

export namespace ValidationResult {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    ValidationResult.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: ValidationResult.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      $rdfType: !options.ignoreRdfType
        ? $ensureRdfResourceType(
            resource,
            [ValidationResult.schema.properties.$rdfType.fromRdfType],
            {
              graph: options.graph,
            },
          )
        : Right(true as const),
      details: $ShaclProperty.fromRdf<
        readonly (BlankNode | NamedNode | Literal)[],
        $Collection.Schema<$Term.Schema<BlankNode | NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.details,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          BlankNode | NamedNode | Literal,
          $Term.Schema<BlankNode | NamedNode | Literal>
        >($Term.fromRdfResourceValues<BlankNode | NamedNode | Literal>),
      }),
      focusNode: $ShaclProperty.fromRdf<
        BlankNode | NamedNode | Literal,
        $Term.Schema<BlankNode | NamedNode | Literal>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.focusNode,
        typeFromRdfResourceValues: $Term.fromRdfResourceValues<
          BlankNode | NamedNode | Literal
        >,
      }),
      message: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.message,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      path: $ShaclProperty.fromRdf<
        Maybe<$PropertyPath>,
        $Maybe.Schema<$PropertyPath.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.path,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          $PropertyPath,
          $PropertyPath.Schema
        >($PropertyPath.fromRdfResourceValues),
      }),
      severity: $ShaclProperty.fromRdf<
        Severity,
        $NamedNode.Schema<Severity["value"]>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.severity,
        typeFromRdfResourceValues: $NamedNode.fromRdfResourceValues<
          Severity["value"]
        >,
      }),
      sourceConstraintComponent: $ShaclProperty.fromRdf<
        NamedNode,
        $NamedNode.Schema<string>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          ValidationResult.schema.properties.sourceConstraintComponent,
        typeFromRdfResourceValues: $NamedNode.fromRdfResourceValues<string>,
      }),
      sourceShape: $ShaclProperty.fromRdf<
        Maybe<$Identifier>,
        $Maybe.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.sourceShape,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      value: $ShaclProperty.fromRdf<
        Maybe<BlankNode | NamedNode | Literal>,
        $Maybe.Schema<$Term.Schema<BlankNode | NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.value,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          BlankNode | NamedNode | Literal,
          $Term.Schema<BlankNode | NamedNode | Literal>
        >($Term.fromRdfResourceValues<BlankNode | NamedNode | Literal>),
      }),
    }).chain((properties) => ValidationResult.create(properties));

  export const $toString: $ToStringFunction<
    Pick<ValidationResult, "$identifier">
  > = (_validationResult) =>
    `ValidationResult(${JSON.stringify(ValidationResult.toStringRecord(_validationResult))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: ValidationResult.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, ValidationResult.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("ValidationResult" as const),
      details: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.details, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            ValidationResult.schema.properties.details.type,
            value,
          ),
        ),
      focusNode: Either.of(parameters.focusNode),
      message: $Maybe
        .fromJs($identityFromJsFunction)(parameters.message, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ValidationResult.schema.properties.message.type,
            value,
          ),
        ),
      path: $Maybe
        .fromJs($identityFromJsFunction)(parameters.path, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ValidationResult.schema.properties.path.type,
            value,
          ),
        ),
      severity: $ConstNamedNode.fromJs<Severity["value"]>(parameters.severity, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      sourceConstraintComponent: $NamedNode.fromJs(
        parameters.sourceConstraintComponent,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ),
      sourceShape: $Maybe
        .fromJs($Identifier.fromJs)(parameters.sourceShape, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ValidationResult.schema.properties.sourceShape.type,
            value,
          ),
        ),
      value: $Maybe
        .fromJs($identityFromJsFunction)(parameters.value, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ValidationResult.schema.properties.value.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: ValidationResult.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => ValidationResult.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly details?:
      | (BlankNode | NamedNode | Literal)
      | readonly (BlankNode | NamedNode | Literal)[];
    readonly focusNode: BlankNode | NamedNode | Literal;
    readonly message?: string | Maybe<string>;
    readonly path?: $PropertyPath | Maybe<$PropertyPath>;
    readonly severity: Severity["value"] | Severity;
    readonly sourceConstraintComponent:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly sourceShape?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
    readonly value?:
      | (BlankNode | NamedNode | Literal)
      | Maybe<BlankNode | NamedNode | Literal>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: ValidationResult.CreateParameters<$DefaultNamespaceT>,
  ) => ValidationResult.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = ValidationResult & {
    readonly $type: "ValidationResult";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      ValidationResult.is(value) &&
      "$type" in value &&
      value["$type"] === "ValidationResult";
  }

  export const fromRdfResource: $FromRdfResourceFunction<ValidationResult.Discriminated> =
    $wrap_FromRdfResourceFunction(ValidationResult._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    ValidationResult.Discriminated,
    ValidationResult.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          ValidationResult.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<ValidationResult> = (
    value: unknown,
  ): value is ValidationResult =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "details" in value &&
    $Array.is($Term.is)(value["details"]) &&
    "focusNode" in value &&
    $Term.is(value["focusNode"]) &&
    "message" in value &&
    $Maybe.is($String.is)(value["message"]) &&
    "path" in value &&
    $Maybe.is($PropertyPath.is)(value["path"]) &&
    "severity" in value &&
    $NamedNode.is(value["severity"]) &&
    "sourceConstraintComponent" in value &&
    $NamedNode.is(value["sourceConstraintComponent"]) &&
    "sourceShape" in value &&
    $Maybe.is($Identifier.is)(value["sourceShape"]) &&
    "value" in value &&
    $Maybe.is($Term.is)(value["value"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      $rdfType: {
        fromRdfType: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#ValidationResult",
        ),
        kind: "RdfType",
        toRdfTypes: [
          dataFactory.namedNode("http://www.w3.org/ns/shacl#ValidationResult"),
        ],
      } as const,
      details: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#detail"),
        type: {
          itemType: {
            kind: "Term",
            types: ["BlankNode", "NamedNode", "Literal"],
          } as const,
          kind: "Set",
        } as const,
      } as const,
      focusNode: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#focusNode"),
        type: {
          kind: "Term",
          types: ["BlankNode", "NamedNode", "Literal"],
        } as const,
      } as const,
      message: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#resultMessage"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      path: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#resultPath"),
        get type() {
          return {
            get itemType() {
              return $PropertyPath.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      severity: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#resultSeverity",
        ),
        get type() {
          return Severity.schema;
        },
      } as const,
      sourceConstraintComponent: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#sourceConstraintComponent",
        ),
        type: { kind: "Iri" } as const,
      } as const,
      sourceShape: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#sourceShape"),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Option",
        } as const,
      } as const,
      value: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#value"),
        type: {
          itemType: {
            kind: "Term",
            types: ["BlankNode", "NamedNode", "Literal"],
          } as const,
          kind: "Option",
        } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<ValidationResult, "$identifier">
  > = (_validationResult) =>
    $compactRecord({ $identifier: _validationResult.$identifier().toString() });
}

export type ValidationReport = {
  readonly $identifier: () => ValidationReport.Identifier;

  readonly conforms: boolean;

  readonly results: readonly ValidationResult[];

  readonly shapesGraphWellFormed: Maybe<boolean>;
};

export namespace ValidationReport {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    ValidationReport.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: ValidationReport.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      $rdfType: !options.ignoreRdfType
        ? $ensureRdfResourceType(
            resource,
            [ValidationReport.schema.properties.$rdfType.fromRdfType],
            {
              graph: options.graph,
            },
          )
        : Right(true as const),
      conforms: $ShaclProperty.fromRdf<boolean, $Boolean.Schema<boolean>>({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationReport.schema.properties.conforms,
        typeFromRdfResourceValues: $Boolean.fromRdfResourceValues<boolean>,
      }),
      results: $ShaclProperty.fromRdf<
        readonly ValidationResult[],
        $Collection.Schema<ValidationResult.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationReport.schema.properties.results,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          ValidationResult,
          ValidationResult.Schema
        >(ValidationResult.fromRdfResourceValues),
      }),
      shapesGraphWellFormed: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          ValidationReport.schema.properties.shapesGraphWellFormed,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
    }).chain((properties) => ValidationReport.create(properties));

  export const $toString: $ToStringFunction<
    Pick<ValidationReport, "$identifier">
  > = (_validationReport) =>
    `ValidationReport(${JSON.stringify(ValidationReport.toStringRecord(_validationReport))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: ValidationReport.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, ValidationReport.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("ValidationReport" as const),
      conforms: Either.of(parameters.conforms),
      results: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.results, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            ValidationReport.schema.properties.results.type,
            value,
          ),
        ),
      shapesGraphWellFormed: $Maybe
        .fromJs($identityFromJsFunction)(parameters.shapesGraphWellFormed, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ValidationReport.schema.properties.shapesGraphWellFormed.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: ValidationReport.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => ValidationReport.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly conforms: boolean;
    readonly results?: ValidationResult | readonly ValidationResult[];
    readonly shapesGraphWellFormed?: boolean | Maybe<boolean>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: ValidationReport.CreateParameters<$DefaultNamespaceT>,
  ) => ValidationReport.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = ValidationReport & {
    readonly $type: "ValidationReport";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      ValidationReport.is(value) &&
      "$type" in value &&
      value["$type"] === "ValidationReport";
  }

  export const fromRdfResource: $FromRdfResourceFunction<ValidationReport.Discriminated> =
    $wrap_FromRdfResourceFunction(ValidationReport._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    ValidationReport.Discriminated,
    ValidationReport.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          ValidationReport.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<ValidationReport> = (
    value: unknown,
  ): value is ValidationReport =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "conforms" in value &&
    $Boolean.is(value["conforms"]) &&
    "results" in value &&
    $Array.is(ValidationResult.is)(value["results"]) &&
    "shapesGraphWellFormed" in value &&
    $Maybe.is($Boolean.is)(value["shapesGraphWellFormed"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      $rdfType: {
        fromRdfType: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#ValidationReport",
        ),
        kind: "RdfType",
        toRdfTypes: [
          dataFactory.namedNode("http://www.w3.org/ns/shacl#ValidationReport"),
        ],
      } as const,
      conforms: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#conforms"),
        type: { datatype: $xsd_boolean, kind: "Boolean" } as const,
      } as const,
      results: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#result"),
        get type() {
          return {
            get itemType() {
              return ValidationResult.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      shapesGraphWellFormed: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#shapesGraphWellFormed",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<ValidationReport, "$identifier">
  > = (_validationReport) =>
    $compactRecord({ $identifier: _validationReport.$identifier().toString() });
}

export type PropertyShapeSpecificProperties = {
  readonly $identifier: () => PropertyShapeSpecificProperties.Identifier;

  readonly defaultValue: Maybe<NamedNode | Literal>;

  readonly descriptions: readonly LangStringOrString[];

  readonly disjoint: readonly NamedNode[];

  readonly equals: readonly NamedNode[];

  readonly groups: readonly $Identifier[];

  readonly lessThan: readonly NamedNode[];

  readonly lessThanOrEquals: readonly NamedNode[];

  readonly maxCount: Maybe<bigint>;

  readonly minCount: Maybe<bigint>;

  readonly names: readonly LangStringOrString[];

  readonly order: Maybe<number>;

  readonly path: $PropertyPath;

  readonly qualifiedMaxCount: Maybe<bigint>;

  readonly qualifiedMinCount: Maybe<bigint>;

  readonly qualifiedValueShape: Maybe<$Identifier>;

  readonly qualifiedValueShapesDisjoint: Maybe<boolean>;

  readonly uniqueLang: Maybe<boolean>;
};

export namespace PropertyShapeSpecificProperties {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    PropertyShapeSpecificProperties.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema:
            PropertyShapeSpecificProperties.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      defaultValue: $ShaclProperty.fromRdf<
        Maybe<NamedNode | Literal>,
        $Maybe.Schema<$Term.Schema<NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.defaultValue,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          NamedNode | Literal,
          $Term.Schema<NamedNode | Literal>
        >($Term.fromRdfResourceValues<NamedNode | Literal>),
      }),
      descriptions: $ShaclProperty.fromRdf<
        readonly LangStringOrString[],
        $Collection.Schema<LangStringOrString.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.descriptions,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          LangStringOrString,
          LangStringOrString.Schema
        >(LangStringOrString.fromRdfResourceValues),
      }),
      disjoint: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.disjoint,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      equals: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.equals,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      groups: $ShaclProperty.fromRdf<
        readonly $Identifier[],
        $Collection.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.groups,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      lessThan: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.lessThan,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      lessThanOrEquals: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.lessThanOrEquals,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      maxCount: $ShaclProperty.fromRdf<
        Maybe<bigint>,
        $Maybe.Schema<$Numeric.Schema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.maxCount,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          bigint,
          $Numeric.Schema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      minCount: $ShaclProperty.fromRdf<
        Maybe<bigint>,
        $Maybe.Schema<$Numeric.Schema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.minCount,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          bigint,
          $Numeric.Schema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      names: $ShaclProperty.fromRdf<
        readonly LangStringOrString[],
        $Collection.Schema<LangStringOrString.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: PropertyShapeSpecificProperties.schema.properties.names,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          LangStringOrString,
          LangStringOrString.Schema
        >(LangStringOrString.fromRdfResourceValues),
      }),
      order: $ShaclProperty.fromRdf<
        Maybe<number>,
        $Maybe.Schema<$Numeric.Schema<number>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: PropertyShapeSpecificProperties.schema.properties.order,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          number,
          $Numeric.Schema<number>
        >($Float.fromRdfResourceValues<number>),
      }),
      path: $ShaclProperty.fromRdf<$PropertyPath, $PropertyPath.Schema>({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: PropertyShapeSpecificProperties.schema.properties.path,
        typeFromRdfResourceValues: $PropertyPath.fromRdfResourceValues,
      }),
      qualifiedMaxCount: $ShaclProperty.fromRdf<
        Maybe<bigint>,
        $Maybe.Schema<$Numeric.Schema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.qualifiedMaxCount,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          bigint,
          $Numeric.Schema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      qualifiedMinCount: $ShaclProperty.fromRdf<
        Maybe<bigint>,
        $Maybe.Schema<$Numeric.Schema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.qualifiedMinCount,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          bigint,
          $Numeric.Schema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      qualifiedValueShape: $ShaclProperty.fromRdf<
        Maybe<$Identifier>,
        $Maybe.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.qualifiedValueShape,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      qualifiedValueShapesDisjoint: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties
            .qualifiedValueShapesDisjoint,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      uniqueLang: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.uniqueLang,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
    }).chain((properties) =>
      PropertyShapeSpecificProperties.create(properties),
    );

  export const $toString: $ToStringFunction<
    Pick<PropertyShapeSpecificProperties, "$identifier" | "path">
  > = (_propertyShapeSpecificProperties) =>
    `PropertyShapeSpecificProperties(${JSON.stringify(
      PropertyShapeSpecificProperties.toStringRecord(
        _propertyShapeSpecificProperties,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: PropertyShapeSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, PropertyShapeSpecificProperties.Discriminated> = (
    parameters,
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("PropertyShapeSpecificProperties" as const),
      defaultValue: $Maybe
        .fromJs($identityFromJsFunction)(parameters.defaultValue, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.defaultValue.type,
            value,
          ),
        ),
      descriptions: $Set
        .fromJsScalar(LangStringOrString.fromJs)(parameters.descriptions, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.descriptions.type,
            value,
          ),
        ),
      disjoint: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.disjoint, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.disjoint.type,
            value,
          ),
        ),
      equals: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.equals, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.equals.type,
            value,
          ),
        ),
      groups: $Set
        .fromJsScalar($Identifier.fromJs)(parameters.groups, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.groups.type,
            value,
          ),
        ),
      lessThan: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.lessThan, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.lessThan.type,
            value,
          ),
        ),
      lessThanOrEquals: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.lessThanOrEquals, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.lessThanOrEquals
              .type,
            value,
          ),
        ),
      maxCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.maxCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.maxCount.type,
            value,
          ),
        ),
      minCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.minCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.minCount.type,
            value,
          ),
        ),
      names: $Set
        .fromJsScalar(LangStringOrString.fromJs)(parameters.names, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.names.type,
            value,
          ),
        ),
      order: $Maybe
        .fromJs($identityFromJsFunction)(parameters.order, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.order.type,
            value,
          ),
        ),
      path: Either.of(parameters.path),
      qualifiedMaxCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.qualifiedMaxCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.qualifiedMaxCount
              .type,
            value,
          ),
        ),
      qualifiedMinCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.qualifiedMinCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.qualifiedMinCount
              .type,
            value,
          ),
        ),
      qualifiedValueShape: $Maybe
        .fromJs($Identifier.fromJs)(parameters.qualifiedValueShape, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties
              .qualifiedValueShape.type,
            value,
          ),
        ),
      qualifiedValueShapesDisjoint: $Maybe
        .fromJs($identityFromJsFunction)(
          parameters.qualifiedValueShapesDisjoint,
          {
            defaultNamespace: parameters.$defaultNamespace,
          },
        )
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties
              .qualifiedValueShapesDisjoint.type,
            value,
          ),
        ),
      uniqueLang: $Maybe
        .fromJs($identityFromJsFunction)(parameters.uniqueLang, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.uniqueLang.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: PropertyShapeSpecificProperties.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => PropertyShapeSpecificProperties.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly defaultValue?: (NamedNode | Literal) | Maybe<NamedNode | Literal>;
    readonly descriptions?: string | Literal | readonly (string | Literal)[];
    readonly disjoint?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly equals?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly groups?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | BlankNode
          | NamedNode
          | (keyof $DefaultNamespaceT & string)
          | undefined
        )[];
    readonly lessThan?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly lessThanOrEquals?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly maxCount?: bigint | number | string | Maybe<bigint>;
    readonly minCount?: bigint | number | string | Maybe<bigint>;
    readonly names?: string | Literal | readonly (string | Literal)[];
    readonly order?: number | Maybe<number>;
    readonly path: $PropertyPath;
    readonly qualifiedMaxCount?: bigint | number | string | Maybe<bigint>;
    readonly qualifiedMinCount?: bigint | number | string | Maybe<bigint>;
    readonly qualifiedValueShape?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
    readonly qualifiedValueShapesDisjoint?: boolean | Maybe<boolean>;
    readonly uniqueLang?: boolean | Maybe<boolean>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: PropertyShapeSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => PropertyShapeSpecificProperties.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = PropertyShapeSpecificProperties & {
    readonly $type: "PropertyShapeSpecificProperties";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      PropertyShapeSpecificProperties.is(value) &&
      "$type" in value &&
      value["$type"] === "PropertyShapeSpecificProperties";
  }

  export const fromRdfResource: $FromRdfResourceFunction<PropertyShapeSpecificProperties.Discriminated> =
    $wrap_FromRdfResourceFunction(
      PropertyShapeSpecificProperties._fromRdfResource,
    );

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    PropertyShapeSpecificProperties.Discriminated,
    PropertyShapeSpecificProperties.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          PropertyShapeSpecificProperties.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<PropertyShapeSpecificProperties> = (
    value: unknown,
  ): value is PropertyShapeSpecificProperties =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "defaultValue" in value &&
    $Maybe.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["defaultValue"]) &&
    "descriptions" in value &&
    $Array.is(LangStringOrString.is)(value["descriptions"]) &&
    "disjoint" in value &&
    $Array.is($NamedNode.is)(value["disjoint"]) &&
    "equals" in value &&
    $Array.is($NamedNode.is)(value["equals"]) &&
    "groups" in value &&
    $Array.is($Identifier.is)(value["groups"]) &&
    "lessThan" in value &&
    $Array.is($NamedNode.is)(value["lessThan"]) &&
    "lessThanOrEquals" in value &&
    $Array.is($NamedNode.is)(value["lessThanOrEquals"]) &&
    "maxCount" in value &&
    $Maybe.is($BigInt.is)(value["maxCount"]) &&
    "minCount" in value &&
    $Maybe.is($BigInt.is)(value["minCount"]) &&
    "names" in value &&
    $Array.is(LangStringOrString.is)(value["names"]) &&
    "order" in value &&
    $Maybe.is($Float.is)(value["order"]) &&
    "path" in value &&
    $PropertyPath.is(value["path"]) &&
    "qualifiedMaxCount" in value &&
    $Maybe.is($BigInt.is)(value["qualifiedMaxCount"]) &&
    "qualifiedMinCount" in value &&
    $Maybe.is($BigInt.is)(value["qualifiedMinCount"]) &&
    "qualifiedValueShape" in value &&
    $Maybe.is($Identifier.is)(value["qualifiedValueShape"]) &&
    "qualifiedValueShapesDisjoint" in value &&
    $Maybe.is($Boolean.is)(value["qualifiedValueShapesDisjoint"]) &&
    "uniqueLang" in value &&
    $Maybe.is($Boolean.is)(value["uniqueLang"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      defaultValue: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#defaultValue"),
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Option",
        } as const,
      } as const,
      descriptions: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#description"),
        get type() {
          return {
            get itemType() {
              return LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      disjoint: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#disjoint"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      equals: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#equals"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      groups: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#group"),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Set",
        } as const,
      } as const,
      lessThan: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#lessThan"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      lessThanOrEquals: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#lessThanOrEquals",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      maxCount: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxCount"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      minCount: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minCount"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      names: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#name"),
        get type() {
          return {
            get itemType() {
              return LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      order: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#order"),
        type: {
          itemType: { datatype: $xsd_double, kind: "Float" } as const,
          kind: "Option",
        } as const,
      } as const,
      path: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#path"),
        get type() {
          return $PropertyPath.schema;
        },
      } as const,
      qualifiedMaxCount: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedMaxCount",
        ),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      qualifiedMinCount: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedMinCount",
        ),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      qualifiedValueShape: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedValueShape",
        ),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Option",
        } as const,
      } as const,
      qualifiedValueShapesDisjoint: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedValueShapesDisjoint",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      uniqueLang: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#uniqueLang"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<PropertyShapeSpecificProperties, "$identifier" | "path">
  > = (_propertyShapeSpecificProperties) =>
    $compactRecord({
      $identifier: _propertyShapeSpecificProperties.$identifier().toString(),
      path: $PropertyPath.$toString(_propertyShapeSpecificProperties.path),
    });
}

export type BaseShape = {
  readonly $identifier: () => BaseShape.Identifier;

  readonly and: Maybe<readonly $Identifier[]>;

  readonly classes: readonly NamedNode[];

  readonly comments: readonly Literal[];

  readonly datatype: Maybe<NamedNode>;

  readonly deactivated: Maybe<boolean>;

  readonly flags: Maybe<string>;

  readonly hasValues: readonly (NamedNode | Literal)[];

  readonly in_: Maybe<readonly (NamedNode | Literal)[]>;

  readonly isDefinedBy: Maybe<$Identifier>;

  readonly labels: readonly Literal[];

  readonly languageIn: Maybe<readonly string[]>;

  readonly maxExclusive: Maybe<Literal>;

  readonly maxInclusive: Maybe<Literal>;

  readonly maxLength: Maybe<bigint>;

  readonly message: Maybe<string>;

  readonly minExclusive: Maybe<Literal>;

  readonly minInclusive: Maybe<Literal>;

  readonly minLength: Maybe<bigint>;

  readonly node: Maybe<$Identifier>;

  readonly nodeKind: Maybe<
    NamedNode<
      | "http://www.w3.org/ns/shacl#BlankNode"
      | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
      | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
      | "http://www.w3.org/ns/shacl#IRI"
      | "http://www.w3.org/ns/shacl#IRIOrLiteral"
      | "http://www.w3.org/ns/shacl#Literal"
    >
  >;

  readonly not: readonly $Identifier[];

  readonly or: Maybe<readonly $Identifier[]>;

  readonly pattern: Maybe<string>;

  readonly severity: Maybe<Severity>;

  readonly targetClasses: readonly NamedNode[];

  readonly targetNodes: readonly (NamedNode | Literal)[];

  readonly targetObjectsOf: readonly NamedNode[];

  readonly targetSubjectsOf: readonly NamedNode[];

  readonly types: readonly NamedNode[];

  readonly xone: Maybe<readonly $Identifier[]>;
};

export namespace BaseShape {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    BaseShape.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: BaseShape.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      and: $ShaclProperty.fromRdf<
        Maybe<readonly $Identifier[]>,
        $Maybe.Schema<$Collection.Schema<$Identifier.Schema>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.and,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          readonly $Identifier[],
          $Collection.Schema<$Identifier.Schema>
        >(
          $List.fromRdfResourceValues<$Identifier, $Identifier.Schema>(
            $Identifier.fromRdfResourceValues,
          ),
        ),
      }),
      classes: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.classes,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      comments: $ShaclProperty.fromRdf<
        readonly Literal[],
        $Collection.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.comments,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      datatype: $ShaclProperty.fromRdf<
        Maybe<NamedNode>,
        $Maybe.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.datatype,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      deactivated: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.deactivated,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      flags: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.flags,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      hasValues: $ShaclProperty.fromRdf<
        readonly (NamedNode | Literal)[],
        $Collection.Schema<$Term.Schema<NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.hasValues,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode | Literal,
          $Term.Schema<NamedNode | Literal>
        >($Term.fromRdfResourceValues<NamedNode | Literal>),
      }),
      in_: $ShaclProperty.fromRdf<
        Maybe<readonly (NamedNode | Literal)[]>,
        $Maybe.Schema<$Collection.Schema<$Term.Schema<NamedNode | Literal>>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.in_,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          readonly (NamedNode | Literal)[],
          $Collection.Schema<$Term.Schema<NamedNode | Literal>>
        >(
          $List.fromRdfResourceValues<
            NamedNode | Literal,
            $Term.Schema<NamedNode | Literal>
          >($Term.fromRdfResourceValues<NamedNode | Literal>),
        ),
      }),
      isDefinedBy: $ShaclProperty.fromRdf<
        Maybe<$Identifier>,
        $Maybe.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.isDefinedBy,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      labels: $ShaclProperty.fromRdf<
        readonly Literal[],
        $Collection.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.labels,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      languageIn: $ShaclProperty.fromRdf<
        Maybe<readonly string[]>,
        $Maybe.Schema<$Collection.Schema<$String.Schema<string>>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.languageIn,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          readonly string[],
          $Collection.Schema<$String.Schema<string>>
        >(
          $List.fromRdfResourceValues<string, $String.Schema<string>>(
            $String.fromRdfResourceValues<string>,
          ),
        ),
      }),
      maxExclusive: $ShaclProperty.fromRdf<
        Maybe<Literal>,
        $Maybe.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.maxExclusive,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      maxInclusive: $ShaclProperty.fromRdf<
        Maybe<Literal>,
        $Maybe.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.maxInclusive,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      maxLength: $ShaclProperty.fromRdf<
        Maybe<bigint>,
        $Maybe.Schema<$Numeric.Schema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.maxLength,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          bigint,
          $Numeric.Schema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      message: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.message,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      minExclusive: $ShaclProperty.fromRdf<
        Maybe<Literal>,
        $Maybe.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.minExclusive,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      minInclusive: $ShaclProperty.fromRdf<
        Maybe<Literal>,
        $Maybe.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.minInclusive,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      minLength: $ShaclProperty.fromRdf<
        Maybe<bigint>,
        $Maybe.Schema<$Numeric.Schema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.minLength,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          bigint,
          $Numeric.Schema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      node: $ShaclProperty.fromRdf<
        Maybe<$Identifier>,
        $Maybe.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.node,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      nodeKind: $ShaclProperty.fromRdf<
        Maybe<
          NamedNode<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >
        >,
        $Maybe.Schema<
          $NamedNode.Schema<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >
        >
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.nodeKind,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          NamedNode<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >,
          $NamedNode.Schema<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >
        >(
          $NamedNode.fromRdfResourceValues<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >,
        ),
      }),
      not: $ShaclProperty.fromRdf<
        readonly $Identifier[],
        $Collection.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.not,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      or: $ShaclProperty.fromRdf<
        Maybe<readonly $Identifier[]>,
        $Maybe.Schema<$Collection.Schema<$Identifier.Schema>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.or,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          readonly $Identifier[],
          $Collection.Schema<$Identifier.Schema>
        >(
          $List.fromRdfResourceValues<$Identifier, $Identifier.Schema>(
            $Identifier.fromRdfResourceValues,
          ),
        ),
      }),
      pattern: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.pattern,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      severity: $ShaclProperty.fromRdf<
        Maybe<Severity>,
        $Maybe.Schema<$NamedNode.Schema<Severity["value"]>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.severity,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          Severity,
          $NamedNode.Schema<Severity["value"]>
        >($NamedNode.fromRdfResourceValues<Severity["value"]>),
      }),
      targetClasses: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetClasses,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      targetNodes: $ShaclProperty.fromRdf<
        readonly (NamedNode | Literal)[],
        $Collection.Schema<$Term.Schema<NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetNodes,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode | Literal,
          $Term.Schema<NamedNode | Literal>
        >($Term.fromRdfResourceValues<NamedNode | Literal>),
      }),
      targetObjectsOf: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetObjectsOf,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      targetSubjectsOf: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetSubjectsOf,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      types: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.types,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      xone: $ShaclProperty.fromRdf<
        Maybe<readonly $Identifier[]>,
        $Maybe.Schema<$Collection.Schema<$Identifier.Schema>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.xone,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          readonly $Identifier[],
          $Collection.Schema<$Identifier.Schema>
        >(
          $List.fromRdfResourceValues<$Identifier, $Identifier.Schema>(
            $Identifier.fromRdfResourceValues,
          ),
        ),
      }),
    }).chain((properties) => BaseShape.create(properties));

  export const $toString: $ToStringFunction<Pick<BaseShape, "$identifier">> = (
    _baseShape,
  ) => `BaseShape(${JSON.stringify(BaseShape.toStringRecord(_baseShape))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: BaseShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, BaseShape.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("BaseShape" as const),
      and: $Maybe
        .fromJs($List.fromJs($Identifier.fromJs))(parameters.and, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            BaseShape.schema.properties.and.type,
            value,
          ),
        ),
      classes: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.classes, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.classes.type,
            value,
          ),
        ),
      comments: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comments, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.comments.type,
            value,
          ),
        ),
      datatype: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.datatype, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.datatype.type,
            value,
          ),
        ),
      deactivated: $Maybe
        .fromJs($identityFromJsFunction)(parameters.deactivated, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.deactivated.type,
            value,
          ),
        ),
      flags: $Maybe
        .fromJs($identityFromJsFunction)(parameters.flags, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.flags.type,
            value,
          ),
        ),
      hasValues: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.hasValues, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.hasValues.type,
            value,
          ),
        ),
      in_: $Maybe
        .fromJs($List.fromJs($identityFromJsFunction))(parameters.in_, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            BaseShape.schema.properties.in_.type,
            value,
          ),
        ),
      isDefinedBy: $Maybe
        .fromJs($Identifier.fromJs)(parameters.isDefinedBy, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.isDefinedBy.type,
            value,
          ),
        ),
      labels: $Set
        .fromJsScalar($Literal.fromJs)(parameters.labels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.labels.type,
            value,
          ),
        ),
      languageIn: $Maybe
        .fromJs($List.fromJs($identityFromJsFunction))(parameters.languageIn, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            BaseShape.schema.properties.languageIn.type,
            value,
          ),
        ),
      maxExclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.maxExclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.maxExclusive.type,
            value,
          ),
        ),
      maxInclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.maxInclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.maxInclusive.type,
            value,
          ),
        ),
      maxLength: $Maybe
        .fromJs($BigInt.fromJs)(parameters.maxLength, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.maxLength.type,
            value,
          ),
        ),
      message: $Maybe
        .fromJs($identityFromJsFunction)(parameters.message, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.message.type,
            value,
          ),
        ),
      minExclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.minExclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.minExclusive.type,
            value,
          ),
        ),
      minInclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.minInclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.minInclusive.type,
            value,
          ),
        ),
      minLength: $Maybe
        .fromJs($BigInt.fromJs)(parameters.minLength, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.minLength.type,
            value,
          ),
        ),
      node: $Maybe
        .fromJs($Identifier.fromJs)(parameters.node, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.node.type,
            value,
          ),
        ),
      nodeKind: $Maybe
        .fromJs(
          $ConstNamedNode.fromJs<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >,
        )(parameters.nodeKind, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.nodeKind.type,
            value,
          ),
        ),
      not: $Set
        .fromJsScalar($Identifier.fromJs)(parameters.not, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.not.type,
            value,
          ),
        ),
      or: $Maybe
        .fromJs($List.fromJs($Identifier.fromJs))(parameters.or, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            BaseShape.schema.properties.or.type,
            value,
          ),
        ),
      pattern: $Maybe
        .fromJs($identityFromJsFunction)(parameters.pattern, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.pattern.type,
            value,
          ),
        ),
      severity: $Maybe
        .fromJs($ConstNamedNode.fromJs<Severity["value"]>)(
          parameters.severity,
          {
            defaultNamespace: parameters.$defaultNamespace,
          },
        )
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.severity.type,
            value,
          ),
        ),
      targetClasses: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.targetClasses, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.targetClasses.type,
            value,
          ),
        ),
      targetNodes: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.targetNodes, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.targetNodes.type,
            value,
          ),
        ),
      targetObjectsOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.targetObjectsOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.targetObjectsOf.type,
            value,
          ),
        ),
      targetSubjectsOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.targetSubjectsOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.targetSubjectsOf.type,
            value,
          ),
        ),
      types: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.types, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.types.type,
            value,
          ),
        ),
      xone: $Maybe
        .fromJs($List.fromJs($Identifier.fromJs))(parameters.xone, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            BaseShape.schema.properties.xone.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: BaseShape.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => BaseShape.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly and?:
      | readonly (
          | BlankNode
          | NamedNode
          | (keyof $DefaultNamespaceT & string)
          | undefined
        )[]
      | Maybe<readonly $Identifier[]>;
    readonly classes?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly comments?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly datatype?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly deactivated?: boolean | Maybe<boolean>;
    readonly flags?: string | Maybe<string>;
    readonly hasValues?:
      | (NamedNode | Literal)
      | readonly (NamedNode | Literal)[];
    readonly in_?:
      | readonly (NamedNode | Literal)[]
      | Maybe<readonly (NamedNode | Literal)[]>;
    readonly isDefinedBy?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
    readonly labels?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly languageIn?: readonly string[] | Maybe<readonly string[]>;
    readonly maxExclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly maxInclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly maxLength?: bigint | number | string | Maybe<bigint>;
    readonly message?: string | Maybe<string>;
    readonly minExclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly minInclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly minLength?: bigint | number | string | Maybe<bigint>;
    readonly node?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
    readonly nodeKind?:
      | (
          | "http://www.w3.org/ns/shacl#BlankNode"
          | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
          | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
          | "http://www.w3.org/ns/shacl#IRI"
          | "http://www.w3.org/ns/shacl#IRIOrLiteral"
          | "http://www.w3.org/ns/shacl#Literal"
        )
      | NamedNode<
          | "http://www.w3.org/ns/shacl#BlankNode"
          | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
          | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
          | "http://www.w3.org/ns/shacl#IRI"
          | "http://www.w3.org/ns/shacl#IRIOrLiteral"
          | "http://www.w3.org/ns/shacl#Literal"
        >
      | Maybe<
          NamedNode<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >
        >;
    readonly not?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | BlankNode
          | NamedNode
          | (keyof $DefaultNamespaceT & string)
          | undefined
        )[];
    readonly or?:
      | readonly (
          | BlankNode
          | NamedNode
          | (keyof $DefaultNamespaceT & string)
          | undefined
        )[]
      | Maybe<readonly $Identifier[]>;
    readonly pattern?: string | Maybe<string>;
    readonly severity?: Severity["value"] | Severity | Maybe<Severity>;
    readonly targetClasses?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly targetNodes?:
      | (NamedNode | Literal)
      | readonly (NamedNode | Literal)[];
    readonly targetObjectsOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly targetSubjectsOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly types?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly xone?:
      | readonly (
          | BlankNode
          | NamedNode
          | (keyof $DefaultNamespaceT & string)
          | undefined
        )[]
      | Maybe<readonly $Identifier[]>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: BaseShape.CreateParameters<$DefaultNamespaceT>,
  ) => BaseShape.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = BaseShape & { readonly $type: "BaseShape" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      BaseShape.is(value) && "$type" in value && value["$type"] === "BaseShape";
  }

  export const fromRdfResource: $FromRdfResourceFunction<BaseShape.Discriminated> =
    $wrap_FromRdfResourceFunction(BaseShape._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    BaseShape.Discriminated,
    BaseShape.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => BaseShape.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<BaseShape> = (
    value: unknown,
  ): value is BaseShape =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "and" in value &&
    $Maybe.is($Array.is($Identifier.is))(value["and"]) &&
    "classes" in value &&
    $Array.is($NamedNode.is)(value["classes"]) &&
    "comments" in value &&
    $Array.is($Literal.is)(value["comments"]) &&
    "datatype" in value &&
    $Maybe.is($NamedNode.is)(value["datatype"]) &&
    "deactivated" in value &&
    $Maybe.is($Boolean.is)(value["deactivated"]) &&
    "flags" in value &&
    $Maybe.is($String.is)(value["flags"]) &&
    "hasValues" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["hasValues"]) &&
    "in_" in value &&
    $Maybe.is(
      $Array.is(
        ((value) =>
          $NamedNode.is(value) ||
          $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
      ),
    )(value["in_"]) &&
    "isDefinedBy" in value &&
    $Maybe.is($Identifier.is)(value["isDefinedBy"]) &&
    "labels" in value &&
    $Array.is($Literal.is)(value["labels"]) &&
    "languageIn" in value &&
    $Maybe.is($Array.is($String.is))(value["languageIn"]) &&
    "maxExclusive" in value &&
    $Maybe.is($Literal.is)(value["maxExclusive"]) &&
    "maxInclusive" in value &&
    $Maybe.is($Literal.is)(value["maxInclusive"]) &&
    "maxLength" in value &&
    $Maybe.is($BigInt.is)(value["maxLength"]) &&
    "message" in value &&
    $Maybe.is($String.is)(value["message"]) &&
    "minExclusive" in value &&
    $Maybe.is($Literal.is)(value["minExclusive"]) &&
    "minInclusive" in value &&
    $Maybe.is($Literal.is)(value["minInclusive"]) &&
    "minLength" in value &&
    $Maybe.is($BigInt.is)(value["minLength"]) &&
    "node" in value &&
    $Maybe.is($Identifier.is)(value["node"]) &&
    "nodeKind" in value &&
    $Maybe.is($NamedNode.is)(value["nodeKind"]) &&
    "not" in value &&
    $Array.is($Identifier.is)(value["not"]) &&
    "or" in value &&
    $Maybe.is($Array.is($Identifier.is))(value["or"]) &&
    "pattern" in value &&
    $Maybe.is($String.is)(value["pattern"]) &&
    "severity" in value &&
    $Maybe.is($NamedNode.is)(value["severity"]) &&
    "targetClasses" in value &&
    $Array.is($NamedNode.is)(value["targetClasses"]) &&
    "targetNodes" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["targetNodes"]) &&
    "targetObjectsOf" in value &&
    $Array.is($NamedNode.is)(value["targetObjectsOf"]) &&
    "targetSubjectsOf" in value &&
    $Array.is($NamedNode.is)(value["targetSubjectsOf"]) &&
    "types" in value &&
    $Array.is($NamedNode.is)(value["types"]) &&
    "xone" in value &&
    $Maybe.is($Array.is($Identifier.is))(value["xone"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      and: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#and"),
        type: {
          itemType: {
            itemType: { kind: "Identifier" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      classes: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#class"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      comments: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      datatype: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#datatype"),
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      deactivated: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#deactivated"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      flags: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#flags"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      hasValues: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#hasValue"),
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      in_: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#in"),
        type: {
          itemType: {
            itemType: {
              kind: "Term",
              types: ["NamedNode", "Literal"],
            } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      isDefinedBy: {
        kind: "Shacl",
        path: $rdfs_isDefinedBy,
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Option",
        } as const,
      } as const,
      labels: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      languageIn: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#languageIn"),
        type: {
          itemType: {
            itemType: { datatype: $xsd_string, kind: "String" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      maxExclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxExclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      maxInclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxInclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      maxLength: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxLength"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      message: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#message"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      minExclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minExclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      minInclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minInclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      minLength: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minLength"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      node: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#node"),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Option",
        } as const,
      } as const,
      nodeKind: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#nodeKind"),
        type: {
          itemType: {
            in: [
              dataFactory.namedNode("http://www.w3.org/ns/shacl#BlankNode"),
              dataFactory.namedNode(
                "http://www.w3.org/ns/shacl#BlankNodeOrIRI",
              ),
              dataFactory.namedNode(
                "http://www.w3.org/ns/shacl#BlankNodeOrLiteral",
              ),
              dataFactory.namedNode("http://www.w3.org/ns/shacl#IRI"),
              dataFactory.namedNode("http://www.w3.org/ns/shacl#IRIOrLiteral"),
              dataFactory.namedNode("http://www.w3.org/ns/shacl#Literal"),
            ] as const,
            kind: "Iri",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      not: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#not"),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Set",
        } as const,
      } as const,
      or: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#or"),
        type: {
          itemType: {
            itemType: { kind: "Identifier" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      pattern: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#pattern"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      severity: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#severity"),
        get type() {
          return {
            get itemType() {
              return Severity.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      targetClasses: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#targetClass"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      targetNodes: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#targetNode"),
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      targetObjectsOf: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#targetObjectsOf",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      targetSubjectsOf: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#targetSubjectsOf",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      types: {
        kind: "Shacl",
        path: $rdf_type,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      xone: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#xone"),
        type: {
          itemType: {
            itemType: { kind: "Identifier" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<BaseShape, "$identifier">
  > = (_baseShape) =>
    $compactRecord({ $identifier: _baseShape.$identifier().toString() });
}

export type PropertyShape = BaseShape & PropertyShapeSpecificProperties;

export namespace PropertyShape {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    PropertyShape.Discriminated
  > = (resource, options) =>
    BaseShape.fromRdfResource(resource, options).chain((member0) =>
      PropertyShapeSpecificProperties.fromRdfResource(resource, options).map(
        (member1) => ({
          ...member0,
          ...member1,
          $type: "PropertyShape" as const,
        }),
      ),
    );

  export const $toString: $ToStringFunction<PropertyShape> = (value) =>
    JSON.stringify([
      BaseShape.$toString(value),
      PropertyShapeSpecificProperties.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: PropertyShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, PropertyShape.Discriminated> = (parameters) =>
    BaseShape.create(parameters)
      .chain((member0) =>
        PropertyShapeSpecificProperties.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          $type: "PropertyShape" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: PropertyShape.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = BaseShape.CreateParameters<$DefaultNamespaceT> &
    PropertyShapeSpecificProperties.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: PropertyShape.CreateParameters<$DefaultNamespaceT>,
  ) => PropertyShape.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = PropertyShape & {
    readonly $type: "PropertyShape";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      PropertyShape.is(value) &&
      "$type" in value &&
      value["$type"] === "PropertyShape";
  }

  export const fromRdfResource: $FromRdfResourceFunction<PropertyShape.Discriminated> =
    $wrap_FromRdfResourceFunction(PropertyShape._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    PropertyShape.Discriminated,
    PropertyShape.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => PropertyShape.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<PropertyShape> = (
    value: unknown,
  ): value is PropertyShape.Discriminated =>
    BaseShape.is(value) && PropertyShapeSpecificProperties.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      BaseShape.schema,
      PropertyShapeSpecificProperties.schema,
    ] as const,
  } as const;

  export type Schema = typeof schema;
}

export type NodeShapeSpecificProperties = {
  readonly $identifier: () => NodeShapeSpecificProperties.Identifier;

  readonly closed: Maybe<boolean>;

  readonly ignoredProperties: Maybe<readonly NamedNode[]>;

  readonly properties: readonly $Identifier[];

  readonly subClassOf: readonly NamedNode[];
};

export namespace NodeShapeSpecificProperties {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    NodeShapeSpecificProperties.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema:
            NodeShapeSpecificProperties.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      closed: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: NodeShapeSpecificProperties.schema.properties.closed,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      ignoredProperties: $ShaclProperty.fromRdf<
        Maybe<readonly NamedNode[]>,
        $Maybe.Schema<$Collection.Schema<$NamedNode.Schema<string>>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.ignoredProperties,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          readonly NamedNode[],
          $Collection.Schema<$NamedNode.Schema<string>>
        >(
          $List.fromRdfResourceValues<NamedNode, $NamedNode.Schema<string>>(
            $NamedNode.fromRdfResourceValues<string>,
          ),
        ),
      }),
      properties: $ShaclProperty.fromRdf<
        readonly $Identifier[],
        $Collection.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.properties,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      subClassOf: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.subClassOf,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
    }).chain((properties) => NodeShapeSpecificProperties.create(properties));

  export const $toString: $ToStringFunction<
    Pick<NodeShapeSpecificProperties, "$identifier">
  > = (_nodeShapeSpecificProperties) =>
    `NodeShapeSpecificProperties(${JSON.stringify(
      NodeShapeSpecificProperties.toStringRecord(_nodeShapeSpecificProperties),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: NodeShapeSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, NodeShapeSpecificProperties.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("NodeShapeSpecificProperties" as const),
      closed: $Maybe
        .fromJs($identityFromJsFunction)(parameters.closed, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.closed.type,
            value,
          ),
        ),
      ignoredProperties: $Maybe
        .fromJs($List.fromJs($NamedNode.fromJs))(parameters.ignoredProperties, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            NodeShapeSpecificProperties.schema.properties.ignoredProperties
              .type,
            value,
          ),
        ),
      properties: $Set
        .fromJsScalar($Identifier.fromJs)(parameters.properties, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.properties.type,
            value,
          ),
        ),
      subClassOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.subClassOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.subClassOf.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: NodeShapeSpecificProperties.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => NodeShapeSpecificProperties.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly closed?: boolean | Maybe<boolean>;
    readonly ignoredProperties?:
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[]
      | Maybe<readonly NamedNode[]>;
    readonly properties?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | BlankNode
          | NamedNode
          | (keyof $DefaultNamespaceT & string)
          | undefined
        )[];
    readonly subClassOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: NodeShapeSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => NodeShapeSpecificProperties.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = NodeShapeSpecificProperties & {
    readonly $type: "NodeShapeSpecificProperties";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      NodeShapeSpecificProperties.is(value) &&
      "$type" in value &&
      value["$type"] === "NodeShapeSpecificProperties";
  }

  export const fromRdfResource: $FromRdfResourceFunction<NodeShapeSpecificProperties.Discriminated> =
    $wrap_FromRdfResourceFunction(NodeShapeSpecificProperties._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    NodeShapeSpecificProperties.Discriminated,
    NodeShapeSpecificProperties.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          NodeShapeSpecificProperties.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<NodeShapeSpecificProperties> = (
    value: unknown,
  ): value is NodeShapeSpecificProperties =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "closed" in value &&
    $Maybe.is($Boolean.is)(value["closed"]) &&
    "ignoredProperties" in value &&
    $Maybe.is($Array.is($NamedNode.is))(value["ignoredProperties"]) &&
    "properties" in value &&
    $Array.is($Identifier.is)(value["properties"]) &&
    "subClassOf" in value &&
    $Array.is($NamedNode.is)(value["subClassOf"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      closed: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#closed"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      ignoredProperties: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#ignoredProperties",
        ),
        type: {
          itemType: {
            itemType: { kind: "Iri" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      properties: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#property"),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Set",
        } as const,
      } as const,
      subClassOf: {
        kind: "Shacl",
        path: $rdfs_subClassOf,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<NodeShapeSpecificProperties, "$identifier">
  > = (_nodeShapeSpecificProperties) =>
    $compactRecord({
      $identifier: _nodeShapeSpecificProperties.$identifier().toString(),
    });
}

export type NodeShape = BaseShape & NodeShapeSpecificProperties;

export namespace NodeShape {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    NodeShape.Discriminated
  > = (resource, options) =>
    BaseShape.fromRdfResource(resource, options).chain((member0) =>
      NodeShapeSpecificProperties.fromRdfResource(resource, options).map(
        (member1) => ({
          ...member0,
          ...member1,
          $type: "NodeShape" as const,
        }),
      ),
    );

  export const $toString: $ToStringFunction<NodeShape> = (value) =>
    JSON.stringify([
      BaseShape.$toString(value),
      NodeShapeSpecificProperties.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: NodeShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, NodeShape.Discriminated> = (parameters) =>
    BaseShape.create(parameters)
      .chain((member0) =>
        NodeShapeSpecificProperties.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          $type: "NodeShape" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: NodeShape.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = BaseShape.CreateParameters<$DefaultNamespaceT> &
    NodeShapeSpecificProperties.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: NodeShape.CreateParameters<$DefaultNamespaceT>,
  ) => NodeShape.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = NodeShape & { readonly $type: "NodeShape" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      NodeShape.is(value) && "$type" in value && value["$type"] === "NodeShape";
  }

  export const fromRdfResource: $FromRdfResourceFunction<NodeShape.Discriminated> =
    $wrap_FromRdfResourceFunction(NodeShape._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    NodeShape.Discriminated,
    NodeShape.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => NodeShape.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<NodeShape> = (
    value: unknown,
  ): value is NodeShape.Discriminated =>
    BaseShape.is(value) && NodeShapeSpecificProperties.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [BaseShape.schema, NodeShapeSpecificProperties.schema] as const,
  } as const;

  export type Schema = typeof schema;
}

export type Shape = NodeShape.Discriminated | PropertyShape.Discriminated;

export namespace Shape {
  export const $toString: $ToStringFunction<Shape> = (value) => {
    if (value["$type"] === "NodeShape") {
      return NodeShape.$toString(value);
    }
    if (value["$type"] === "PropertyShape") {
      return PropertyShape.$toString(value);
    }

    throw new Error("unable to serialize to string");
  };

  export const fromRdfResource: $FromRdfResourceFunction<Shape> = (
    resource,
    options,
  ) =>
    (
      NodeShape.fromRdfResource(resource, {
        ...options,
        ignoreRdfType: false,
      }) as Either<Error, Shape>
    ).altLazy(
      () =>
        PropertyShape.fromRdfResource(resource, {
          ...options,
          ignoreRdfType: false,
        }) as Either<Error, Shape>,
    );

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Shape,
    Shape.Schema
  > = (inputValues, options) => {
    const memberInputValues: Resource.Values[] = Array.from({ length: 2 }).map(
      () =>
        Resource.Values.empty({
          focusResource: inputValues.focusResource,
          propertyPath: inputValues.propertyPath,
        }),
    );
    for (const inputValue of inputValues) {
      const inputValueAsValues = inputValue.toValues();
      let memberOutputValuesEither: Either<Error, unknown> | undefined;
      for (let memberI = 0; memberI < 2; memberI++) {
        if (memberI === 0) {
          memberOutputValuesEither = NodeShape.fromRdfResourceValues(
            inputValueAsValues,
            {
              ...options,
              ignoreRdfType: false,
              schema: options.schema.members["NodeShape"].type,
            },
          );
          if (memberOutputValuesEither.isRight()) {
            memberInputValues[memberI] =
              memberInputValues[memberI].concat(inputValue);
            break;
          }
        } else if (memberI === 1) {
          memberOutputValuesEither = PropertyShape.fromRdfResourceValues(
            inputValueAsValues,
            {
              ...options,
              ignoreRdfType: false,
              schema: options.schema.members["PropertyShape"].type,
            },
          );
          if (memberOutputValuesEither.isRight()) {
            memberInputValues[memberI] =
              memberInputValues[memberI].concat(inputValue);
            break;
          }
        }
      }
      if (memberOutputValuesEither!.isLeft()) {
        return memberOutputValuesEither;
      }
    }

    let collectedOutputValues: Resource.Values<Shape> = Resource.Values.empty({
      focusResource: inputValues.focusResource,
      propertyPath: inputValues.propertyPath,
    });
    for (let memberI = 0; memberI < 2; memberI++) {
      if (memberInputValues[memberI].length === 0) {
        continue;
      }
      switch (memberI) {
        case 0:
          collectedOutputValues = collectedOutputValues.concat(
            ...NodeShape.fromRdfResourceValues(memberInputValues[memberI], {
              ...options,
              ignoreRdfType: false,
              schema: options.schema.members["NodeShape"].type,
            }).unsafeCoerce(),
          );
          break;
        case 1:
          collectedOutputValues = collectedOutputValues.concat(
            ...PropertyShape.fromRdfResourceValues(memberInputValues[memberI], {
              ...options,
              ignoreRdfType: false,
              schema: options.schema.members["PropertyShape"].type,
            }).unsafeCoerce(),
          );
          break;
      }
    }
    return Right(collectedOutputValues);
  };

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<Shape> = (
    value: unknown,
  ): value is Shape => NodeShape.is(value) || PropertyShape.is(value);

  export const schema = {
    kind: "ObjectDiscriminatedUnion",
    members: {
      NodeShape: { discriminantValues: ["NodeShape"], type: NodeShape.schema },
      PropertyShape: {
        discriminantValues: ["PropertyShape"],
        type: PropertyShape.schema,
      },
    },
  } as const;

  export type Schema = typeof schema;
}

export type Severity = NamedNode<(typeof Severity.schema)["inValues"][number]>;

export namespace Severity {
  const inValues = [
    "http://www.w3.org/ns/shacl#Info",
    "http://www.w3.org/ns/shacl#Warning",
    "http://www.w3.org/ns/shacl#Violation",
  ] as const;

  export const schema = {
    in: inValues.map((inValue) => dataFactory.namedNode(inValue)),
    inValues,
    kind: "Iri",
  } as const;

  export type Schema = typeof schema;
}

export type PropertyGroup = {
  readonly $identifier: () => PropertyGroup.Identifier;

  readonly comments: readonly Literal[];

  readonly labels: readonly Literal[];
};

export namespace PropertyGroup {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    PropertyGroup.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: PropertyGroup.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      comments: $ShaclProperty.fromRdf<
        readonly Literal[],
        $Collection.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.comments,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      labels: $ShaclProperty.fromRdf<
        readonly Literal[],
        $Collection.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.labels,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
    }).chain((properties) => PropertyGroup.create(properties));

  export const $toString: $ToStringFunction<
    Pick<PropertyGroup, "$identifier">
  > = (_propertyGroup) =>
    `PropertyGroup(${JSON.stringify(PropertyGroup.toStringRecord(_propertyGroup))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: PropertyGroup.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, PropertyGroup.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("PropertyGroup" as const),
      comments: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comments, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.comments.type,
            value,
          ),
        ),
      labels: $Set
        .fromJsScalar($Literal.fromJs)(parameters.labels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.labels.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: PropertyGroup.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => PropertyGroup.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly comments?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly labels?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: PropertyGroup.CreateParameters<$DefaultNamespaceT>,
  ) => PropertyGroup.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = PropertyGroup & {
    readonly $type: "PropertyGroup";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      PropertyGroup.is(value) &&
      "$type" in value &&
      value["$type"] === "PropertyGroup";
  }

  export const fromRdfResource: $FromRdfResourceFunction<PropertyGroup.Discriminated> =
    $wrap_FromRdfResourceFunction(PropertyGroup._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    PropertyGroup.Discriminated,
    PropertyGroup.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => PropertyGroup.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<PropertyGroup> = (
    value: unknown,
  ): value is PropertyGroup =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "comments" in value &&
    $Array.is($Literal.is)(value["comments"]) &&
    "labels" in value &&
    $Array.is($Literal.is)(value["labels"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      comments: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      labels: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<PropertyGroup, "$identifier">
  > = (_propertyGroup) =>
    $compactRecord({ $identifier: _propertyGroup.$identifier().toString() });
}

export type Ontology = {
  readonly $identifier: () => Ontology.Identifier;

  readonly comments: readonly Literal[];

  readonly labels: readonly Literal[];
};

export namespace Ontology {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    Ontology.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: Ontology.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      comments: $ShaclProperty.fromRdf<
        readonly Literal[],
        $Collection.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.comments,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      labels: $ShaclProperty.fromRdf<
        readonly Literal[],
        $Collection.Schema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.labels,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
    }).chain((properties) => Ontology.create(properties));

  export const $toString: $ToStringFunction<Pick<Ontology, "$identifier">> = (
    _ontology,
  ) => `Ontology(${JSON.stringify(Ontology.toStringRecord(_ontology))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Ontology.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, Ontology.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("Ontology" as const),
      comments: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comments, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.comments.type,
            value,
          ),
        ),
      labels: $Set
        .fromJsScalar($Literal.fromJs)(parameters.labels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.labels.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: Ontology.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => Ontology.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly comments?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly labels?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Ontology.CreateParameters<$DefaultNamespaceT>,
  ) => Ontology.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = Ontology & { readonly $type: "Ontology" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      Ontology.is(value) && "$type" in value && value["$type"] === "Ontology";
  }

  export const fromRdfResource: $FromRdfResourceFunction<Ontology.Discriminated> =
    $wrap_FromRdfResourceFunction(Ontology._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Ontology.Discriminated,
    Ontology.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => Ontology.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<Ontology> = (
    value: unknown,
  ): value is Ontology =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "comments" in value &&
    $Array.is($Literal.is)(value["comments"]) &&
    "labels" in value &&
    $Array.is($Literal.is)(value["labels"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      comments: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      labels: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<Ontology, "$identifier">
  > = (_ontology) =>
    $compactRecord({ $identifier: _ontology.$identifier().toString() });
}

export type LangStringOrString = string | Literal;

export namespace LangStringOrString {
  export const $toString: $ToStringFunction<LangStringOrString> = (value) => {
    if (typeof value === "string") {
      return value.toString();
    }
    if (typeof value === "object") {
      return value.toString();
    }

    throw new Error("unable to serialize to string");
  };

  export const fromJs = $identityFromJsFunction;

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    LangStringOrString,
    LangStringOrString.Schema
  > = (inputValues, options) => {
    const memberInputValues: Resource.Values[] = Array.from({ length: 2 }).map(
      () =>
        Resource.Values.empty({
          focusResource: inputValues.focusResource,
          propertyPath: inputValues.propertyPath,
        }),
    );
    for (const inputValue of inputValues) {
      const inputValueAsValues = inputValue.toValues();
      let memberOutputValuesEither: Either<Error, unknown> | undefined;
      for (let memberI = 0; memberI < 2; memberI++) {
        if (memberI === 0) {
          memberOutputValuesEither = $String.fromRdfResourceValues<string>(
            inputValueAsValues,
            {
              ...options,
              ignoreRdfType: false,
              schema: options.schema.members["string"].type,
            },
          );
          if (memberOutputValuesEither.isRight()) {
            memberInputValues[memberI] =
              memberInputValues[memberI].concat(inputValue);
            break;
          }
        } else if (memberI === 1) {
          memberOutputValuesEither = $LangString.fromRdfResourceValues(
            inputValueAsValues,
            {
              ...options,
              ignoreRdfType: false,
              schema: options.schema.members["object"].type,
            },
          );
          if (memberOutputValuesEither.isRight()) {
            memberInputValues[memberI] =
              memberInputValues[memberI].concat(inputValue);
            break;
          }
        }
      }
      if (memberOutputValuesEither!.isLeft()) {
        return memberOutputValuesEither;
      }
    }

    let collectedOutputValues: Resource.Values<LangStringOrString> =
      Resource.Values.empty({
        focusResource: inputValues.focusResource,
        propertyPath: inputValues.propertyPath,
      });
    for (let memberI = 0; memberI < 2; memberI++) {
      if (memberInputValues[memberI].length === 0) {
        continue;
      }
      switch (memberI) {
        case 0:
          collectedOutputValues = collectedOutputValues.concat(
            ...$String
              .fromRdfResourceValues<string>(memberInputValues[memberI], {
                ...options,
                ignoreRdfType: false,
                schema: options.schema.members["string"].type,
              })
              .unsafeCoerce(),
          );
          break;
        case 1:
          collectedOutputValues = collectedOutputValues.concat(
            ...$LangString
              .fromRdfResourceValues(memberInputValues[memberI], {
                ...options,
                ignoreRdfType: false,
                schema: options.schema.members["object"].type,
              })
              .unsafeCoerce(),
          );
          break;
      }
    }
    return Right(collectedOutputValues);
  };

  export const is: $TypeGuardFunction<LangStringOrString> = (
    value: unknown,
  ): value is LangStringOrString => $String.is(value) || $LangString.is(value);

  export const schema = {
    kind: "DiscriminatedUnion",
    members: {
      string: {
        discriminantValues: ["string"],
        type: { datatype: $xsd_string, kind: "String" } as const,
      },
      object: {
        discriminantValues: ["object"],
        type: { kind: "LangString" } as const,
      },
    },
  } as const;

  export type Schema = typeof schema;
}

export type $Object =
  | BaseShape.Discriminated
  | NodeShapeSpecificProperties.Discriminated
  | Ontology.Discriminated
  | PropertyGroup.Discriminated
  | PropertyShapeSpecificProperties.Discriminated
  | ValidationReport.Discriminated
  | ValidationResult.Discriminated
  | NodeShape.Discriminated
  | PropertyShape.Discriminated;

export namespace $Object {
  export function isBaseShape(
    object: $Object,
  ): object is BaseShape.Discriminated {
    return object.$type === "BaseShape";
  }

  export function isNodeShapeSpecificProperties(
    object: $Object,
  ): object is NodeShapeSpecificProperties.Discriminated {
    return object.$type === "NodeShapeSpecificProperties";
  }

  export function isOntology(
    object: $Object,
  ): object is Ontology.Discriminated {
    return object.$type === "Ontology";
  }

  export function isPropertyGroup(
    object: $Object,
  ): object is PropertyGroup.Discriminated {
    return object.$type === "PropertyGroup";
  }

  export function isPropertyShapeSpecificProperties(
    object: $Object,
  ): object is PropertyShapeSpecificProperties.Discriminated {
    return object.$type === "PropertyShapeSpecificProperties";
  }

  export function isValidationReport(
    object: $Object,
  ): object is ValidationReport.Discriminated {
    return object.$type === "ValidationReport";
  }

  export function isValidationResult(
    object: $Object,
  ): object is ValidationResult.Discriminated {
    return object.$type === "ValidationResult";
  }

  export function isShape(object: $Object): object is Shape {
    switch (object.$type) {
      case "NodeShape":
      case "PropertyShape":
        return true;
      default:
        return false;
    }
  }

  export function isNodeShape(
    object: $Object,
  ): object is NodeShape.Discriminated {
    return object.$type === "NodeShape";
  }

  export function isPropertyShape(
    object: $Object,
  ): object is PropertyShape.Discriminated {
    return object.$type === "PropertyShape";
  }

  export function $toString(object: $Object) {
    switch (object.$type) {
      case "BaseShape":
        return BaseShape.$toString(object);
      case "NodeShapeSpecificProperties":
        return NodeShapeSpecificProperties.$toString(object);
      case "Ontology":
        return Ontology.$toString(object);
      case "PropertyGroup":
        return PropertyGroup.$toString(object);
      case "PropertyShapeSpecificProperties":
        return PropertyShapeSpecificProperties.$toString(object);
      case "ValidationReport":
        return ValidationReport.$toString(object);
      case "ValidationResult":
        return ValidationResult.$toString(object);
      case "NodeShape":
        return NodeShape.$toString(object);
      case "PropertyShape":
        return PropertyShape.$toString(object);
      default:
        object satisfies never;
        throw new Error("should never reach this point");
    }
  }
}
