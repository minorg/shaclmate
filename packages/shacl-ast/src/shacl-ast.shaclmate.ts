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
  export function validate<ItemSchemaT, ItemValueT>(
    validateItem: $ValidationFunction<ItemSchemaT, ItemValueT>,
  ): $ValidationFunction<
    $CollectionSchema<ItemSchemaT>,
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
      $FromRdfResourceValuesFunction<BigIntT, $NumericSchema<BigIntT>>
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
  export interface Schema<BooleanT extends boolean> {
    readonly datatype: NamedNode;
    readonly hasValues?: readonly Literal[];
    readonly in?: readonly BooleanT[];
    readonly kind: "Boolean";
  }
}

interface $CollectionSchema<ItemSchemaT> {
  readonly itemType: ItemSchemaT;
  readonly kind: "List" | "Set";
  readonly minCount?: number;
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

function $convertToIdentifierProperty<
  DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
>(
  identifier:
    | (() => $Identifier)
    | $Identifier
    | (keyof DefaultNamespaceT & string)
    | undefined,
  { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
): Either<Error, () => $Identifier> {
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

function $convertToIri<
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

function $convertToIriLiteral<IriT extends string>(
  value: IriT | NamedNode<IriT>,
  _options: { defaultNamespace: NamespaceBuilder | undefined },
): Either<Error, NamedNode<IriT>> {
  switch (typeof value) {
    case "object":
      return Either.of(value);
    case "string":
      return Either.of(dataFactory.namedNode<IriT>(value));
  }
}

function $convertToMaybe<
  DefaultNamespaceT extends NamespaceBuilder,
  ItemSourceT,
  ItemTargetT,
>(
  convertToItem: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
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

    return convertToItem(value, options).map(Maybe.of);
  };
}

function $convertToScalarSet<
  DefaultNamespaceT extends NamespaceBuilder,
  ItemSourceT,
  ItemTargetT,
>(
  convertToItem: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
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
        value.map((value) => convertToItem(value, options)),
      ) as Either<Error, readonly ItemTargetT[]>;
    }
    return convertToItem(value as ItemSourceT, options).map((value) => [
      value,
    ]) as Either<Error, readonly ItemTargetT[]>;
  };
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
      $FromRdfResourceValuesFunction<FloatT, $NumericSchema<FloatT>>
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
  export const parse = NTriplesIdentifier.parser(dataFactory);
}

namespace $Identifier {
  export interface Schema {
    readonly hasValues?: readonly NamedNode[];
    readonly kind: "Identifier";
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

function $iriFromRdfResourceValues<IriT extends string = string>(
  values: Resource.Values,
  options: Parameters<
    $FromRdfResourceValuesFunction<NamedNode<IriT>, $IriSchema<IriT>>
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

interface $IriSchema<IriT extends string = string> {
  readonly hasValues?: readonly NamedNode[];
  readonly in?: readonly NamedNode<IriT>[];
  readonly kind: "Iri";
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
    $CollectionSchema<ItemSchemaT>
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
  export interface Schema {
    readonly hasValues?: readonly Literal[];
    readonly in?: readonly Literal[];
    readonly kind: "Literal";
    readonly languageIn?: readonly string[];
  }
}

const $literalFactory = new LiteralFactory({ dataFactory: dataFactory });

function $maybeFromRdfResourceValues<ItemT, ItemSchemaT>(
  itemFromRdfResourceValues: $FromRdfResourceValuesFunction<ItemT, ItemSchemaT>,
): $FromRdfResourceValuesFunction<Maybe<ItemT>, $MaybeSchema<ItemSchemaT>> {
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

interface $MaybeSchema<ItemSchemaT> {
  readonly itemType: ItemSchemaT;
  readonly kind: "Option";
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

interface $NumericSchema<T> {
  readonly datatype: NamedNode;
  readonly hasValues?: readonly Literal[];
  readonly in?: readonly T[];
  readonly kind: "BigDecimal" | "BigInt" | "Float" | "Int";
}

export type $ObjectTypeGuardFunction<ObjectT extends $Object> = (
  object: $Object,
) => object is ObjectT;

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
}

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

function $setFromRdfResourceValues<ItemT, ItemSchemaT>(
  itemFromRdfResourceValues: $FromRdfResourceValuesFunction<ItemT, ItemSchemaT>,
): $FromRdfResourceValuesFunction<
  readonly ItemT[],
  $CollectionSchema<ItemSchemaT>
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

function $shaclPropertyFromRdf<TypeT, TypeSchemaT>({
  focusResource,
  graph,
  propertySchema,
  typeFromRdfResourceValues,
  ...otherParameters
}: {
  propertySchema: $ShaclPropertySchema<TypeSchemaT>;
  typeFromRdfResourceValues: $FromRdfResourceValuesFunction<TypeT, TypeSchemaT>;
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

export interface $ShaclPropertySchema<TypeSchemaT> {
  readonly kind: "Shacl";
  readonly path: $PropertyPath;
  readonly type: TypeSchemaT;
}

function $stringFromRdfResourceValues<StringT extends string>(
  values: Resource.Values,
  options: Parameters<
    $FromRdfResourceValuesFunction<StringT, $StringSchema<StringT>>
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

interface $StringSchema<StringT extends string> {
  readonly datatype: NamedNode;
  readonly hasValues?: readonly Literal[];
  readonly in?: readonly StringT[];
  readonly languageIn?: readonly string[];
  readonly kind: "String";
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

function $validateMaybe<ItemSchemaT, ItemValueT>(
  validateItem: $ValidationFunction<ItemSchemaT, ItemValueT>,
) {
  return (
    schema: $MaybeSchema<ItemSchemaT>,
    valueMaybe: Maybe<ItemValueT>,
  ): Either<Error, Maybe<ItemValueT>> =>
    valueMaybe
      .map((value) =>
        validateItem(schema.itemType, value).map(() => valueMaybe),
      )
      .orDefault(Either.of(valueMaybe));
}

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
      details: $shaclPropertyFromRdf<
        readonly (BlankNode | NamedNode | Literal)[],
        $CollectionSchema<$Term.Schema<BlankNode | NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.details,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          BlankNode | NamedNode | Literal,
          $Term.Schema<BlankNode | NamedNode | Literal>
        >($Term.fromRdfResourceValues<BlankNode | NamedNode | Literal>),
      }),
      focusNode: $shaclPropertyFromRdf<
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
      message: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.message,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      path: $shaclPropertyFromRdf<
        Maybe<$PropertyPath>,
        $MaybeSchema<$PropertyPath.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.path,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          $PropertyPath,
          $PropertyPath.Schema
        >($PropertyPath.fromRdfResourceValues),
      }),
      severity: $shaclPropertyFromRdf<Severity, $IriSchema<Severity["value"]>>({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.severity,
        typeFromRdfResourceValues: $iriFromRdfResourceValues<Severity["value"]>,
      }),
      sourceConstraintComponent: $shaclPropertyFromRdf<
        NamedNode,
        $IriSchema<string>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          ValidationResult.schema.properties.sourceConstraintComponent,
        typeFromRdfResourceValues: $iriFromRdfResourceValues<string>,
      }),
      sourceShape: $shaclPropertyFromRdf<
        Maybe<$Identifier>,
        $MaybeSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.sourceShape,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      value: $shaclPropertyFromRdf<
        Maybe<BlankNode | NamedNode | Literal>,
        $MaybeSchema<$Term.Schema<BlankNode | NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationResult.schema.properties.value,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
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
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("ValidationResult" as const),
      details: $convertToScalarSet($identityFromJsFunction)(
        parameters.details,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          ValidationResult.schema.properties.details.type,
          value,
        ),
      ),
      focusNode: Either.of(parameters.focusNode),
      message: $convertToMaybe($identityFromJsFunction)(parameters.message, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          ValidationResult.schema.properties.message.type,
          value,
        ),
      ),
      path: $convertToMaybe($identityFromJsFunction)(parameters.path, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          ValidationResult.schema.properties.path.type,
          value,
        ),
      ),
      severity: $convertToIriLiteral<Severity["value"]>(parameters.severity, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      sourceConstraintComponent: $convertToIri(
        parameters.sourceConstraintComponent,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ),
      sourceShape: $convertToMaybe($Identifier.fromJs)(parameters.sourceShape, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          ValidationResult.schema.properties.sourceShape.type,
          value,
        ),
      ),
      value: $convertToMaybe($identityFromJsFunction)(parameters.value, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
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

  export const isValidationResult: $ObjectTypeGuardFunction<
    ValidationResult.Discriminated
  > = (object): object is ValidationResult.Discriminated =>
    object.$type === "ValidationResult";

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
      conforms: $shaclPropertyFromRdf<boolean, $Boolean.Schema<boolean>>({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationReport.schema.properties.conforms,
        typeFromRdfResourceValues: $Boolean.fromRdfResourceValues<boolean>,
      }),
      results: $shaclPropertyFromRdf<
        readonly ValidationResult[],
        $CollectionSchema<ValidationResult.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: ValidationReport.schema.properties.results,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          ValidationResult,
          ValidationResult.Schema
        >(ValidationResult.fromRdfResourceValues),
      }),
      shapesGraphWellFormed: $shaclPropertyFromRdf<
        Maybe<boolean>,
        $MaybeSchema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          ValidationReport.schema.properties.shapesGraphWellFormed,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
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
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("ValidationReport" as const),
      conforms: Either.of(parameters.conforms),
      results: $convertToScalarSet($identityFromJsFunction)(
        parameters.results,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          ValidationReport.schema.properties.results.type,
          value,
        ),
      ),
      shapesGraphWellFormed: $convertToMaybe($identityFromJsFunction)(
        parameters.shapesGraphWellFormed,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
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

  export const isValidationReport: $ObjectTypeGuardFunction<
    ValidationReport.Discriminated
  > = (object): object is ValidationReport.Discriminated =>
    object.$type === "ValidationReport";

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

  readonly description: Maybe<string>;

  readonly disjoint: readonly NamedNode[];

  readonly equals: readonly NamedNode[];

  readonly groups: readonly $Identifier[];

  readonly lessThan: readonly NamedNode[];

  readonly lessThanOrEquals: readonly NamedNode[];

  readonly maxCount: Maybe<bigint>;

  readonly minCount: Maybe<bigint>;

  readonly name: Maybe<string>;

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
      defaultValue: $shaclPropertyFromRdf<
        Maybe<NamedNode | Literal>,
        $MaybeSchema<$Term.Schema<NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.defaultValue,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          NamedNode | Literal,
          $Term.Schema<NamedNode | Literal>
        >($Term.fromRdfResourceValues<NamedNode | Literal>),
      }),
      description: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.description,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      disjoint: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.disjoint,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      equals: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.equals,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      groups: $shaclPropertyFromRdf<
        readonly $Identifier[],
        $CollectionSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.groups,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      lessThan: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.lessThan,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      lessThanOrEquals: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.lessThanOrEquals,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      maxCount: $shaclPropertyFromRdf<
        Maybe<bigint>,
        $MaybeSchema<$NumericSchema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.maxCount,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          bigint,
          $NumericSchema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      minCount: $shaclPropertyFromRdf<
        Maybe<bigint>,
        $MaybeSchema<$NumericSchema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.minCount,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          bigint,
          $NumericSchema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      name: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: PropertyShapeSpecificProperties.schema.properties.name,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      order: $shaclPropertyFromRdf<
        Maybe<number>,
        $MaybeSchema<$NumericSchema<number>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: PropertyShapeSpecificProperties.schema.properties.order,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          number,
          $NumericSchema<number>
        >($Float.fromRdfResourceValues<number>),
      }),
      path: $shaclPropertyFromRdf<$PropertyPath, $PropertyPath.Schema>({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: PropertyShapeSpecificProperties.schema.properties.path,
        typeFromRdfResourceValues: $PropertyPath.fromRdfResourceValues,
      }),
      qualifiedMaxCount: $shaclPropertyFromRdf<
        Maybe<bigint>,
        $MaybeSchema<$NumericSchema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.qualifiedMaxCount,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          bigint,
          $NumericSchema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      qualifiedMinCount: $shaclPropertyFromRdf<
        Maybe<bigint>,
        $MaybeSchema<$NumericSchema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.qualifiedMinCount,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          bigint,
          $NumericSchema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      qualifiedValueShape: $shaclPropertyFromRdf<
        Maybe<$Identifier>,
        $MaybeSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.qualifiedValueShape,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      qualifiedValueShapesDisjoint: $shaclPropertyFromRdf<
        Maybe<boolean>,
        $MaybeSchema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties
            .qualifiedValueShapesDisjoint,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      uniqueLang: $shaclPropertyFromRdf<
        Maybe<boolean>,
        $MaybeSchema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          PropertyShapeSpecificProperties.schema.properties.uniqueLang,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
    }).chain((properties) =>
      PropertyShapeSpecificProperties.create(properties),
    );

  export const $toString: $ToStringFunction<
    Pick<PropertyShapeSpecificProperties, "$identifier" | "name" | "path">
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
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("PropertyShapeSpecificProperties" as const),
      defaultValue: $convertToMaybe($identityFromJsFunction)(
        parameters.defaultValue,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.defaultValue.type,
          value,
        ),
      ),
      description: $convertToMaybe($identityFromJsFunction)(
        parameters.description,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.description.type,
          value,
        ),
      ),
      disjoint: $convertToScalarSet($convertToIri)(parameters.disjoint, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.disjoint.type,
          value,
        ),
      ),
      equals: $convertToScalarSet($convertToIri)(parameters.equals, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.equals.type,
          value,
        ),
      ),
      groups: $convertToScalarSet($Identifier.fromJs)(parameters.groups, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.groups.type,
          value,
        ),
      ),
      lessThan: $convertToScalarSet($convertToIri)(parameters.lessThan, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.lessThan.type,
          value,
        ),
      ),
      lessThanOrEquals: $convertToScalarSet($convertToIri)(
        parameters.lessThanOrEquals,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.lessThanOrEquals
            .type,
          value,
        ),
      ),
      maxCount: $convertToMaybe($BigInt.fromJs)(parameters.maxCount, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.maxCount.type,
          value,
        ),
      ),
      minCount: $convertToMaybe($BigInt.fromJs)(parameters.minCount, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.minCount.type,
          value,
        ),
      ),
      name: $convertToMaybe($identityFromJsFunction)(parameters.name, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.name.type,
          value,
        ),
      ),
      order: $convertToMaybe($identityFromJsFunction)(parameters.order, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.order.type,
          value,
        ),
      ),
      path: Either.of(parameters.path),
      qualifiedMaxCount: $convertToMaybe($BigInt.fromJs)(
        parameters.qualifiedMaxCount,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.qualifiedMaxCount
            .type,
          value,
        ),
      ),
      qualifiedMinCount: $convertToMaybe($BigInt.fromJs)(
        parameters.qualifiedMinCount,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.qualifiedMinCount
            .type,
          value,
        ),
      ),
      qualifiedValueShape: $convertToMaybe($Identifier.fromJs)(
        parameters.qualifiedValueShape,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties.qualifiedValueShape
            .type,
          value,
        ),
      ),
      qualifiedValueShapesDisjoint: $convertToMaybe($identityFromJsFunction)(
        parameters.qualifiedValueShapesDisjoint,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          PropertyShapeSpecificProperties.schema.properties
            .qualifiedValueShapesDisjoint.type,
          value,
        ),
      ),
      uniqueLang: $convertToMaybe($identityFromJsFunction)(
        parameters.uniqueLang,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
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
    readonly description?: string | Maybe<string>;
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
    readonly name?: string | Maybe<string>;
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

  export const isPropertyShapeSpecificProperties: $ObjectTypeGuardFunction<
    PropertyShapeSpecificProperties.Discriminated
  > = (object): object is PropertyShapeSpecificProperties.Discriminated =>
    object.$type === "PropertyShapeSpecificProperties";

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
      description: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#description"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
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
      name: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#name"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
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
    Pick<PropertyShapeSpecificProperties, "$identifier" | "name" | "path">
  > = (_propertyShapeSpecificProperties) =>
    $compactRecord({
      $identifier: _propertyShapeSpecificProperties.$identifier().toString(),
      name: _propertyShapeSpecificProperties.name
        .map((item) => item.toString())
        .extract(),
      path: $PropertyPath.$toString(_propertyShapeSpecificProperties.path),
    });
}

export type BaseShape = {
  readonly $identifier: () => BaseShape.Identifier;

  readonly and: Maybe<readonly $Identifier[]>;

  readonly classes: readonly NamedNode[];

  readonly comment: Maybe<string>;

  readonly datatype: Maybe<NamedNode>;

  readonly deactivated: Maybe<boolean>;

  readonly flags: Maybe<string>;

  readonly hasValues: readonly (NamedNode | Literal)[];

  readonly in_: Maybe<readonly (NamedNode | Literal)[]>;

  readonly isDefinedBy: Maybe<$Identifier>;

  readonly label: Maybe<string>;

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
      and: $shaclPropertyFromRdf<
        Maybe<readonly $Identifier[]>,
        $MaybeSchema<$CollectionSchema<$Identifier.Schema>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.and,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          readonly $Identifier[],
          $CollectionSchema<$Identifier.Schema>
        >(
          $List.fromRdfResourceValues<$Identifier, $Identifier.Schema>(
            $Identifier.fromRdfResourceValues,
          ),
        ),
      }),
      classes: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.classes,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      comment: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.comment,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      datatype: $shaclPropertyFromRdf<
        Maybe<NamedNode>,
        $MaybeSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.datatype,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      deactivated: $shaclPropertyFromRdf<
        Maybe<boolean>,
        $MaybeSchema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.deactivated,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      flags: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.flags,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      hasValues: $shaclPropertyFromRdf<
        readonly (NamedNode | Literal)[],
        $CollectionSchema<$Term.Schema<NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.hasValues,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode | Literal,
          $Term.Schema<NamedNode | Literal>
        >($Term.fromRdfResourceValues<NamedNode | Literal>),
      }),
      in_: $shaclPropertyFromRdf<
        Maybe<readonly (NamedNode | Literal)[]>,
        $MaybeSchema<$CollectionSchema<$Term.Schema<NamedNode | Literal>>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.in_,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          readonly (NamedNode | Literal)[],
          $CollectionSchema<$Term.Schema<NamedNode | Literal>>
        >(
          $List.fromRdfResourceValues<
            NamedNode | Literal,
            $Term.Schema<NamedNode | Literal>
          >($Term.fromRdfResourceValues<NamedNode | Literal>),
        ),
      }),
      isDefinedBy: $shaclPropertyFromRdf<
        Maybe<$Identifier>,
        $MaybeSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.isDefinedBy,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      label: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.label,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      languageIn: $shaclPropertyFromRdf<
        Maybe<readonly string[]>,
        $MaybeSchema<$CollectionSchema<$StringSchema<string>>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.languageIn,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          readonly string[],
          $CollectionSchema<$StringSchema<string>>
        >(
          $List.fromRdfResourceValues<string, $StringSchema<string>>(
            $stringFromRdfResourceValues<string>,
          ),
        ),
      }),
      maxExclusive: $shaclPropertyFromRdf<
        Maybe<Literal>,
        $MaybeSchema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.maxExclusive,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      maxInclusive: $shaclPropertyFromRdf<
        Maybe<Literal>,
        $MaybeSchema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.maxInclusive,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      maxLength: $shaclPropertyFromRdf<
        Maybe<bigint>,
        $MaybeSchema<$NumericSchema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.maxLength,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          bigint,
          $NumericSchema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      message: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.message,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      minExclusive: $shaclPropertyFromRdf<
        Maybe<Literal>,
        $MaybeSchema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.minExclusive,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      minInclusive: $shaclPropertyFromRdf<
        Maybe<Literal>,
        $MaybeSchema<$Literal.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.minInclusive,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          Literal,
          $Literal.Schema
        >($Literal.fromRdfResourceValues),
      }),
      minLength: $shaclPropertyFromRdf<
        Maybe<bigint>,
        $MaybeSchema<$NumericSchema<bigint>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.minLength,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          bigint,
          $NumericSchema<bigint>
        >($BigInt.fromRdfResourceValues<bigint>),
      }),
      node: $shaclPropertyFromRdf<
        Maybe<$Identifier>,
        $MaybeSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.node,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      nodeKind: $shaclPropertyFromRdf<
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
        $MaybeSchema<
          $IriSchema<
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
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          NamedNode<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >,
          $IriSchema<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >
        >(
          $iriFromRdfResourceValues<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >,
        ),
      }),
      not: $shaclPropertyFromRdf<
        readonly $Identifier[],
        $CollectionSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.not,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      or: $shaclPropertyFromRdf<
        Maybe<readonly $Identifier[]>,
        $MaybeSchema<$CollectionSchema<$Identifier.Schema>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.or,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          readonly $Identifier[],
          $CollectionSchema<$Identifier.Schema>
        >(
          $List.fromRdfResourceValues<$Identifier, $Identifier.Schema>(
            $Identifier.fromRdfResourceValues,
          ),
        ),
      }),
      pattern: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.pattern,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      severity: $shaclPropertyFromRdf<
        Maybe<Severity>,
        $MaybeSchema<$IriSchema<Severity["value"]>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.severity,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          Severity,
          $IriSchema<Severity["value"]>
        >($iriFromRdfResourceValues<Severity["value"]>),
      }),
      targetClasses: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetClasses,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      targetNodes: $shaclPropertyFromRdf<
        readonly (NamedNode | Literal)[],
        $CollectionSchema<$Term.Schema<NamedNode | Literal>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetNodes,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode | Literal,
          $Term.Schema<NamedNode | Literal>
        >($Term.fromRdfResourceValues<NamedNode | Literal>),
      }),
      targetObjectsOf: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetObjectsOf,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      targetSubjectsOf: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.targetSubjectsOf,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      types: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.types,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
      }),
      xone: $shaclPropertyFromRdf<
        Maybe<readonly $Identifier[]>,
        $MaybeSchema<$CollectionSchema<$Identifier.Schema>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.xone,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          readonly $Identifier[],
          $CollectionSchema<$Identifier.Schema>
        >(
          $List.fromRdfResourceValues<$Identifier, $Identifier.Schema>(
            $Identifier.fromRdfResourceValues,
          ),
        ),
      }),
    }).chain((properties) => BaseShape.create(properties));

  export const $toString: $ToStringFunction<
    Pick<BaseShape, "$identifier" | "label">
  > = (_baseShape) =>
    `BaseShape(${JSON.stringify(BaseShape.toStringRecord(_baseShape))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: BaseShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, BaseShape.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("BaseShape" as const),
      and: $convertToMaybe($List.fromJs($Identifier.fromJs))(parameters.and, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($Array.validate($identityValidationFunction))(
          BaseShape.schema.properties.and.type,
          value,
        ),
      ),
      classes: $convertToScalarSet($convertToIri)(parameters.classes, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.classes.type,
          value,
        ),
      ),
      comment: $convertToMaybe($identityFromJsFunction)(parameters.comment, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.comment.type,
          value,
        ),
      ),
      datatype: $convertToMaybe($convertToIri)(parameters.datatype, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.datatype.type,
          value,
        ),
      ),
      deactivated: $convertToMaybe($identityFromJsFunction)(
        parameters.deactivated,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.deactivated.type,
          value,
        ),
      ),
      flags: $convertToMaybe($identityFromJsFunction)(parameters.flags, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.flags.type,
          value,
        ),
      ),
      hasValues: $convertToScalarSet($identityFromJsFunction)(
        parameters.hasValues,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.hasValues.type,
          value,
        ),
      ),
      in_: $convertToMaybe($List.fromJs($identityFromJsFunction))(
        parameters.in_,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($Array.validate($identityValidationFunction))(
          BaseShape.schema.properties.in_.type,
          value,
        ),
      ),
      isDefinedBy: $convertToMaybe($Identifier.fromJs)(parameters.isDefinedBy, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.isDefinedBy.type,
          value,
        ),
      ),
      label: $convertToMaybe($identityFromJsFunction)(parameters.label, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.label.type,
          value,
        ),
      ),
      languageIn: $convertToMaybe($List.fromJs($identityFromJsFunction))(
        parameters.languageIn,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($Array.validate($identityValidationFunction))(
          BaseShape.schema.properties.languageIn.type,
          value,
        ),
      ),
      maxExclusive: $convertToMaybe($Literal.fromJs)(parameters.maxExclusive, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.maxExclusive.type,
          value,
        ),
      ),
      maxInclusive: $convertToMaybe($Literal.fromJs)(parameters.maxInclusive, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.maxInclusive.type,
          value,
        ),
      ),
      maxLength: $convertToMaybe($BigInt.fromJs)(parameters.maxLength, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.maxLength.type,
          value,
        ),
      ),
      message: $convertToMaybe($identityFromJsFunction)(parameters.message, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.message.type,
          value,
        ),
      ),
      minExclusive: $convertToMaybe($Literal.fromJs)(parameters.minExclusive, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.minExclusive.type,
          value,
        ),
      ),
      minInclusive: $convertToMaybe($Literal.fromJs)(parameters.minInclusive, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.minInclusive.type,
          value,
        ),
      ),
      minLength: $convertToMaybe($BigInt.fromJs)(parameters.minLength, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.minLength.type,
          value,
        ),
      ),
      node: $convertToMaybe($Identifier.fromJs)(parameters.node, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.node.type,
          value,
        ),
      ),
      nodeKind: $convertToMaybe(
        $convertToIriLiteral<
          | "http://www.w3.org/ns/shacl#BlankNode"
          | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
          | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
          | "http://www.w3.org/ns/shacl#IRI"
          | "http://www.w3.org/ns/shacl#IRIOrLiteral"
          | "http://www.w3.org/ns/shacl#Literal"
        >,
      )(parameters.nodeKind, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.nodeKind.type,
          value,
        ),
      ),
      not: $convertToScalarSet($Identifier.fromJs)(parameters.not, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.not.type,
          value,
        ),
      ),
      or: $convertToMaybe($List.fromJs($Identifier.fromJs))(parameters.or, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($Array.validate($identityValidationFunction))(
          BaseShape.schema.properties.or.type,
          value,
        ),
      ),
      pattern: $convertToMaybe($identityFromJsFunction)(parameters.pattern, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.pattern.type,
          value,
        ),
      ),
      severity: $convertToMaybe($convertToIriLiteral<Severity["value"]>)(
        parameters.severity,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.severity.type,
          value,
        ),
      ),
      targetClasses: $convertToScalarSet($convertToIri)(
        parameters.targetClasses,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.targetClasses.type,
          value,
        ),
      ),
      targetNodes: $convertToScalarSet($identityFromJsFunction)(
        parameters.targetNodes,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.targetNodes.type,
          value,
        ),
      ),
      targetObjectsOf: $convertToScalarSet($convertToIri)(
        parameters.targetObjectsOf,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.targetObjectsOf.type,
          value,
        ),
      ),
      targetSubjectsOf: $convertToScalarSet($convertToIri)(
        parameters.targetSubjectsOf,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.targetSubjectsOf.type,
          value,
        ),
      ),
      types: $convertToScalarSet($convertToIri)(parameters.types, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $Array.validate($identityValidationFunction)(
          BaseShape.schema.properties.types.type,
          value,
        ),
      ),
      xone: $convertToMaybe($List.fromJs($Identifier.fromJs))(parameters.xone, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($Array.validate($identityValidationFunction))(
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
    readonly comment?: string | Maybe<string>;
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
    readonly label?: string | Maybe<string>;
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

  export const isBaseShape: $ObjectTypeGuardFunction<
    BaseShape.Discriminated
  > = (object): object is BaseShape.Discriminated =>
    object.$type === "BaseShape";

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
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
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
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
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
    Pick<BaseShape, "$identifier" | "label">
  > = (_baseShape) =>
    $compactRecord({
      $identifier: _baseShape.$identifier().toString(),
      label: _baseShape.label.map((item) => item.toString()).extract(),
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

  export const isPropertyShape: $ObjectTypeGuardFunction<
    PropertyShape.Discriminated
  > = (object): object is PropertyShape.Discriminated =>
    object.$type === "PropertyShape";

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
      closed: $shaclPropertyFromRdf<
        Maybe<boolean>,
        $MaybeSchema<$Boolean.Schema<boolean>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: NodeShapeSpecificProperties.schema.properties.closed,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          boolean,
          $Boolean.Schema<boolean>
        >($Boolean.fromRdfResourceValues<boolean>),
      }),
      ignoredProperties: $shaclPropertyFromRdf<
        Maybe<readonly NamedNode[]>,
        $MaybeSchema<$CollectionSchema<$IriSchema<string>>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.ignoredProperties,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          readonly NamedNode[],
          $CollectionSchema<$IriSchema<string>>
        >(
          $List.fromRdfResourceValues<NamedNode, $IriSchema<string>>(
            $iriFromRdfResourceValues<string>,
          ),
        ),
      }),
      properties: $shaclPropertyFromRdf<
        readonly $Identifier[],
        $CollectionSchema<$Identifier.Schema>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.properties,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          $Identifier,
          $Identifier.Schema
        >($Identifier.fromRdfResourceValues),
      }),
      subClassOf: $shaclPropertyFromRdf<
        readonly NamedNode[],
        $CollectionSchema<$IriSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema:
          NodeShapeSpecificProperties.schema.properties.subClassOf,
        typeFromRdfResourceValues: $setFromRdfResourceValues<
          NamedNode,
          $IriSchema<string>
        >($iriFromRdfResourceValues<string>),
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
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("NodeShapeSpecificProperties" as const),
      closed: $convertToMaybe($identityFromJsFunction)(parameters.closed, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          NodeShapeSpecificProperties.schema.properties.closed.type,
          value,
        ),
      ),
      ignoredProperties: $convertToMaybe($List.fromJs($convertToIri))(
        parameters.ignoredProperties,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $validateMaybe($Array.validate($identityValidationFunction))(
          NodeShapeSpecificProperties.schema.properties.ignoredProperties.type,
          value,
        ),
      ),
      properties: $convertToScalarSet($Identifier.fromJs)(
        parameters.properties,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ).chain((value) =>
        $Array.validate($identityValidationFunction)(
          NodeShapeSpecificProperties.schema.properties.properties.type,
          value,
        ),
      ),
      subClassOf: $convertToScalarSet($convertToIri)(parameters.subClassOf, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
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

  export const isNodeShapeSpecificProperties: $ObjectTypeGuardFunction<
    NodeShapeSpecificProperties.Discriminated
  > = (object): object is NodeShapeSpecificProperties.Discriminated =>
    object.$type === "NodeShapeSpecificProperties";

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

  export const isNodeShape: $ObjectTypeGuardFunction<
    NodeShape.Discriminated
  > = (object): object is NodeShape.Discriminated =>
    object.$type === "NodeShape";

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

  export const isShape: $ObjectTypeGuardFunction<Shape> = (
    object,
  ): object is Shape =>
    NodeShape.isNodeShape(object) || PropertyShape.isPropertyShape(object);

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

  readonly comment: Maybe<string>;

  readonly label: Maybe<string>;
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
      comment: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.comment,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      label: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.label,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
    }).chain((properties) => PropertyGroup.create(properties));

  export const $toString: $ToStringFunction<Omit<PropertyGroup, "comment">> = (
    _propertyGroup,
  ) =>
    `PropertyGroup(${JSON.stringify(PropertyGroup.toStringRecord(_propertyGroup))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: PropertyGroup.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, PropertyGroup.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("PropertyGroup" as const),
      comment: $convertToMaybe($identityFromJsFunction)(parameters.comment, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.comment.type,
          value,
        ),
      ),
      label: $convertToMaybe($identityFromJsFunction)(parameters.label, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.label.type,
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
    readonly comment?: string | Maybe<string>;
    readonly label?: string | Maybe<string>;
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

  export const isPropertyGroup: $ObjectTypeGuardFunction<
    PropertyGroup.Discriminated
  > = (object): object is PropertyGroup.Discriminated =>
    object.$type === "PropertyGroup";

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Omit<PropertyGroup, "comment">
  > = (_propertyGroup) =>
    $compactRecord({
      $identifier: _propertyGroup.$identifier().toString(),
      label: _propertyGroup.label.map((item) => item.toString()).extract(),
    });
}

export type Ontology = {
  readonly $identifier: () => Ontology.Identifier;

  readonly comment: Maybe<string>;

  readonly label: Maybe<string>;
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
      comment: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.comment,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
      label: $shaclPropertyFromRdf<
        Maybe<string>,
        $MaybeSchema<$StringSchema<string>>
      >({
        ...options,
        focusResource: resource,
        ignoreRdfType: true,
        propertySchema: BaseShape.schema.properties.label,
        typeFromRdfResourceValues: $maybeFromRdfResourceValues<
          string,
          $StringSchema<string>
        >($stringFromRdfResourceValues<string>),
      }),
    }).chain((properties) => Ontology.create(properties));

  export const $toString: $ToStringFunction<Omit<Ontology, "comment">> = (
    _ontology,
  ) => `Ontology(${JSON.stringify(Ontology.toStringRecord(_ontology))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Ontology.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, Ontology.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $convertToIdentifierProperty(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("Ontology" as const),
      comment: $convertToMaybe($identityFromJsFunction)(parameters.comment, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.comment.type,
          value,
        ),
      ),
      label: $convertToMaybe($identityFromJsFunction)(parameters.label, {
        defaultNamespace: parameters.$defaultNamespace,
      }).chain((value) =>
        $validateMaybe($identityValidationFunction)(
          BaseShape.schema.properties.label.type,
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
    readonly comment?: string | Maybe<string>;
    readonly label?: string | Maybe<string>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: Ontology.CreateParameters<$DefaultNamespaceT>,
  ) => Ontology.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = Ontology & { readonly $type: "Ontology" };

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

  export const isOntology: $ObjectTypeGuardFunction<Ontology.Discriminated> = (
    object,
  ): object is Ontology.Discriminated => object.$type === "Ontology";

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toStringRecord: $ToStringRecordFunction<
    Omit<Ontology, "comment">
  > = (_ontology) =>
    $compactRecord({
      $identifier: _ontology.$identifier().toString(),
      label: _ontology.label.map((item) => item.toString()).extract(),
    });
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
