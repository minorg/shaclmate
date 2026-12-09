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

namespace $DefaultValue {
  export function fromJs<ItemSourceT, ItemTargetT>(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT>,
    defaultValue: ItemSourceT,
  ): $FromJsFunction<ItemSourceT | undefined, ItemTargetT> {
    return (value, options) => {
      if (typeof value === "undefined") {
        return itemFromJs(defaultValue, options);
      }
      return itemFromJs(value, options);
    };
  }
}

namespace $DefaultValue {
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(
    itemFromRdfResourceValues: $FromRdfResourceValuesFunction<
      ItemT,
      ItemSchemaT
    >,
  ): $FromRdfResourceValuesFunction<ItemT, $DefaultValue.Schema<ItemSchemaT>> {
    return (values, options) =>
      itemFromRdfResourceValues(
        values.length > 0
          ? values
          : new Resource.Value({
              dataFactory: dataFactory,
              focusResource: options.focusResource,
              propertyPath: options.propertyPath,
              term: options.schema.defaultValue,
            }).toValues(),
        { ...options, schema: options.schema.itemType },
      );
  }
}

namespace $DefaultValue {
  export interface Schema<ItemSchemaT> {
    readonly defaultValue: Literal | NamedNode;
    readonly itemType: ItemSchemaT;
    readonly kind: "DefaultValue";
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

namespace $Int {
  export function fromRdfResourceValues<IntT extends number>(
    values: Resource.Values,
    options: Parameters<
      $FromRdfResourceValuesFunction<IntT, $Numeric.Schema<IntT>>
    >[1],
  ): Either<Error, Resource.Values<IntT>> {
    return $TermLike
      .fromRdfResourceValues(values, options)
      .chain((values) =>
        values.chainMap((value) =>
          options.schema.in
            ? value.toInt(options.schema.in)
            : (value.toInt() as Either<Error, IntT>),
        ),
      );
  }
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

const $xsd_int = dataFactory.namedNode("http://www.w3.org/2001/XMLSchema#int");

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

  /**
   * Whether to include this property in a toString()-type display, defaults to false
   */
  readonly display: boolean;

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

  readonly resolve: Maybe<$Identifier>;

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
      display: $ShaclProperty.fromRdf<
        boolean,
        $DefaultValue.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.display,
        typeFromRdfResourceValues: $DefaultValue.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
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
      resolve: $ShaclProperty.fromRdf<
        Maybe<$Identifier>,
        $Maybe.Schema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.resolve,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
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
      display: $DefaultValue.fromJs($identityFromJsFunction, false)(
        parameters.display,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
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
      resolve: $Maybe
        .fromJs($Identifier.fromJs)(parameters.resolve, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            PropertyShapeSpecificProperties.schema.properties.resolve.type,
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
    readonly display?: boolean;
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
    readonly resolve?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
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
    "display" in value &&
    $Boolean.is(value["display"]) &&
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
    "resolve" in value &&
    $Maybe.is($Identifier.is)(value["resolve"]) &&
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
      display: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#display",
        ),
        type: {
          defaultValue: dataFactory.literal("false", $xsd_boolean),
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "DefaultValue",
        } as const,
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
      resolve: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#resolve",
        ),
        type: {
          itemType: { kind: "Identifier" } as const,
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

  readonly altLabels: readonly LangStringOrString[];

  readonly and: Maybe<readonly $Identifier[]>;

  readonly classes: readonly NamedNode[];

  readonly comments: readonly Literal[];

  readonly datatype: Maybe<NamedNode>;

  readonly deactivated: Maybe<boolean>;

  readonly flags: Maybe<string>;

  readonly hasValues: readonly (NamedNode | Literal)[];

  readonly hiddenLabels: readonly LangStringOrString[];

  /**
   * Whether to ignore this shape in code generation, defaults to false
   */
  readonly ignore: boolean;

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

  /**
   * Whether the code generated from the shape should be mutable e.g., a mutable property, a mutable array, etc.
   */
  readonly mutable: Maybe<boolean>;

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

  readonly prefLabels: readonly LangStringOrString[];

  readonly severity: Maybe<Severity>;

  /**
   * Name to use in generated code. Used on node shapes (which don't permit sh:name) and to override sh:name in property shapes.
   */
  readonly shaclmateName: Maybe<string>;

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
      altLabels: $ShaclProperty.fromRdf<
        readonly LangStringOrString[],
        $Collection.Schema<LangStringOrString.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.altLabels,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          LangStringOrString,
          LangStringOrString.Schema
        >(LangStringOrString.fromRdfResourceValues),
      }),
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
      hiddenLabels: $ShaclProperty.fromRdf<
        readonly LangStringOrString[],
        $Collection.Schema<LangStringOrString.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.hiddenLabels,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          LangStringOrString,
          LangStringOrString.Schema
        >(LangStringOrString.fromRdfResourceValues),
      }),
      ignore: $ShaclProperty.fromRdf<
        boolean,
        $DefaultValue.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.ignore,
        typeFromRdfResourceValues: $DefaultValue.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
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
      mutable: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.mutable,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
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
      prefLabels: $ShaclProperty.fromRdf<
        readonly LangStringOrString[],
        $Collection.Schema<LangStringOrString.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.prefLabels,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          LangStringOrString,
          LangStringOrString.Schema
        >(LangStringOrString.fromRdfResourceValues),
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
      shaclmateName: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.shaclmateName,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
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

  export const $toString: $ToStringFunction<
    Pick<BaseShape, "$identifier" | "shaclmateName">
  > = (_baseShape) =>
    `BaseShape(${JSON.stringify(BaseShape.toStringRecord(_baseShape))})`;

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
      altLabels: $Set
        .fromJsScalar(LangStringOrString.fromJs)(parameters.altLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.altLabels.type,
            value,
          ),
        ),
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
      hiddenLabels: $Set
        .fromJsScalar(LangStringOrString.fromJs)(parameters.hiddenLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.hiddenLabels.type,
            value,
          ),
        ),
      ignore: $DefaultValue.fromJs($identityFromJsFunction, false)(
        parameters.ignore,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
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
      mutable: $Maybe
        .fromJs($identityFromJsFunction)(parameters.mutable, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.mutable.type,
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
      prefLabels: $Set
        .fromJsScalar(LangStringOrString.fromJs)(parameters.prefLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            BaseShape.schema.properties.prefLabels.type,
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
      shaclmateName: $Maybe
        .fromJs($identityFromJsFunction)(parameters.shaclmateName, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            BaseShape.schema.properties.shaclmateName.type,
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
    readonly altLabels?: string | Literal | readonly (string | Literal)[];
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
    readonly hiddenLabels?: string | Literal | readonly (string | Literal)[];
    readonly ignore?: boolean;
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
    readonly mutable?: boolean | Maybe<boolean>;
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
    readonly prefLabels?: string | Literal | readonly (string | Literal)[];
    readonly severity?: Severity["value"] | Severity | Maybe<Severity>;
    readonly shaclmateName?: string | Maybe<string>;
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
    "altLabels" in value &&
    $Array.is(LangStringOrString.is)(value["altLabels"]) &&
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
    "hiddenLabels" in value &&
    $Array.is(LangStringOrString.is)(value["hiddenLabels"]) &&
    "ignore" in value &&
    $Boolean.is(value["ignore"]) &&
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
    "mutable" in value &&
    $Maybe.is($Boolean.is)(value["mutable"]) &&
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
    "prefLabels" in value &&
    $Array.is(LangStringOrString.is)(value["prefLabels"]) &&
    "severity" in value &&
    $Maybe.is($NamedNode.is)(value["severity"]) &&
    "shaclmateName" in value &&
    $Maybe.is($String.is)(value["shaclmateName"]) &&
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
      altLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#altLabel",
        ),
        get type() {
          return {
            get itemType() {
              return LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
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
      hiddenLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#hiddenLabel",
        ),
        get type() {
          return {
            get itemType() {
              return LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      ignore: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#ignore",
        ),
        type: {
          defaultValue: dataFactory.literal("false", $xsd_boolean),
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "DefaultValue",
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
      mutable: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#mutable",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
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
      prefLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#prefLabel",
        ),
        get type() {
          return {
            get itemType() {
              return LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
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
      shaclmateName: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#name"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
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
    Pick<BaseShape, "$identifier" | "shaclmateName">
  > = (_baseShape) =>
    $compactRecord({
      $identifier: _baseShape.$identifier().toString(),
      shaclmateName: _baseShape.shaclmateName
        .map((item) => item.toString())
        .extract(),
    });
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

  /**
   * The type discriminant value to use when a type in a discriminated union needs to be wrapped in a discriminant envelope.
   *
   * Example:
   *
   *     sh:xone ([
   *             shaclmate:discriminantValue "date" ;
   *             sh:datatype xsd:date
   *         ]
   *         [
   *             shaclmate:discriminantValue "dateTime" ;
   *             sh:datatype xsd:dateTime
   *         ]
   *     )
   *
   * Because xsd:date and xsd:dateTime are both Date in JavaScript, the generated discriminated union needs to be wrapped in an envelope like:
   *
   * { $type: 'type1'; value: Date } | { $type: 'type2'; value: Date }
   *
   * in order to discriminate values at runtime. With shaclmate:discriminantValue from the example above, the generated type would be:
   *
   * { $type: 'date'; value: Date } | { $type: 'dateTime'; value: Date }
   */
  readonly discriminantValue: Maybe<string>;

  readonly extern: Maybe<boolean>;

  readonly fromRdfType: Maybe<NamedNode>;

  readonly ignoredProperties: Maybe<readonly NamedNode[]>;

  readonly properties: readonly $Identifier[];

  readonly rdfType: Maybe<NamedNode>;

  readonly subClassOf: readonly NamedNode[];

  readonly toRdfTypes: readonly NamedNode[];

  readonly tsImports: readonly string[];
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
      discriminantValue: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.discriminantValue,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      extern: $ShaclProperty.fromRdf<
        Maybe<boolean>,
        $Maybe.Schema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: NodeShapeSpecificProperties.schema.properties.extern,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      fromRdfType: $ShaclProperty.fromRdf<
        Maybe<NamedNode>,
        $Maybe.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.fromRdfType,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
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
      rdfType: $ShaclProperty.fromRdf<
        Maybe<NamedNode>,
        $Maybe.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: NodeShapeSpecificProperties.schema.properties.rdfType,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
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
      toRdfTypes: $ShaclProperty.fromRdf<
        readonly NamedNode[],
        $Collection.Schema<$NamedNode.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.toRdfTypes,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          NamedNode,
          $NamedNode.Schema<string>
        >($NamedNode.fromRdfResourceValues<string>),
      }),
      tsImports: $ShaclProperty.fromRdf<
        readonly string[],
        $Collection.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: NodeShapeSpecificProperties.schema.properties.tsImports,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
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
      discriminantValue: $Maybe
        .fromJs($identityFromJsFunction)(parameters.discriminantValue, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.discriminantValue
              .type,
            value,
          ),
        ),
      extern: $Maybe
        .fromJs($identityFromJsFunction)(parameters.extern, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.extern.type,
            value,
          ),
        ),
      fromRdfType: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.fromRdfType, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.fromRdfType.type,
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
      rdfType: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.rdfType, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.rdfType.type,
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
      toRdfTypes: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.toRdfTypes, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.toRdfTypes.type,
            value,
          ),
        ),
      tsImports: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.tsImports, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            NodeShapeSpecificProperties.schema.properties.tsImports.type,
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
    readonly discriminantValue?: string | Maybe<string>;
    readonly extern?: boolean | Maybe<boolean>;
    readonly fromRdfType?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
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
    readonly rdfType?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly subClassOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly toRdfTypes?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly tsImports?: string | readonly string[];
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
    "discriminantValue" in value &&
    $Maybe.is($String.is)(value["discriminantValue"]) &&
    "extern" in value &&
    $Maybe.is($Boolean.is)(value["extern"]) &&
    "fromRdfType" in value &&
    $Maybe.is($NamedNode.is)(value["fromRdfType"]) &&
    "ignoredProperties" in value &&
    $Maybe.is($Array.is($NamedNode.is))(value["ignoredProperties"]) &&
    "properties" in value &&
    $Array.is($Identifier.is)(value["properties"]) &&
    "rdfType" in value &&
    $Maybe.is($NamedNode.is)(value["rdfType"]) &&
    "subClassOf" in value &&
    $Array.is($NamedNode.is)(value["subClassOf"]) &&
    "toRdfTypes" in value &&
    $Array.is($NamedNode.is)(value["toRdfTypes"]) &&
    "tsImports" in value &&
    $Array.is($String.is)(value["tsImports"]);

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
      discriminantValue: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#discriminantValue",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      extern: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#extern",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      fromRdfType: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#fromRdfType",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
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
      rdfType: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#rdfType",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      subClassOf: {
        kind: "Shacl",
        path: $rdfs_subClassOf,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      toRdfTypes: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#toRdfType",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      tsImports: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#tsImport",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Set",
        } as const,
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

/**
 * Service with operations
 */
export type Service = {
  readonly $identifier: () => Service.Identifier;

  readonly comments: readonly Literal[];

  readonly labels: readonly Literal[];

  /**
   * Identifier-safe name of the service
   */
  readonly name: Maybe<string>;

  /**
   * Set of operations associated with the service
   */
  readonly operations: readonly Operation[];
};

export namespace Service {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    Service.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: Service.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      $rdfType: !options.ignoreRdfType
        ? $ensureRdfResourceType(
            resource,
            [Service.schema.properties.$rdfType.fromRdfType],
            { graph: options.graph },
          )
        : Right(true as const),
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
      name: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Service.schema.properties.name,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      operations: $ShaclProperty.fromRdf<
        readonly Operation[],
        $Collection.Schema<Operation.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Service.schema.properties.operations,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          Operation,
          Operation.Schema
        >(Operation.fromRdfResourceValues),
      }),
    }).chain((properties) => Service.create(properties));

  export const $toString: $ToStringFunction<
    Pick<Service, "$identifier" | "name">
  > = (_service) =>
    `Service(${JSON.stringify(Service.toStringRecord(_service))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Service.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, Service.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("Service" as const),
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
      name: $Maybe
        .fromJs($identityFromJsFunction)(parameters.name, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            Service.schema.properties.name.type,
            value,
          ),
        ),
      operations: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.operations, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            Service.schema.properties.operations.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: Service.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => Service.Identifier)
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
    readonly name?: string | Maybe<string>;
    readonly operations?: Operation | readonly Operation[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Service.CreateParameters<$DefaultNamespaceT>,
  ) => Service.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = Service & { readonly $type: "Service" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      Service.is(value) && "$type" in value && value["$type"] === "Service";
  }

  export const fromRdfResource: $FromRdfResourceFunction<Service.Discriminated> =
    $wrap_FromRdfResourceFunction(Service._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Service.Discriminated,
    Service.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => Service.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<Service> = (
    value: unknown,
  ): value is Service =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "comments" in value &&
    $Array.is($Literal.is)(value["comments"]) &&
    "labels" in value &&
    $Array.is($Literal.is)(value["labels"]) &&
    "name" in value &&
    $Maybe.is($String.is)(value["name"]) &&
    "operations" in value &&
    $Array.is(Operation.is)(value["operations"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      $rdfType: {
        fromRdfType: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#Service",
        ),
        kind: "RdfType",
        toRdfTypes: [
          dataFactory.namedNode("http://purl.org/shaclmate/ontology#Service"),
        ],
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
      name: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#name"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      operations: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#operation",
        ),
        get type() {
          return {
            get itemType() {
              return Operation.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<Service, "$identifier" | "name">
  > = (_service) =>
    $compactRecord({
      $identifier: _service.$identifier().toString(),
      name: _service.name.map((item) => item.toString()).extract(),
    });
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

export type OperationOutputSpecificProperties = {
  readonly $identifier: () => OperationOutputSpecificProperties.Identifier;

  /**
   * HTTP binding for the operation output.
   */
  readonly httpBinding: Maybe<OperationOutputHttpBinding>;
};

export namespace OperationOutputSpecificProperties {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationOutputSpecificProperties.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema:
            OperationOutputSpecificProperties.schema.properties.$identifier
              .type,
        })
        .chain((values) => values.head()),
      httpBinding: $ShaclProperty.fromRdf<
        Maybe<OperationOutputHttpBinding>,
        $Maybe.Schema<OperationOutputHttpBinding.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          OperationOutputSpecificProperties.schema.properties.httpBinding,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationOutputHttpBinding,
          OperationOutputHttpBinding.Schema
        >(OperationOutputHttpBinding.fromRdfResourceValues),
      }),
    }).chain((properties) =>
      OperationOutputSpecificProperties.create(properties),
    );

  export const $toString: $ToStringFunction<
    Pick<OperationOutputSpecificProperties, "$identifier">
  > = (_operationOutputSpecificProperties) =>
    `OperationOutputSpecificProperties(${JSON.stringify(
      OperationOutputSpecificProperties.toStringRecord(
        _operationOutputSpecificProperties,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationOutputSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationOutputSpecificProperties.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationOutputSpecificProperties" as const),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationOutputSpecificProperties.schema.properties.httpBinding
              .type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: OperationOutputSpecificProperties.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationOutputSpecificProperties.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly httpBinding?:
      | OperationOutputHttpBinding
      | Maybe<OperationOutputHttpBinding>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationOutputSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => OperationOutputSpecificProperties.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationOutputSpecificProperties & {
    readonly $type: "OperationOutputSpecificProperties";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationOutputSpecificProperties.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationOutputSpecificProperties";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationOutputSpecificProperties.Discriminated> =
    $wrap_FromRdfResourceFunction(
      OperationOutputSpecificProperties._fromRdfResource,
    );

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationOutputSpecificProperties.Discriminated,
    OperationOutputSpecificProperties.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationOutputSpecificProperties.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationOutputSpecificProperties> = (
    value: unknown,
  ): value is OperationOutputSpecificProperties =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "httpBinding" in value &&
    $Maybe.is(OperationOutputHttpBinding.is)(value["httpBinding"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return OperationOutputHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationOutputSpecificProperties, "$identifier">
  > = (_operationOutputSpecificProperties) =>
    $compactRecord({
      $identifier: _operationOutputSpecificProperties.$identifier().toString(),
    });
}

export type OperationOutputHttpBindingContentType =
  OperationOutputHttpBindingContentType.Schema["in"][number];

export namespace OperationOutputHttpBindingContentType {
  export const schema = {
    datatype: $xsd_string,
    in: ["application/json"] as const,
    kind: "String",
  } as const;

  export type Schema = typeof schema;
}

/**
 * HTTP binding for an operation output.
 */
export type OperationOutputHttpBinding = {
  readonly $identifier: () => OperationOutputHttpBinding.Identifier;

  /**
   * HTTP result response body content type. If not specified, it's inferred from the request method and content type.
   */
  readonly contentType: Maybe<OperationOutputHttpBindingContentType>;
};

export namespace OperationOutputHttpBinding {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationOutputHttpBinding.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: OperationOutputHttpBinding.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      contentType: $ShaclProperty.fromRdf<
        Maybe<OperationOutputHttpBindingContentType>,
        $Maybe.Schema<$String.Schema<OperationOutputHttpBindingContentType>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          OperationOutputHttpBinding.schema.properties.contentType,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationOutputHttpBindingContentType,
          $String.Schema<OperationOutputHttpBindingContentType>
        >($String.fromRdfResourceValues<OperationOutputHttpBindingContentType>),
      }),
    }).chain((properties) => OperationOutputHttpBinding.create(properties));

  export const $toString: $ToStringFunction<
    Pick<OperationOutputHttpBinding, "$identifier">
  > = (_operationOutputHttpBinding) =>
    `OperationOutputHttpBinding(${JSON.stringify(
      OperationOutputHttpBinding.toStringRecord(_operationOutputHttpBinding),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationOutputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationOutputHttpBinding.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationOutputHttpBinding" as const),
      contentType: $Maybe
        .fromJs($identityFromJsFunction)(parameters.contentType, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationOutputHttpBinding.schema.properties.contentType.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: OperationOutputHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationOutputHttpBinding.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly contentType?:
      | OperationOutputHttpBindingContentType
      | Maybe<OperationOutputHttpBindingContentType>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationOutputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => OperationOutputHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationOutputHttpBinding & {
    readonly $type: "OperationOutputHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationOutputHttpBinding.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationOutputHttpBinding";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationOutputHttpBinding.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationOutputHttpBinding._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationOutputHttpBinding.Discriminated,
    OperationOutputHttpBinding.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationOutputHttpBinding.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationOutputHttpBinding> = (
    value: unknown,
  ): value is OperationOutputHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "contentType" in value &&
    $Maybe.is(
      ((value): value is OperationOutputHttpBindingContentType =>
        typeof value === "string" &&
        (
          OperationOutputHttpBindingContentType.schema[
            "in"
          ] as readonly string[]
        ).includes(
          value,
        )) satisfies $TypeGuardFunction<OperationOutputHttpBindingContentType>,
    )(value["contentType"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      contentType: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/contentType"),
        get type() {
          return {
            get itemType() {
              return OperationOutputHttpBindingContentType.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationOutputHttpBinding, "$identifier">
  > = (_operationOutputHttpBinding) =>
    $compactRecord({
      $identifier: _operationOutputHttpBinding.$identifier().toString(),
    });
}

/**
 * Result associated with an operation.
 */
export type OperationOutput = PropertyShape & OperationOutputSpecificProperties;

export namespace OperationOutput {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationOutput.Discriminated
  > = (resource, options) =>
    PropertyShape.fromRdfResource(resource, options).chain((member0) =>
      OperationOutputSpecificProperties.fromRdfResource(resource, options).map(
        (member1) => ({
          ...member0,
          ...member1,
          $type: "OperationOutput" as const,
        }),
      ),
    );

  export const $toString: $ToStringFunction<OperationOutput> = (value) =>
    JSON.stringify([
      PropertyShape.$toString(value),
      OperationOutputSpecificProperties.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: OperationOutput.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationOutput.Discriminated> = (parameters) =>
    PropertyShape.create(parameters)
      .chain((member0) =>
        OperationOutputSpecificProperties.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          $type: "OperationOutput" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: OperationOutput.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = PropertyShape.CreateParameters<$DefaultNamespaceT> &
    OperationOutputSpecificProperties.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: OperationOutput.CreateParameters<$DefaultNamespaceT>,
  ) => OperationOutput.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationOutput & {
    readonly $type: "OperationOutput";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationOutput.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationOutput";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationOutput.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationOutput._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationOutput.Discriminated,
    OperationOutput.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationOutput.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationOutput> = (
    value: unknown,
  ): value is OperationOutput.Discriminated =>
    PropertyShape.is(value) && OperationOutputSpecificProperties.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      PropertyShape.schema,
      OperationOutputSpecificProperties.schema,
    ] as const,
  } as const;

  export type Schema = typeof schema;
}

export type OperationInputSpecificProperties = {
  readonly $identifier: () => OperationInputSpecificProperties.Identifier;

  /**
   * HTTP binding for the operation input.
   */
  readonly httpBinding: Maybe<OperationInputHttpBinding>;
};

export namespace OperationInputSpecificProperties {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationInputSpecificProperties.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema:
            OperationInputSpecificProperties.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      httpBinding: $ShaclProperty.fromRdf<
        Maybe<OperationInputHttpBinding>,
        $Maybe.Schema<OperationInputHttpBinding.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          OperationInputSpecificProperties.schema.properties.httpBinding,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationInputHttpBinding,
          OperationInputHttpBinding.Schema
        >(OperationInputHttpBinding.fromRdfResourceValues),
      }),
    }).chain((properties) =>
      OperationInputSpecificProperties.create(properties),
    );

  export const $toString: $ToStringFunction<
    Pick<OperationInputSpecificProperties, "$identifier">
  > = (_operationInputSpecificProperties) =>
    `OperationInputSpecificProperties(${JSON.stringify(
      OperationInputSpecificProperties.toStringRecord(
        _operationInputSpecificProperties,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationInputSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationInputSpecificProperties.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationInputSpecificProperties" as const),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationInputSpecificProperties.schema.properties.httpBinding.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: OperationInputSpecificProperties.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationInputSpecificProperties.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly httpBinding?:
      | OperationInputHttpBinding
      | Maybe<OperationInputHttpBinding>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationInputSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => OperationInputSpecificProperties.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationInputSpecificProperties & {
    readonly $type: "OperationInputSpecificProperties";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationInputSpecificProperties.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationInputSpecificProperties";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationInputSpecificProperties.Discriminated> =
    $wrap_FromRdfResourceFunction(
      OperationInputSpecificProperties._fromRdfResource,
    );

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationInputSpecificProperties.Discriminated,
    OperationInputSpecificProperties.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationInputSpecificProperties.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationInputSpecificProperties> = (
    value: unknown,
  ): value is OperationInputSpecificProperties =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "httpBinding" in value &&
    $Maybe.is(OperationInputHttpBinding.is)(value["httpBinding"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return OperationInputHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationInputSpecificProperties, "$identifier">
  > = (_operationInputSpecificProperties) =>
    $compactRecord({
      $identifier: _operationInputSpecificProperties.$identifier().toString(),
    });
}

export type OperationInputHttpBindingContentType =
  OperationInputHttpBindingContentType.Schema["in"][number];

export namespace OperationInputHttpBindingContentType {
  export const schema = {
    datatype: $xsd_string,
    in: ["application/json"] as const,
    kind: "String",
  } as const;

  export type Schema = typeof schema;
}

/**
 * HTTP binding for an operation input.
 */
export type OperationInputHttpBinding = {
  readonly $identifier: () => OperationInputHttpBinding.Identifier;

  /**
   * HTTP request body content type. This should be specified if the operation has parameters that are not bound to its request URI template. If it's not specified it defaults to JSON.
   */
  readonly contentType: Maybe<OperationInputHttpBindingContentType>;
};

export namespace OperationInputHttpBinding {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationInputHttpBinding.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: OperationInputHttpBinding.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      contentType: $ShaclProperty.fromRdf<
        Maybe<OperationInputHttpBindingContentType>,
        $Maybe.Schema<$String.Schema<OperationInputHttpBindingContentType>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: OperationInputHttpBinding.schema.properties.contentType,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationInputHttpBindingContentType,
          $String.Schema<OperationInputHttpBindingContentType>
        >($String.fromRdfResourceValues<OperationInputHttpBindingContentType>),
      }),
    }).chain((properties) => OperationInputHttpBinding.create(properties));

  export const $toString: $ToStringFunction<
    Pick<OperationInputHttpBinding, "$identifier">
  > = (_operationInputHttpBinding) =>
    `OperationInputHttpBinding(${JSON.stringify(
      OperationInputHttpBinding.toStringRecord(_operationInputHttpBinding),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationInputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationInputHttpBinding.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationInputHttpBinding" as const),
      contentType: $Maybe
        .fromJs($identityFromJsFunction)(parameters.contentType, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationInputHttpBinding.schema.properties.contentType.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: OperationInputHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationInputHttpBinding.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly contentType?:
      | OperationInputHttpBindingContentType
      | Maybe<OperationInputHttpBindingContentType>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationInputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => OperationInputHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationInputHttpBinding & {
    readonly $type: "OperationInputHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationInputHttpBinding.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationInputHttpBinding";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationInputHttpBinding.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationInputHttpBinding._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationInputHttpBinding.Discriminated,
    OperationInputHttpBinding.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationInputHttpBinding.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationInputHttpBinding> = (
    value: unknown,
  ): value is OperationInputHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "contentType" in value &&
    $Maybe.is(
      ((value): value is OperationInputHttpBindingContentType =>
        typeof value === "string" &&
        (
          OperationInputHttpBindingContentType.schema["in"] as readonly string[]
        ).includes(
          value,
        )) satisfies $TypeGuardFunction<OperationInputHttpBindingContentType>,
    )(value["contentType"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      contentType: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/encodingType"),
        get type() {
          return {
            get itemType() {
              return OperationInputHttpBindingContentType.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationInputHttpBinding, "$identifier">
  > = (_operationInputHttpBinding) =>
    $compactRecord({
      $identifier: _operationInputHttpBinding.$identifier().toString(),
    });
}

/**
 * Parameter associated with an operation.
 */
export type OperationInput = NodeShape & OperationInputSpecificProperties;

export namespace OperationInput {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationInput.Discriminated
  > = (resource, options) =>
    NodeShape.fromRdfResource(resource, options).chain((member0) =>
      OperationInputSpecificProperties.fromRdfResource(resource, options).map(
        (member1) => ({
          ...member0,
          ...member1,
          $type: "OperationInput" as const,
        }),
      ),
    );

  export const $toString: $ToStringFunction<OperationInput> = (value) =>
    JSON.stringify([
      NodeShape.$toString(value),
      OperationInputSpecificProperties.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationInput.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationInput.Discriminated> = (parameters) =>
    NodeShape.create(parameters)
      .chain((member0) =>
        OperationInputSpecificProperties.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          $type: "OperationInput" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: OperationInput.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = NodeShape.CreateParameters<$DefaultNamespaceT> &
    OperationInputSpecificProperties.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationInput.CreateParameters<$DefaultNamespaceT>,
  ) => OperationInput.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationInput & {
    readonly $type: "OperationInput";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationInput.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationInput";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationInput.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationInput._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationInput.Discriminated,
    OperationInput.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => OperationInput.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationInput> = (
    value: unknown,
  ): value is OperationInput.Discriminated =>
    NodeShape.is(value) && OperationInputSpecificProperties.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      NodeShape.schema,
      OperationInputSpecificProperties.schema,
    ] as const,
  } as const;

  export type Schema = typeof schema;
}

/**
 * HTTP binding for an operation.
 */
export type OperationHttpBinding = {
  readonly $identifier: () => OperationHttpBinding.Identifier;

  /**
   * HTTP request body method. If this is not specified, it's inferred from the existence of path, query, and/or body parameters.
   */
  readonly method: Maybe<HttpMethod>;

  /**
   * HTTP result response status code. If not specified, it defaults to 200 if there is a result, 204 if not.
   */
  readonly statusCode: Maybe<HttpSuccessStatusCode>;

  /**
   * RFC 6570 URI template for the HTTP request. Variables in the template must correspond to properties of the parameter. Any other properties of the parameter are serialized into the HTTP requets body following the given/inferred content type.
   */
  readonly urlTemplate: string;
};

export namespace OperationHttpBinding {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationHttpBinding.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: OperationHttpBinding.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      method: $ShaclProperty.fromRdf<
        Maybe<HttpMethod>,
        $Maybe.Schema<$String.Schema<HttpMethod>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: OperationHttpBinding.schema.properties.method,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          HttpMethod,
          $String.Schema<HttpMethod>
        >($String.fromRdfResourceValues<HttpMethod>),
      }),
      statusCode: $ShaclProperty.fromRdf<
        Maybe<HttpSuccessStatusCode>,
        $Maybe.Schema<$Numeric.Schema<HttpSuccessStatusCode>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: OperationHttpBinding.schema.properties.statusCode,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          HttpSuccessStatusCode,
          $Numeric.Schema<HttpSuccessStatusCode>
        >($Int.fromRdfResourceValues<HttpSuccessStatusCode>),
      }),
      urlTemplate: $ShaclProperty.fromRdf<string, $String.Schema<string>>({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: OperationHttpBinding.schema.properties.urlTemplate,
        typeFromRdfResourceValues: $String.fromRdfResourceValues<string>,
      }),
    }).chain((properties) => OperationHttpBinding.create(properties));

  export const $toString: $ToStringFunction<
    Pick<OperationHttpBinding, "$identifier">
  > = (_operationHttpBinding) =>
    `OperationHttpBinding(${JSON.stringify(OperationHttpBinding.toStringRecord(_operationHttpBinding))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: OperationHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationHttpBinding.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationHttpBinding" as const),
      method: $Maybe
        .fromJs($identityFromJsFunction)(parameters.method, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationHttpBinding.schema.properties.method.type,
            value,
          ),
        ),
      statusCode: $Maybe
        .fromJs($identityFromJsFunction)(parameters.statusCode, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationHttpBinding.schema.properties.statusCode.type,
            value,
          ),
        ),
      urlTemplate: Either.of(parameters.urlTemplate),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: OperationHttpBinding.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationHttpBinding.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly method?: HttpMethod | Maybe<HttpMethod>;
    readonly statusCode?: HttpSuccessStatusCode | Maybe<HttpSuccessStatusCode>;
    readonly urlTemplate: string;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: OperationHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => OperationHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationHttpBinding & {
    readonly $type: "OperationHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationHttpBinding.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationHttpBinding";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationHttpBinding.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationHttpBinding._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationHttpBinding.Discriminated,
    OperationHttpBinding.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationHttpBinding.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationHttpBinding> = (
    value: unknown,
  ): value is OperationHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "method" in value &&
    $Maybe.is(
      ((value): value is HttpMethod =>
        typeof value === "string" &&
        (HttpMethod.schema["in"] as readonly string[]).includes(
          value,
        )) satisfies $TypeGuardFunction<HttpMethod>,
    )(value["method"]) &&
    "statusCode" in value &&
    $Maybe.is(
      ((value): value is HttpSuccessStatusCode =>
        typeof value === "number" &&
        (HttpSuccessStatusCode.schema["in"] as readonly number[]).includes(
          value,
        )) satisfies $TypeGuardFunction<HttpSuccessStatusCode>,
    )(value["statusCode"]) &&
    "urlTemplate" in value &&
    $String.is(value["urlTemplate"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      method: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/httpMethod"),
        get type() {
          return {
            get itemType() {
              return HttpMethod.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      statusCode: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpStatusCode",
        ),
        get type() {
          return {
            get itemType() {
              return HttpSuccessStatusCode.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      urlTemplate: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/urlTemplate"),
        type: { datatype: $xsd_string, kind: "String" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationHttpBinding, "$identifier">
  > = (_operationHttpBinding) =>
    $compactRecord({
      $identifier: _operationHttpBinding.$identifier().toString(),
    });
}

export type OperationErrorSpecificProperties = {
  readonly $identifier: () => OperationErrorSpecificProperties.Identifier;

  /**
   * HTTP binding for the operation error.
   */
  readonly httpBinding: Maybe<OperationErrorHttpBinding>;
};

export namespace OperationErrorSpecificProperties {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationErrorSpecificProperties.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema:
            OperationErrorSpecificProperties.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      httpBinding: $ShaclProperty.fromRdf<
        Maybe<OperationErrorHttpBinding>,
        $Maybe.Schema<OperationErrorHttpBinding.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          OperationErrorSpecificProperties.schema.properties.httpBinding,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationErrorHttpBinding,
          OperationErrorHttpBinding.Schema
        >(OperationErrorHttpBinding.fromRdfResourceValues),
      }),
    }).chain((properties) =>
      OperationErrorSpecificProperties.create(properties),
    );

  export const $toString: $ToStringFunction<
    Pick<OperationErrorSpecificProperties, "$identifier">
  > = (_operationErrorSpecificProperties) =>
    `OperationErrorSpecificProperties(${JSON.stringify(
      OperationErrorSpecificProperties.toStringRecord(
        _operationErrorSpecificProperties,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationErrorSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationErrorSpecificProperties.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationErrorSpecificProperties" as const),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            OperationErrorSpecificProperties.schema.properties.httpBinding.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: OperationErrorSpecificProperties.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationErrorSpecificProperties.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly httpBinding?:
      | OperationErrorHttpBinding
      | Maybe<OperationErrorHttpBinding>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationErrorSpecificProperties.CreateParameters<$DefaultNamespaceT>,
  ) => OperationErrorSpecificProperties.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationErrorSpecificProperties & {
    readonly $type: "OperationErrorSpecificProperties";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationErrorSpecificProperties.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationErrorSpecificProperties";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationErrorSpecificProperties.Discriminated> =
    $wrap_FromRdfResourceFunction(
      OperationErrorSpecificProperties._fromRdfResource,
    );

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationErrorSpecificProperties.Discriminated,
    OperationErrorSpecificProperties.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationErrorSpecificProperties.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationErrorSpecificProperties> = (
    value: unknown,
  ): value is OperationErrorSpecificProperties =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "httpBinding" in value &&
    $Maybe.is(OperationErrorHttpBinding.is)(value["httpBinding"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return OperationErrorHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationErrorSpecificProperties, "$identifier">
  > = (_operationErrorSpecificProperties) =>
    $compactRecord({
      $identifier: _operationErrorSpecificProperties.$identifier().toString(),
    });
}

/**
 * HTTP binding for an operation error.
 */
export type OperationErrorHttpBinding = {
  readonly $identifier: () => OperationErrorHttpBinding.Identifier;

  /**
   * HTTP client/server error code for the bound error.
   */
  readonly statusCode: HttpErrorStatusCode;
};

export namespace OperationErrorHttpBinding {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationErrorHttpBinding.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: OperationErrorHttpBinding.schema.properties.$identifier.type,
        })
        .chain((values) => values.head()),
      statusCode: $ShaclProperty.fromRdf<
        HttpErrorStatusCode,
        $Numeric.Schema<HttpErrorStatusCode>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: OperationErrorHttpBinding.schema.properties.statusCode,
        typeFromRdfResourceValues:
          $Int.fromRdfResourceValues<HttpErrorStatusCode>,
      }),
    }).chain((properties) => OperationErrorHttpBinding.create(properties));

  export const $toString: $ToStringFunction<
    Pick<OperationErrorHttpBinding, "$identifier">
  > = (_operationErrorHttpBinding) =>
    `OperationErrorHttpBinding(${JSON.stringify(
      OperationErrorHttpBinding.toStringRecord(_operationErrorHttpBinding),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: OperationErrorHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationErrorHttpBinding.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("OperationErrorHttpBinding" as const),
      statusCode: Either.of(parameters.statusCode),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: OperationErrorHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => OperationErrorHttpBinding.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly statusCode: HttpErrorStatusCode;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: OperationErrorHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => OperationErrorHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationErrorHttpBinding & {
    readonly $type: "OperationErrorHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationErrorHttpBinding.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationErrorHttpBinding";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationErrorHttpBinding.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationErrorHttpBinding._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationErrorHttpBinding.Discriminated,
    OperationErrorHttpBinding.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) =>
          OperationErrorHttpBinding.fromRdfResource(resource, options),
        ),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationErrorHttpBinding> = (
    value: unknown,
  ): value is OperationErrorHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "statusCode" in value &&
    ((value): value is HttpErrorStatusCode =>
      typeof value === "number" &&
      (HttpErrorStatusCode.schema["in"] as readonly number[]).includes(value))(
      value["statusCode"],
    );

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      statusCode: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpStatusCode",
        ),
        get type() {
          return HttpErrorStatusCode.schema;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<OperationErrorHttpBinding, "$identifier">
  > = (_operationErrorHttpBinding) =>
    $compactRecord({
      $identifier: _operationErrorHttpBinding.$identifier().toString(),
    });
}

/**
 * Error type associated with an operation. Must be a struct type (i.e., have at least one sh:property).
 */
export type OperationError = NodeShape & OperationErrorSpecificProperties;

export namespace OperationError {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    OperationError.Discriminated
  > = (resource, options) =>
    NodeShape.fromRdfResource(resource, options).chain((member0) =>
      OperationErrorSpecificProperties.fromRdfResource(resource, options).map(
        (member1) => ({
          ...member0,
          ...member1,
          $type: "OperationError" as const,
        }),
      ),
    );

  export const $toString: $ToStringFunction<OperationError> = (value) =>
    JSON.stringify([
      NodeShape.$toString(value),
      OperationErrorSpecificProperties.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationError.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, OperationError.Discriminated> = (parameters) =>
    NodeShape.create(parameters)
      .chain((member0) =>
        OperationErrorSpecificProperties.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          $type: "OperationError" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: OperationError.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = NodeShape.CreateParameters<$DefaultNamespaceT> &
    OperationErrorSpecificProperties.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: OperationError.CreateParameters<$DefaultNamespaceT>,
  ) => OperationError.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = OperationError & {
    readonly $type: "OperationError";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      OperationError.is(value) &&
      "$type" in value &&
      value["$type"] === "OperationError";
  }

  export const fromRdfResource: $FromRdfResourceFunction<OperationError.Discriminated> =
    $wrap_FromRdfResourceFunction(OperationError._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    OperationError.Discriminated,
    OperationError.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => OperationError.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<OperationError> = (
    value: unknown,
  ): value is OperationError.Discriminated =>
    NodeShape.is(value) && OperationErrorSpecificProperties.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      NodeShape.schema,
      OperationErrorSpecificProperties.schema,
    ] as const,
  } as const;

  export type Schema = typeof schema;
}

/**
 * Service operation.
 */
export type Operation = {
  readonly $identifier: () => Operation.Identifier;

  readonly comments: readonly Literal[];

  /**
   * Error types associated with the operation.
   */
  readonly errors: readonly OperationError[];

  /**
   * HTTP binding for the operation.
   */
  readonly httpBinding: Maybe<OperationHttpBinding>;

  /**
   * Optional operation input type.
   */
  readonly input: Maybe<OperationInput>;

  readonly labels: readonly Literal[];

  /**
   * Identifier-safe name of the operation, incorporated into generated code.
   */
  readonly name: Maybe<string>;

  /**
   * Optional operation output type.
   */
  readonly output: Maybe<OperationOutput>;
};

export namespace Operation {
  export const _fromRdfResource: $_FromRdfResourceFunction<
    Operation.Discriminated
  > = (resource, options) =>
    $sequenceRecord({
      $identifier: $Identifier
        .fromRdfResourceValues($rdfResourceIdentifierValues(resource), {
          ...options,
          focusResource: resource,
          propertyPath: $rdf_subject,
          schema: Operation.schema.properties.$identifier.type,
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
      errors: $ShaclProperty.fromRdf<
        readonly OperationError[],
        $Collection.Schema<OperationError.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Operation.schema.properties.errors,
        typeFromRdfResourceValues: $Set.fromRdfResourceValues<
          OperationError,
          OperationError.Schema
        >(OperationError.fromRdfResourceValues),
      }),
      httpBinding: $ShaclProperty.fromRdf<
        Maybe<OperationHttpBinding>,
        $Maybe.Schema<OperationHttpBinding.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Operation.schema.properties.httpBinding,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationHttpBinding,
          OperationHttpBinding.Schema
        >(OperationHttpBinding.fromRdfResourceValues),
      }),
      input: $ShaclProperty.fromRdf<
        Maybe<OperationInput>,
        $Maybe.Schema<OperationInput.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Operation.schema.properties.input,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationInput,
          OperationInput.Schema
        >(OperationInput.fromRdfResourceValues),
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
      name: $ShaclProperty.fromRdf<
        Maybe<string>,
        $Maybe.Schema<$String.Schema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Operation.schema.properties.name,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          string,
          $String.Schema<string>
        >($String.fromRdfResourceValues<string>),
      }),
      output: $ShaclProperty.fromRdf<
        Maybe<OperationOutput>,
        $Maybe.Schema<OperationOutput.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: Operation.schema.properties.output,
        typeFromRdfResourceValues: $Maybe.fromRdfResourceValues<
          OperationOutput,
          OperationOutput.Schema
        >(OperationOutput.fromRdfResourceValues),
      }),
    }).chain((properties) => Operation.create(properties));

  export const $toString: $ToStringFunction<
    Pick<Operation, "$identifier" | "name">
  > = (_operation) =>
    `Operation(${JSON.stringify(Operation.toStringRecord(_operation))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Operation.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, Operation.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("Operation" as const),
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
      errors: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.errors, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            Operation.schema.properties.errors.type,
            value,
          ),
        ),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            Operation.schema.properties.httpBinding.type,
            value,
          ),
        ),
      input: $Maybe
        .fromJs($identityFromJsFunction)(parameters.input, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            Operation.schema.properties.input.type,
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
      name: $Maybe
        .fromJs($identityFromJsFunction)(parameters.name, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            Operation.schema.properties.name.type,
            value,
          ),
        ),
      output: $Maybe
        .fromJs($identityFromJsFunction)(parameters.output, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            Operation.schema.properties.output.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: Operation.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => Operation.Identifier)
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
    readonly errors?: OperationError | readonly OperationError[];
    readonly httpBinding?: OperationHttpBinding | Maybe<OperationHttpBinding>;
    readonly input?: OperationInput | Maybe<OperationInput>;
    readonly labels?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly name?: string | Maybe<string>;
    readonly output?: OperationOutput | Maybe<OperationOutput>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Operation.CreateParameters<$DefaultNamespaceT>,
  ) => Operation.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = Operation & { readonly $type: "Operation" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      Operation.is(value) && "$type" in value && value["$type"] === "Operation";
  }

  export const fromRdfResource: $FromRdfResourceFunction<Operation.Discriminated> =
    $wrap_FromRdfResourceFunction(Operation._fromRdfResource);

  export const fromRdfResourceValues: $FromRdfResourceValuesFunction<
    Operation.Discriminated,
    Operation.Schema
  > = (values, options) =>
    values.chainMap((value) =>
      value
        .toResource()
        .chain((resource) => Operation.fromRdfResource(resource, options)),
    );

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<Operation> = (
    value: unknown,
  ): value is Operation =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "comments" in value &&
    $Array.is($Literal.is)(value["comments"]) &&
    "errors" in value &&
    $Array.is(OperationError.is)(value["errors"]) &&
    "httpBinding" in value &&
    $Maybe.is(OperationHttpBinding.is)(value["httpBinding"]) &&
    "input" in value &&
    $Maybe.is(OperationInput.is)(value["input"]) &&
    "labels" in value &&
    $Array.is($Literal.is)(value["labels"]) &&
    "name" in value &&
    $Maybe.is($String.is)(value["name"]) &&
    "output" in value &&
    $Maybe.is(OperationOutput.is)(value["output"]);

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
      errors: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#error"),
        get type() {
          return {
            get itemType() {
              return OperationError.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return OperationHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      input: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#input"),
        get type() {
          return {
            get itemType() {
              return OperationInput.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      labels: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      name: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#name"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      output: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#output",
        ),
        get type() {
          return {
            get itemType() {
              return OperationOutput.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Pick<Operation, "$identifier" | "name">
  > = (_operation) =>
    $compactRecord({
      $identifier: _operation.$identifier().toString(),
      name: _operation.name.map((item) => item.toString()).extract(),
    });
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

export type HttpSuccessStatusCode = HttpSuccessStatusCode.Schema["in"][number];

export namespace HttpSuccessStatusCode {
  export const schema = {
    datatype: $xsd_int,
    in: [200, 201, 202, 203, 204, 205, 206, 207, 208, 226] as const,
    kind: "Int",
  } as const;

  export type Schema = typeof schema;
}

export type HttpMethod = HttpMethod.Schema["in"][number];

export namespace HttpMethod {
  export const schema = {
    datatype: $xsd_string,
    in: ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"] as const,
    kind: "String",
  } as const;

  export type Schema = typeof schema;
}

export type HttpErrorStatusCode = HttpErrorStatusCode.Schema["in"][number];

export namespace HttpErrorStatusCode {
  export const schema = {
    datatype: $xsd_int,
    in: [
      400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414,
      415, 416, 417, 418, 421, 422, 423, 424, 425, 426, 428, 429, 431, 451, 500,
      501, 502, 503, 504, 505, 506, 507, 508, 510, 511,
    ] as const,
    kind: "Int",
  } as const;

  export type Schema = typeof schema;
}

export type $Object =
  | BaseShape.Discriminated
  | NodeShapeSpecificProperties.Discriminated
  | Ontology.Discriminated
  | Operation.Discriminated
  | OperationErrorHttpBinding.Discriminated
  | OperationErrorSpecificProperties.Discriminated
  | OperationHttpBinding.Discriminated
  | OperationInputHttpBinding.Discriminated
  | OperationInputSpecificProperties.Discriminated
  | OperationOutputHttpBinding.Discriminated
  | OperationOutputSpecificProperties.Discriminated
  | PropertyGroup.Discriminated
  | PropertyShapeSpecificProperties.Discriminated
  | Service.Discriminated
  | ValidationReport.Discriminated
  | ValidationResult.Discriminated
  | NodeShape.Discriminated
  | OperationError.Discriminated
  | OperationInput.Discriminated
  | OperationOutput.Discriminated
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

  export function isOperation(
    object: $Object,
  ): object is Operation.Discriminated {
    return object.$type === "Operation";
  }

  export function isOperationErrorHttpBinding(
    object: $Object,
  ): object is OperationErrorHttpBinding.Discriminated {
    return object.$type === "OperationErrorHttpBinding";
  }

  export function isOperationErrorSpecificProperties(
    object: $Object,
  ): object is OperationErrorSpecificProperties.Discriminated {
    return object.$type === "OperationErrorSpecificProperties";
  }

  export function isOperationHttpBinding(
    object: $Object,
  ): object is OperationHttpBinding.Discriminated {
    return object.$type === "OperationHttpBinding";
  }

  export function isOperationInputHttpBinding(
    object: $Object,
  ): object is OperationInputHttpBinding.Discriminated {
    return object.$type === "OperationInputHttpBinding";
  }

  export function isOperationInputSpecificProperties(
    object: $Object,
  ): object is OperationInputSpecificProperties.Discriminated {
    return object.$type === "OperationInputSpecificProperties";
  }

  export function isOperationOutputHttpBinding(
    object: $Object,
  ): object is OperationOutputHttpBinding.Discriminated {
    return object.$type === "OperationOutputHttpBinding";
  }

  export function isOperationOutputSpecificProperties(
    object: $Object,
  ): object is OperationOutputSpecificProperties.Discriminated {
    return object.$type === "OperationOutputSpecificProperties";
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

  export function isService(object: $Object): object is Service.Discriminated {
    return object.$type === "Service";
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

  export function isOperationError(
    object: $Object,
  ): object is OperationError.Discriminated {
    return object.$type === "OperationError";
  }

  export function isOperationInput(
    object: $Object,
  ): object is OperationInput.Discriminated {
    return object.$type === "OperationInput";
  }

  export function isOperationOutput(
    object: $Object,
  ): object is OperationOutput.Discriminated {
    return object.$type === "OperationOutput";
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
      case "Operation":
        return Operation.$toString(object);
      case "OperationErrorHttpBinding":
        return OperationErrorHttpBinding.$toString(object);
      case "OperationErrorSpecificProperties":
        return OperationErrorSpecificProperties.$toString(object);
      case "OperationHttpBinding":
        return OperationHttpBinding.$toString(object);
      case "OperationInputHttpBinding":
        return OperationInputHttpBinding.$toString(object);
      case "OperationInputSpecificProperties":
        return OperationInputSpecificProperties.$toString(object);
      case "OperationOutputHttpBinding":
        return OperationOutputHttpBinding.$toString(object);
      case "OperationOutputSpecificProperties":
        return OperationOutputSpecificProperties.$toString(object);
      case "PropertyGroup":
        return PropertyGroup.$toString(object);
      case "PropertyShapeSpecificProperties":
        return PropertyShapeSpecificProperties.$toString(object);
      case "Service":
        return Service.$toString(object);
      case "ValidationReport":
        return ValidationReport.$toString(object);
      case "ValidationResult":
        return ValidationResult.$toString(object);
      case "NodeShape":
        return NodeShape.$toString(object);
      case "OperationError":
        return OperationError.$toString(object);
      case "OperationInput":
        return OperationInput.$toString(object);
      case "OperationOutput":
        return OperationOutput.$toString(object);
      case "PropertyShape":
        return PropertyShape.$toString(object);
      default:
        object satisfies never;
        throw new Error("should never reach this point");
    }
  }
}
