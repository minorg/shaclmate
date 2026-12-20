// biome-ignore-all lint/correctness/noUnusedVariables: namespace declaration merging
import type {
  BlankNode,
  Literal,
  NamedNode,
  Quad_Graph,
  Variable,
} from "@rdfjs/types";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { expandIri, type NamespaceBuilder, type PrefixMap } from "@rdfx/iri";
import { LiteralFactory } from "@rdfx/literal";
import {
  PropertyPath as RdfxResourcePropertyPath,
  type Resource,
  ResourceSet,
} from "@rdfx/resource";
import { NTriplesIdentifier } from "@rdfx/string";
import { Either, Left, Maybe, Right } from "purify-ts";
import { z } from "zod";

export type $_ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends object,
> = (parameters: {
  graph: Exclude<Quad_Graph, Variable> | undefined;
  ignoreRdfType: boolean;
  object: ObjectT;
  resource: Resource<IdentifierT>;
  resourceSet: ResourceSet;
}) => void;

namespace $Array {
  export function fromJson<ItemJsonValueT, ItemT, ItemSchemaT>(
    itemFromJsonValue: $FromJsonFunction<ItemJsonValueT, ItemT, ItemSchemaT>,
  ): $FromJsonFunction<
    ItemJsonValueT[] | undefined,
    ItemT[],
    $Collection.Schema<ItemSchemaT>
  > {
    return (jsonArray, options) => {
      if (jsonArray === undefined) {
        return Either.of([]);
      }
      const { schema, ...otherOptions } = options;
      const itemFromJsonValueOptions = {
        schema: schema.itemType,
        ...otherOptions,
      };
      return Either.sequence(
        jsonArray.map((itemJsonValue) =>
          itemFromJsonValue(itemJsonValue, itemFromJsonValueOptions),
        ),
      );
    };
  }
}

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
  export function toJson<ItemT, ItemJsonValueT>(
    itemToJsonValue: $ToJsonFunction<ItemT, ItemJsonValueT>,
  ): $ToJsonFunction<readonly ItemT[], ItemJsonValueT[] | undefined> {
    return (array) =>
      array.length > 0 ? array.map(itemToJsonValue) : undefined;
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

namespace $BlankNode {
  export const fromJsonString: $FromJsonFunction<
    string,
    BlankNode,
    undefined
  > = (jsonValue) => Right(dataFactory.blankNode(jsonValue.substring(2)));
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

type $FromJsFunction<
  SourceT,
  TargetT,
  DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
> = (
  source: SourceT,
  options: { defaultNamespace: DefaultNamespaceT | undefined },
) => Either<Error, TargetT>;

export type $FromJsonFunction<JsonValueT, ValueT, ValueSchemaT> = [
  ValueSchemaT,
] extends [undefined]
  ? (
      jsonValue: JsonValueT,
      options?: {
        context?: unknown;
        defaultNamespace?: NamespaceBuilder;
        prefixMap?: PrefixMap;
        schema?: unknown;
      },
    ) => Either<Error, ValueT>
  : (
      jsonValue: JsonValueT,
      options: {
        context?: unknown;
        defaultNamespace?: NamespaceBuilder;
        prefixMap?: PrefixMap;
        schema: ValueSchemaT;
      },
    ) => Either<Error, ValueT>;

type $Identifier = BlankNode | NamedNode;

namespace $Identifier {
  export const fromJsonString: $FromJsonFunction<
    string,
    $Identifier,
    $Identifier.Schema
  > = (jsonString, options) =>
    jsonString.startsWith("_:")
      ? ($BlankNode.fromJsonString(jsonString, options) as Either<
          Error,
          $Identifier
        >)
      : ($NamedNode.fromJsonString(jsonString, options) as Either<
          Error,
          $Identifier
        >);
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
    readonly hasValue?: NamedNode;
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
  export function fromJsonNumber<IntT extends number>(
    jsonNumber: IntT,
    _options: Parameters<
      $FromJsonFunction<IntT, IntT, $Numeric.Schema<IntT>>
    >[1],
  ): Either<Error, IntT> {
    return Either.of(jsonNumber);
  }
}

namespace $Int {
  export const isInt: $TypeGuardFunction<number> = (value): value is number =>
    Number.isInteger(value);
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
  export function fromJsonValue<ItemJsonValueT, ItemT, ItemSchemaT>(
    itemFromJsonValue: $FromJsonFunction<ItemJsonValueT, ItemT, ItemSchemaT>,
  ): $FromJsonFunction<
    ItemJsonValueT | undefined,
    Maybe<ItemT>,
    $Maybe.Schema<ItemSchemaT>
  > {
    return (value, options) => {
      if (value === undefined) {
        return Either.of(Maybe.empty());
      }
      const { schema, ...otherOptions } = options;
      return itemFromJsonValue(value, {
        schema: schema.itemType,
        ...otherOptions,
      }).map((value) => Maybe.of(value));
    };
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
  export function toJsonValue<ItemT, ItemJsonValueT>(
    itemToJsonValue: $ToJsonFunction<ItemT, ItemJsonValueT>,
  ): $ToJsonFunction<Maybe<ItemT>, ItemJsonValueT | undefined> {
    return (value) => value.map((value) => itemToJsonValue(value)).extract();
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
  export function fromJsonString(
    jsonString: string,
    options: Parameters<$FromJsonFunction<string, NamedNode, object>>[1],
  ): Either<Error, NamedNode> {
    return expandIri(jsonString, { ...options, dataFactory: dataFactory });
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

namespace $NonEmptyArray {
  export function toJson<ItemT, ItemJsonValueT>(
    itemToJsonValue: $ToJsonFunction<ItemT, ItemJsonValueT>,
  ): $ToJsonFunction<readonly ItemT[], ItemJsonValueT[]> {
    return (array) => array.map(itemToJsonValue);
  }
}

namespace $Numeric {
  export interface Schema<T> {
    readonly datatype: NamedNode;
    readonly hasValue?: Literal;
    readonly in?: readonly T[];
    readonly kind: "BigDecimal" | "BigInt" | "Float" | "Int";
  }
}

namespace $Primitive {
  export function toJsonValue<PrimitiveT extends boolean | number | string>(
    primitive: PrimitiveT,
  ): PrimitiveT {
    return primitive;
  }
}

export type $PropertyPath = RdfxResourcePropertyPath;

export namespace $PropertyPath {
  export const schema: Readonly<object> = {};

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    Resource.Identifier,
    $PropertyPath
  > = RdfxResourcePropertyPath.toResource;

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    $PropertyPath,
    Resource.Identifier
  > = (value, options) => [
    toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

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

namespace $String {
  export function fromJsonString<StringT extends string>(
    jsonString: StringT,
    _options: Parameters<
      $FromJsonFunction<StringT, StringT, $String.Schema<StringT>>
    >[1],
  ): Either<Error, StringT> {
    return Either.of(jsonString);
  }
}

namespace $String {
  export const is: $TypeGuardFunction<string> = (value) =>
    typeof value === "string";
}

namespace $String {
  export interface Schema<StringT extends string> {
    readonly datatype: NamedNode;
    readonly hasValue?: Literal;
    readonly in?: readonly StringT[];
    readonly languageIn?: readonly string[];
    readonly kind: "String";
  }
}

type $Term = BlankNode | Literal | NamedNode;

export type $ToJsonFunction<T, JsonT> = (value: T) => JsonT;

export type $ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends object,
> = (
  object: ObjectT,
  options?: {
    graph?: Exclude<Quad_Graph, Variable>;
    ignoreRdfType?: boolean;
    resourceSet?: ResourceSet;
  },
) => Resource<IdentifierT>;

export type $ToRdfResourceValuesFunction<
  ValueT,
  ReturnT extends $Term = $Term,
> = (
  value: ValueT,
  options: {
    graph?: Exclude<Quad_Graph, Variable>;
    ignoreRdfType?: boolean;
    propertyPath: $PropertyPath;
    resource: Resource;
    resourceSet: ResourceSet;
  },
) => ReturnT[];

export type $ToStringFunction<T> = (value: T) => string;

export type $ToStringRecordFunction<T> = (value: T) => Record<string, string>;

type $TypeGuardFunction<T> = (value: unknown) => value is T;

type $ValidationFunction<SchemaT, ValueT> = (
  schema: SchemaT,
  value: ValueT,
) => Either<Error, ValueT>;

function $wrap_ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends { $identifier: () => IdentifierT },
>(
  _toRdfResourceFunction: $_ToRdfResourceFunction<IdentifierT, ObjectT>,
): $ToRdfResourceFunction<IdentifierT, ObjectT>;
function $wrap_ToRdfResourceFunction<
  _IdentifierT extends BlankNode,
  ObjectT extends object,
>(
  _toRdfResourceFunction: $_ToRdfResourceFunction<BlankNode, ObjectT>,
): $ToRdfResourceFunction<BlankNode, ObjectT>;
function $wrap_ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends object & { $identifier?: () => IdentifierT },
>(
  _toRdfResourceFunction: $_ToRdfResourceFunction<IdentifierT, ObjectT>,
): $ToRdfResourceFunction<IdentifierT, ObjectT> {
  return (object, options) => {
    let { graph, ignoreRdfType = false, resourceSet } = options ?? {};
    if (!resourceSet) {
      resourceSet = new ResourceSet({
        dataFactory: dataFactory,
        dataset: datasetFactory.dataset(),
      });
    }
    const resource = (
      object.$identifier
        ? resourceSet.resource(object.$identifier())
        : resourceSet.resource(dataFactory.blankNode())
    ) as Resource<IdentifierT>;
    _toRdfResourceFunction({
      graph,
      ignoreRdfType,
      object,
      resource,
      resourceSet,
    });
    return resource;
  };
}

const $xsd_int = dataFactory.namedNode("http://www.w3.org/2001/XMLSchema#int");

const $xsd_string = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#string",
);

export type FormStruct = {
  readonly $identifier: () => FormStruct.Identifier;

  /**
   * Empty string set
   */
  readonly emptyStringSetProperty: readonly string[];

  /**
   * Nested object
   */
  readonly nestedStructProperty: {
    readonly $identifier: () => $Identifier;

    /**
     * Required string
     */
    readonly requiredStringProperty: string;
  };

  /**
   * Non-empty string set
   */
  readonly nonEmptyStringSetProperty: readonly string[];

  /**
   * Optional string
   */
  readonly optionalStringProperty: Maybe<string>;

  /**
   * Required int
   */
  readonly requiredIntProperty: number;

  /**
   * Required string
   */
  readonly requiredStringProperty: string;
};

export namespace FormStruct {
  export const _toRdfResource: $_ToRdfResourceFunction<
    FormStruct.Identifier,
    FormStruct
  > = (parameters) => {
    parameters.resource.add(
      FormStruct.schema.properties.emptyStringSetProperty.path,
      parameters.object.emptyStringSetProperty.flatMap((item) => [
        $literalFactory.string(item),
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      FormStruct.schema.properties.nestedStructProperty.path,
      ((value, options) => [
        $wrap_ToRdfResourceFunction<
          $Identifier,
          {
            readonly $identifier: () => $Identifier;

            /**
             * Required string
             */
            readonly requiredStringProperty: string;
          }
        >(((parameters) => {
          parameters.resource.add(
            dataFactory.namedNode("http://example.com/requiredStringProperty"),
            [$literalFactory.string(parameters.object.requiredStringProperty)],
            parameters.graph,
          );
          return parameters.resource;
        }) satisfies $_ToRdfResourceFunction<
          $Identifier,
          {
            readonly $identifier: () => $Identifier;

            /**
             * Required string
             */
            readonly requiredStringProperty: string;
          }
        >)(value, { graph: options.graph, resourceSet: options.resourceSet })
          .identifier,
      ])(parameters.object.nestedStructProperty, {
        ignoreRdfType: parameters.ignoreRdfType,
        graph: parameters.graph,
        resource: parameters.resource,
        resourceSet: parameters.resourceSet,
        propertyPath: FormStruct.schema.properties.nestedStructProperty.path,
      }),
      parameters.graph,
    );
    parameters.resource.add(
      FormStruct.schema.properties.nonEmptyStringSetProperty.path,
      parameters.object.nonEmptyStringSetProperty.flatMap((item) => [
        $literalFactory.string(item),
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      FormStruct.schema.properties.optionalStringProperty.path,
      parameters.object.optionalStringProperty
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      FormStruct.schema.properties.requiredIntProperty.path,
      [$literalFactory.number(parameters.object.requiredIntProperty, $xsd_int)],
      parameters.graph,
    );
    parameters.resource.add(
      FormStruct.schema.properties.requiredStringProperty.path,
      [$literalFactory.string(parameters.object.requiredStringProperty)],
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<Pick<FormStruct, "$identifier">> = (
    _formStruct,
  ) => `FormStruct(${JSON.stringify(FormStruct.toStringRecord(_formStruct))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: FormStruct.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, FormStruct.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      $type: Right("FormStruct" as const),
      emptyStringSetProperty: $Set
        .fromJsScalar($identityFromJsFunction)(
          parameters.emptyStringSetProperty,
          {
            defaultNamespace: parameters.$defaultNamespace,
          },
        )
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            FormStruct.schema.properties.emptyStringSetProperty.type,
            value,
          ),
        ),
      nestedStructProperty: (<
        $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
      >(
        value: {
          readonly $identifier?:
            | (() => $Identifier)
            | BlankNode
            | NamedNode
            | (keyof $DefaultNamespaceT & string);
          readonly requiredStringProperty: string;
        },
        {
          defaultNamespace,
        }: { defaultNamespace: $DefaultNamespaceT | undefined },
      ) =>
        (
          ((parameters) =>
            $sequenceRecord({
              $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
                defaultNamespace: parameters.$defaultNamespace,
              }),
              requiredStringProperty: Either.of(
                parameters.requiredStringProperty,
              ),
            }).map((object) =>
              $monkeyPatchObject(object, {
                toJson: ((_object) =>
                  JSON.parse(
                    JSON.stringify({
                      "@id":
                        _object.$identifier().termType === "BlankNode"
                          ? `_:${_object.$identifier().value}`
                          : _object.$identifier().value,
                      requiredStringProperty: $Primitive.toJsonValue<string>(
                        _object.requiredStringProperty,
                      ),
                    }),
                  )) satisfies $ToJsonFunction<
                  {
                    readonly $identifier: () => $Identifier;

                    /**
                     * Required string
                     */
                    readonly requiredStringProperty: string;
                  },
                  { "@id": string; requiredStringProperty: string }
                >,
                $toString: ((_object) =>
                  JSON.stringify(
                    ((_object) =>
                      $compactRecord({
                        $identifier: _object.$identifier().toString(),
                      }))(_object),
                  )) satisfies $ToStringFunction<{
                  readonly $identifier: () => $Identifier;
                }>,
              }),
            )) satisfies <
            $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
          >(parameters: {
            readonly $defaultNamespace?: $DefaultNamespaceT;
            readonly $identifier?:
              | (() => $Identifier)
              | BlankNode
              | NamedNode
              | (keyof $DefaultNamespaceT & string);
            readonly requiredStringProperty: string;
          }) => Either<
            Error,
            {
              readonly $identifier: () => $Identifier;

              /**
               * Required string
               */
              readonly requiredStringProperty: string;
            }
          >
        )({ ...value, $defaultNamespace: defaultNamespace }))(
        parameters.nestedStructProperty,
        {
          defaultNamespace: parameters.$defaultNamespace,
        },
      ),
      nonEmptyStringSetProperty: $Set
        .fromJsScalar($identityFromJsFunction)(
          parameters.nonEmptyStringSetProperty,
          {
            defaultNamespace: parameters.$defaultNamespace,
          },
        )
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            FormStruct.schema.properties.nonEmptyStringSetProperty.type,
            value,
          ),
        ),
      optionalStringProperty: $Maybe
        .fromJs($identityFromJsFunction)(parameters.optionalStringProperty, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            FormStruct.schema.properties.optionalStringProperty.type,
            value,
          ),
        ),
      requiredIntProperty: Either.of(parameters.requiredIntProperty),
      requiredStringProperty: Either.of(parameters.requiredStringProperty),
    }).map((object) =>
      $monkeyPatchObject(object, {
        toJson: FormStruct.toJson,
        $toString: FormStruct.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => FormStruct.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly emptyStringSetProperty?: string | readonly string[];
    readonly nestedStructProperty: {
      readonly $identifier?:
        | (() => $Identifier)
        | BlankNode
        | NamedNode
        | (keyof $DefaultNamespaceT & string);
      readonly requiredStringProperty: string;
    };
    readonly nonEmptyStringSetProperty: string | readonly string[];
    readonly optionalStringProperty?: string | Maybe<string>;
    readonly requiredIntProperty: number;
    readonly requiredStringProperty: string;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: FormStruct.CreateParameters<$DefaultNamespaceT>,
  ) => FormStruct.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = FormStruct & { readonly $type: "FormStruct" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      FormStruct.is(value) &&
      "$type" in value &&
      value["$type"] === "FormStruct";
  }

  export const fromJson: $FromJsonFunction<
    FormStruct.Json,
    FormStruct.Discriminated,
    undefined
  > = (jsonObject, options = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.fromJsonString(jsonObject["@id"], {
        ...options,
        schema: FormStruct.schema.properties.$identifier.type,
      }),
      emptyStringSetProperty: $Array.fromJson($String.fromJsonString<string>)(
        jsonObject["emptyStringSetProperty"],
        {
          ...options,
          schema: FormStruct.schema.properties.emptyStringSetProperty.type,
        },
      ),
      nestedStructProperty: ((
        jsonObject,
        options: Parameters<
          $FromJsonFunction<
            { "@id": string; requiredStringProperty: string },
            {
              readonly $identifier: () => $Identifier;

              /**
               * Required string
               */
              readonly requiredStringProperty: string;
            },
            undefined
          >
        >[1] = {},
      ) =>
        $sequenceRecord({
          $identifier: $Identifier.fromJsonString(jsonObject["@id"], {
            ...options,
            schema: { kind: "Identifier" } as const,
          }),
          requiredStringProperty: $String.fromJsonString<string>(
            jsonObject["requiredStringProperty"],
            {
              ...options,
              schema: { datatype: $xsd_string, kind: "String" } as const,
            },
          ),
        }).chain(((parameters) =>
          $sequenceRecord({
            $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
              defaultNamespace: parameters.$defaultNamespace,
            }),
            requiredStringProperty: Either.of(
              parameters.requiredStringProperty,
            ),
          }).map((object) =>
            $monkeyPatchObject(object, {
              toJson: ((_object) =>
                JSON.parse(
                  JSON.stringify({
                    "@id":
                      _object.$identifier().termType === "BlankNode"
                        ? `_:${_object.$identifier().value}`
                        : _object.$identifier().value,
                    requiredStringProperty: $Primitive.toJsonValue<string>(
                      _object.requiredStringProperty,
                    ),
                  }),
                )) satisfies $ToJsonFunction<
                {
                  readonly $identifier: () => $Identifier;

                  /**
                   * Required string
                   */
                  readonly requiredStringProperty: string;
                },
                { "@id": string; requiredStringProperty: string }
              >,
              $toString: ((_object) =>
                JSON.stringify(
                  ((_object) =>
                    $compactRecord({
                      $identifier: _object.$identifier().toString(),
                    }))(_object),
                )) satisfies $ToStringFunction<{
                readonly $identifier: () => $Identifier;
              }>,
            }),
          )) satisfies <
          $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
        >(parameters: {
          readonly $defaultNamespace?: $DefaultNamespaceT;
          readonly $identifier?:
            | (() => $Identifier)
            | BlankNode
            | NamedNode
            | (keyof $DefaultNamespaceT & string);
          readonly requiredStringProperty: string;
        }) => Either<
          Error,
          {
            readonly $identifier: () => $Identifier;

            /**
             * Required string
             */
            readonly requiredStringProperty: string;
          }
        >))(jsonObject["nestedStructProperty"], {
        ...options,
        schema: FormStruct.schema.properties.nestedStructProperty.type,
      }),
      nonEmptyStringSetProperty: $Array.fromJson(
        $String.fromJsonString<string>,
      )(jsonObject["nonEmptyStringSetProperty"], {
        ...options,
        schema: FormStruct.schema.properties.nonEmptyStringSetProperty.type,
      }),
      optionalStringProperty: $Maybe.fromJsonValue(
        $String.fromJsonString<string>,
      )(jsonObject["optionalStringProperty"], {
        ...options,
        schema: FormStruct.schema.properties.optionalStringProperty.type,
      }),
      requiredIntProperty: $Int.fromJsonNumber<number>(
        jsonObject["requiredIntProperty"],
        {
          ...options,
          schema: FormStruct.schema.properties.requiredIntProperty.type,
        },
      ),
      requiredStringProperty: $String.fromJsonString<string>(
        jsonObject["requiredStringProperty"],
        {
          ...options,
          schema: FormStruct.schema.properties.requiredStringProperty.type,
        },
      ),
    }).chain(FormStruct.create);

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<FormStruct> = (
    value: unknown,
  ): value is FormStruct =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "emptyStringSetProperty" in value &&
    $Array.is($String.is)(value["emptyStringSetProperty"]) &&
    "nestedStructProperty" in value &&
    ((
      value: unknown,
    ): value is {
      readonly $identifier: () => $Identifier;

      /**
       * Required string
       */
      readonly requiredStringProperty: string;
    } =>
      typeof value === "object" &&
      value !== null &&
      "$identifier" in value &&
      typeof value["$identifier"] === "function" &&
      $Identifier.is(value["$identifier"]()) &&
      "requiredStringProperty" in value &&
      $String.is(value["requiredStringProperty"]))(
      value["nestedStructProperty"],
    ) &&
    "nonEmptyStringSetProperty" in value &&
    $Array.is($String.is)(value["nonEmptyStringSetProperty"]) &&
    "optionalStringProperty" in value &&
    $Maybe.is($String.is)(value["optionalStringProperty"]) &&
    "requiredIntProperty" in value &&
    $Int.isInt(value["requiredIntProperty"]) &&
    "requiredStringProperty" in value &&
    $String.is(value["requiredStringProperty"]);

  export type Json = {
    "@id": string;
    emptyStringSetProperty?: string[];
    nestedStructProperty: { "@id": string; requiredStringProperty: string };
    nonEmptyStringSetProperty: string[];
    optionalStringProperty?: string;
    requiredIntProperty: number;
    requiredStringProperty: string;
  };

  export namespace Json {
    export function parse(json: unknown): Either<Error, Json> {
      const jsonSafeParseResult = schema().safeParse(json);
      if (!jsonSafeParseResult.success) {
        return Left(jsonSafeParseResult.error);
      }
      return Right(jsonSafeParseResult.data);
    }

    export function schema() {
      return z.object({
        "@id": z
          .string()
          .min(1)
          .default(() => `_:${dataFactory.blankNode().value}`),
        emptyStringSetProperty: z
          .preprocess(
            (v) => (v === undefined ? v : Array.isArray(v) ? v : [v]),
            z.array(z.string()),
          )
          .optional()
          .meta({ title: "Empty string set" }),
        nestedStructProperty: z
          .object({
            "@id": z
              .string()
              .min(1)
              .default(() => `_:${dataFactory.blankNode().value}`),
            requiredStringProperty: z
              .string()
              .meta({ title: "Required string" }),
          })
          .meta({ title: "Nested object" }),
        nonEmptyStringSetProperty: z
          .preprocess(
            (v) => (v === undefined ? v : Array.isArray(v) ? v : [v]),
            z.array(z.string()).min(1),
          )
          .meta({ title: "Non-empty string set" }),
        optionalStringProperty: z
          .string()
          .optional()
          .meta({ title: "Optional string" }),
        requiredIntProperty: z.number().meta({ title: "Required int" }),
        requiredStringProperty: z.string().meta({ title: "Required string" }),
      }) satisfies z.ZodType<Json>;
    }

    export const uiSchema = (_options?: { scopePrefix?: string }): any => {
      return {
        elements: [
          {
            label: "Identifier",
            scope: `${_options?.scopePrefix ?? "#"}/properties/@id`,
            type: "Control",
          },
          {
            label: "Empty string set",
            scope: `${_options?.scopePrefix ?? "#"}/properties/emptyStringSetProperty`,
            type: "Control",
          },
          ((_options?: { scopePrefix?: string }): any => {
            return {
              elements: [
                {
                  label: "Identifier",
                  scope: `${_options?.scopePrefix ?? "#"}/properties/@id`,
                  type: "Control",
                },
                {
                  label: "Required string",
                  scope: `${_options?.scopePrefix ?? "#"}/properties/requiredStringProperty`,
                  type: "Control",
                },
              ],
              type: "Group",
            };
          })({ scopePrefix: _options?.scopePrefix ?? "#" }),
          {
            label: "Non-empty string set",
            scope: `${_options?.scopePrefix ?? "#"}/properties/nonEmptyStringSetProperty`,
            type: "Control",
          },
          {
            label: "Optional string",
            scope: `${_options?.scopePrefix ?? "#"}/properties/optionalStringProperty`,
            type: "Control",
          },
          {
            label: "Required int",
            scope: `${_options?.scopePrefix ?? "#"}/properties/requiredIntProperty`,
            type: "Control",
          },
          {
            label: "Required string",
            scope: `${_options?.scopePrefix ?? "#"}/properties/requiredStringProperty`,
            type: "Control",
          },
        ],
        type: "Group",
        label: "FormStruct",
      };
    };
  }

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      emptyStringSetProperty: {
        kind: "Shacl",
        labels: { unqualified: ["Empty string set"] },
        path: dataFactory.namedNode(
          "http://example.com/emptyStringSetProperty",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Set",
        } as const,
      } as const,
      nestedStructProperty: {
        kind: "Shacl",
        labels: { unqualified: ["Nested object"] },
        path: dataFactory.namedNode("http://example.com/nestedStructProperty"),
        type: {
          kind: "Object",
          properties: {
            $identifier: {
              kind: "Identifier",
              type: { kind: "Identifier" } as const,
            } as const,
            requiredStringProperty: {
              kind: "Shacl",
              labels: { unqualified: ["Required string"] },
              path: dataFactory.namedNode(
                "http://example.com/requiredStringProperty",
              ),
              type: { datatype: $xsd_string, kind: "String" } as const,
            } as const,
          },
        } as const,
      } as const,
      nonEmptyStringSetProperty: {
        kind: "Shacl",
        labels: { unqualified: ["Non-empty string set"] },
        path: dataFactory.namedNode(
          "http://example.com/nonEmptyStringSetProperty",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Set",
          minCount: 1,
        } as const,
      } as const,
      optionalStringProperty: {
        kind: "Shacl",
        labels: { unqualified: ["Optional string"] },
        path: dataFactory.namedNode(
          "http://example.com/optionalStringProperty",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      requiredIntProperty: {
        kind: "Shacl",
        labels: { unqualified: ["Required int"] },
        path: dataFactory.namedNode("http://example.com/requiredIntProperty"),
        type: { datatype: $xsd_int, kind: "Int" } as const,
      } as const,
      requiredStringProperty: {
        kind: "Shacl",
        labels: { unqualified: ["Required string"] },
        path: dataFactory.namedNode(
          "http://example.com/requiredStringProperty",
        ),
        type: { datatype: $xsd_string, kind: "String" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toJson: $ToJsonFunction<FormStruct, FormStruct.Json> = (
    _formStruct,
  ) =>
    JSON.parse(
      JSON.stringify({
        "@id":
          _formStruct.$identifier().termType === "BlankNode"
            ? `_:${_formStruct.$identifier().value}`
            : _formStruct.$identifier().value,
        emptyStringSetProperty: $Array.toJson($Primitive.toJsonValue<string>)(
          _formStruct.emptyStringSetProperty,
        ),
        nestedStructProperty: ((_object) =>
          JSON.parse(
            JSON.stringify({
              "@id":
                _object.$identifier().termType === "BlankNode"
                  ? `_:${_object.$identifier().value}`
                  : _object.$identifier().value,
              requiredStringProperty: $Primitive.toJsonValue<string>(
                _object.requiredStringProperty,
              ),
            }),
          ))(_formStruct.nestedStructProperty),
        nonEmptyStringSetProperty: $NonEmptyArray.toJson(
          $Primitive.toJsonValue<string>,
        )(_formStruct.nonEmptyStringSetProperty),
        optionalStringProperty: $Maybe.toJsonValue(
          $Primitive.toJsonValue<string>,
        )(_formStruct.optionalStringProperty),
        requiredIntProperty: $Primitive.toJsonValue<number>(
          _formStruct.requiredIntProperty,
        ),
        requiredStringProperty: $Primitive.toJsonValue<string>(
          _formStruct.requiredStringProperty,
        ),
      }),
    );

  export const toRdfResource: $ToRdfResourceFunction<
    FormStruct.Identifier,
    FormStruct
  > = $wrap_ToRdfResourceFunction<FormStruct.Identifier, FormStruct>(
    FormStruct._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    FormStruct,
    BlankNode | NamedNode
  > = (value, options) => [
    FormStruct.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<FormStruct, "$identifier">
  > = (_formStruct) =>
    $compactRecord({ $identifier: _formStruct.$identifier().toString() });
}

export type $Object = FormStruct.Discriminated;

export namespace $Object {
  export function isFormStruct(
    object: $Object,
  ): object is FormStruct.Discriminated {
    return object.$type === "FormStruct";
  }

  export const toJson = FormStruct.toJson;

  export const toRdfResource = FormStruct.toRdfResource;

  export const $toString = FormStruct.$toString;
}
