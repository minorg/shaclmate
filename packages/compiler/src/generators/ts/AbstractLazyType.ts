import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";

import { AbstractBuiltinType } from "./AbstractBuiltinType.js";
import type { Callable } from "./Callable.js";
import { InlineCallable } from "./InlineCallable.js";
import type { ObjectDiscriminatedUnionType } from "./ObjectDiscriminatedUnionType.js";
import type { ObjectType } from "./ObjectType.js";
import type { OptionType } from "./OptionType.js";
import { SchemaObject } from "./SchemaObject.js";
import type { SetType } from "./SetType.js";
import { type Code, code, joinCode } from "./ts-poet-wrapper.js";

export abstract class AbstractLazyType<
  PartialTypeT extends AbstractLazyType.PartialTypeConstraint,
  ResolveTypeT extends AbstractLazyType.ResolveTypeConstraint,
> extends AbstractBuiltinType {
  protected abstract readonly partialItemType: AbstractLazyType.ItemTypeConstraint;
  protected abstract readonly resolveItemType: AbstractLazyType.ItemTypeConstraint;
  protected abstract readonly runtimeClass: {
    readonly name: Code;
    readonly partialPropertyName: string;
    readonly rawName: Code;
  };

  override readonly discriminatedType: AbstractBuiltinType["discriminatedType"] =
    Maybe.empty();
  abstract override readonly kind: "Lazy" | "LazyOption" | "LazySet";
  override readonly mutable = false;
  readonly partialType: PartialTypeT;
  readonly resolveType: ResolveTypeT;
  override readonly validationFunction: AbstractBuiltinType["validationFunction"] =
    Maybe.empty();

  constructor({
    partialType,
    resolveType,
    ...superParameters
  }: {
    partialType: PartialTypeT;
    resolveType: ResolveTypeT;
  } & ConstructorParameters<typeof AbstractBuiltinType>[0]) {
    super(superParameters);
    this.partialType = partialType;
    this.resolveType = resolveType;
  }

  @Memoize()
  override get equalsFunction(): Callable {
    return new InlineCallable(
      code`(left, right) => ${this.partialType.equalsFunction.annotatedUsage}(left.${this.runtimeClass.partialPropertyName}, right.${this.runtimeClass.partialPropertyName})`,
      {
        type: code`${this.reusables.snippets.EqualsFunction}<${this.expression}>`,
      },
    );
  }

  @Memoize()
  get filterFunction(): Callable {
    return new InlineCallable(
      code`(filter, value) => ${this.partialType.filterFunction.annotatedUsage}(filter, value.${this.runtimeClass.partialPropertyName})`,
      {
        type: code`${this.reusables.snippets.FilterFunction}<${this.filterType}, ${this.expression}>`,
      },
    );
  }

  get filterType(): Code {
    return this.partialType.filterType;
  }

  override get fromJsonObjectFunction(): AbstractBuiltinType["fromJsonObjectFunction"] {
    return new InlineCallable(
      code`(jsonObject, fromJsonObjectOptions) => ${this.partialType.fromJsonObjectFunction.annotatedUsage}(jsonObject, { ...fromJsonObjectOptions, schema: fromJsonObjectOptions.schema.partialType })
        .map(${this.runtimeClass.partialPropertyName} => new ${this.runtimeClass.name}({ ${this.runtimeClass.partialPropertyName}, resolver: ${this.resolverFunctionExpression({ variables: { factoryFunctionOptions: code`fromJsonObjectOptions` } })} }))`,
      {
        type: code`${this.reusables.snippets.FromJsonFunction}<${this.jsonObjectType.expression}, ${this.expression}, ${this.schema.expression}>`,
      },
    );
  }

  override get fromJsonValueFunction(): AbstractBuiltinType["fromJsonValueFunction"] {
    return new InlineCallable(
      code`(jsonValue, fromJsonValueOptions) => ${this.partialType.fromJsonValueFunction.annotatedUsage}(jsonValue, { ...fromJsonValueOptions, schema: fromJsonValueOptions.schema.partialType })
        .map(${this.runtimeClass.partialPropertyName} => new ${this.runtimeClass.name}({ ${this.runtimeClass.partialPropertyName}, resolver: ${this.resolverFunctionExpression({ variables: { factoryFunctionOptions: code`fromJsonValueOptions` } })} }))`,
      {
        type: code`${this.reusables.snippets.FromJsonFunction}<${this.jsonValueType.expression}, ${this.expression}, ${this.schema.expression}>`,
      },
    );
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return new InlineCallable(
      code`\
  (values, fromRdfResourceValuesOptions) =>
    ${this.partialType.fromRdfResourceValuesFunction.annotatedUsage}(values, { ...fromRdfResourceValuesOptions, schema: fromRdfResourceValuesOptions.schema.partialType })
      .map(values => values.map(${this.runtimeClass.partialPropertyName} => new ${this.runtimeClass.name}({ ${this.runtimeClass.partialPropertyName}, resolver: ${this.resolverFunctionExpression({ variables: { factoryFunctionOptions: code`fromRdfResourceValuesOptions` } })} })))`,
      {
        type: code`${this.reusables.snippets.FromRdfResourceValuesFunction}<${this.expression}, ${this.schema.type.expression}>`,
      },
    );
  }

  override get graphqlType(): AbstractBuiltinType.GraphqlType {
    return this.resolveType.graphqlType;
  }

  @Memoize()
  override get hashFunction(): Callable {
    return new InlineCallable(
      code`(hasher, value) => ${this.partialType.hashFunction.annotatedUsage}(hasher, value.${this.runtimeClass.partialPropertyName})`,
    );
  }

  override get inlineExpression(): Code {
    return this.runtimeClass.name;
  }

  @Memoize()
  override get jsTypes(): readonly AbstractBuiltinType.JsType[] {
    return [
      {
        className: this.runtimeClass.rawName,
        instanceof: "class",
        typeof: "object",
      },
    ];
  }

  get jsonObjectType(): AbstractBuiltinType["jsonObjectType"] {
    return this.partialType.jsonObjectType;
  }

  get jsonValueType(): AbstractBuiltinType["jsonValueType"] {
    return this.partialType.jsonValueType;
  }

  get recursive(): boolean {
    return this.partialType.recursive;
  }

  get referencesNamedType(): boolean {
    return this.partialType.referencesNamedType;
  }

  @Memoize()
  override get schema(): SchemaObject<
    SchemaObject.AbstractType | SchemaObject.BuiltinType
  > {
    return new SchemaObject({
      properties: {
        ...super.schema.properties,
        partialType: code`get partialType() { return ${this.partialType.schema.expression}; }`,
      },
      type: new SchemaObject.BuiltinType(
        code`${this.reusables.snippets.LazySchema}<${this.partialType.schema.type.expression}>`,
      ),
      variable: super.schema.variable,
    });
  }

  override get toJsonObjectFunction(): AbstractBuiltinType["toJsonObjectFunction"] {
    return new InlineCallable(
      code`(value) => ${this.partialType.toJsonObjectFunction.unannotatedUsage}(value.${this.runtimeClass.partialPropertyName})`,
      {
        type: code`${this.reusables.snippets.ToJsonFunction}<${this.expression}, ${this.jsonValueType.expression}>`,
      },
    );
  }

  override get toJsonValueFunction(): AbstractBuiltinType["toJsonValueFunction"] {
    return new InlineCallable(
      code`(value) => ${this.partialType.toJsonValueFunction.unannotatedUsage}(value.${this.runtimeClass.partialPropertyName})`,
      {
        type: code`${this.reusables.snippets.ToJsonFunction}<${this.expression}, ${this.jsonValueType.expression}>`,
      },
    );
  }

  get toRdfResourceValueTypes(): AbstractBuiltinType["toRdfResourceValueTypes"] {
    return this.partialType.toRdfResourceValueTypes;
  }

  @Memoize()
  override get typeGuardFunction(): Callable {
    return new InlineCallable(
      code`(value): value is ${this.expression} => value instanceof ${this.runtimeClass.rawName} && ${this.partialType.typeGuardFunction.unannotatedUsage}(value.${this.runtimeClass.partialPropertyName})`,
      {
        type: code`${this.reusables.snippets.TypeGuardFunction}<${this.expression}>`,
      },
    );
  }

  @Memoize()
  override get valueSparqlConstructTriplesFunction(): Callable {
    return new InlineCallable(
      code`(({ schema, ...otherParameters }) => ${this.partialType.valueSparqlConstructTriplesFunction.annotatedUsage}({ ...otherParameters, schema: schema.partialType }))`,
      {
        type: code`${this.reusables.snippets.ValueSparqlConstructTriplesFunction}<${this.filterType}, ${this.schema.type.expression}>`,
      },
    );
  }

  @Memoize()
  override get valueSparqlWherePatternsFunction(): Callable {
    return new InlineCallable(
      code`(({ schema, ...otherParameters }) => ${this.partialType.valueSparqlWherePatternsFunction.annotatedUsage}({ ...otherParameters, schema: schema.partialType }))`,
      {
        type: code`${this.reusables.snippets.ValueSparqlWherePatternsFunction}<${this.filterType}, ${this.schema.type.expression}>`,
      },
    );
  }

  override toLoggableExpression({
    variables,
  }: Parameters<AbstractBuiltinType["toLoggableExpression"]>[0]): Code {
    return this.partialType.toLoggableExpression({
      variables: {
        value: code`${variables.value}.${this.runtimeClass.partialPropertyName}`,
      },
    });
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<
    AbstractBuiltinType["toRdfResourceValuesExpression"]
  >[0]): Code {
    return this.partialType.toRdfResourceValuesExpression({
      variables: {
        ...variables,
        value: code`${variables.value}.${this.runtimeClass.partialPropertyName}`,
      },
    });
  }

  override toStringExpression({
    variables,
  }: Parameters<AbstractBuiltinType["toStringExpression"]>[0]): Code {
    return this.partialType.toStringExpression({
      variables: {
        value: code`${variables.value}.${this.runtimeClass.partialPropertyName}`,
      },
    });
  }

  protected abstract objectSetResolveExpression(parameters: {
    variables: { objectSets: Code; partial: Code; resolverOptions: Code };
  }): Code;

  protected resolveToPartialFunction<
    ObjectTypeT extends AbstractLazyType.ItemTypeConstraint,
  >({
    partialType,
    resolveType,
  }: {
    partialType: ObjectTypeT;
    resolveType: ObjectTypeT;
  }): Code {
    if (partialType.kind === "Object") {
      return code`${partialType.name.unsafeCoerce()}.createUnsafe`;
    }

    invariant(partialType.kind === "ObjectDiscriminatedUnion");
    invariant(resolveType.kind === "ObjectDiscriminatedUnion");

    invariant(partialType.members.length === resolveType.members.length);

    const caseBlocks = resolveType.members.map(
      ({ discriminantValues }, memberI) => {
        return code`${discriminantValues.map((discriminantPropertyValue) => `case "${discriminantPropertyValue}":`).join("\n")} return ${partialType.members[memberI].type.name.unsafeCoerce()}.createUnsafe(resolved);`;
      },
    );

    caseBlocks.push(
      code`default: resolved satisfies never; throw new Error("unrecognized type");`,
    );

    return code`((resolved: ${resolveType.expression}) => { switch (resolved.${resolveType.discriminatedType.unsafeCoerce().discriminantProperty.name}) { ${joinCode(caseBlocks)} } })`;
  }

  protected resolvedObjectDiscriminatedUnionTypeToPartialObjectDiscriminatedUnionTypeConversion({
    resolvedObjectDiscriminatedUnionType,
    partialObjectDiscriminatedUnionType,
    variables,
  }: {
    resolvedObjectDiscriminatedUnionType: ObjectDiscriminatedUnionType;
    partialObjectDiscriminatedUnionType: ObjectDiscriminatedUnionType;
    variables: { resolvedObjectDiscriminatedUnion: Code };
  }) {
    invariant(
      resolvedObjectDiscriminatedUnionType.members.length ===
        partialObjectDiscriminatedUnionType.members.length,
    );

    const caseBlocks = resolvedObjectDiscriminatedUnionType.members.map(
      ({ discriminantValues }, memberI) => {
        return code`${discriminantValues.map((discriminantPropertyValue) => `case "${discriminantPropertyValue}":`).join("\n")} return ${partialObjectDiscriminatedUnionType.members[memberI].type.name.unsafeCoerce()}.create(${variables.resolvedObjectDiscriminatedUnion});`;
      },
    );
    caseBlocks.push(
      code`default: ${variables.resolvedObjectDiscriminatedUnion} satisfies never; throw new Error("unrecognized type");`,
    );
    return code`switch (${variables.resolvedObjectDiscriminatedUnion}.${resolvedObjectDiscriminatedUnionType.discriminatedType.unsafeCoerce().discriminantProperty.name}) { ${joinCode(caseBlocks)} }`;
  }

  protected resolverFunctionExpression({
    variables,
  }: {
    variables: { factoryFunctionOptions: Code };
  }): Code {
    if (!this.configuration.features.has("ObjectSet")) {
      return code`${this.reusables.snippets.missingResolver}`;
    }
    return code`\
(partial, resolverOptions) => {
  const objectSets = ${variables.factoryFunctionOptions}?.objectSets;
  if (!objectSets) {
    return ${this.reusables.snippets.missingResolver}();
  }
  return ${this.objectSetResolveExpression({ variables: { objectSets: code`objectSets`, partial: code`partial`, resolverOptions: code`resolverOptions` } })};
}`;
  }
}

export namespace AbstractLazyType {
  export type ItemTypeConstraint = ObjectType | ObjectDiscriminatedUnionType;
  export type PartialTypeConstraint =
    | ItemTypeConstraint
    | OptionType<ItemTypeConstraint>
    | SetType<ItemTypeConstraint>;
  export type ResolveTypeConstraint = PartialTypeConstraint;

  export type FromJsFunction = AbstractBuiltinType.FromJsFunction;
  export type DiscriminatedType = AbstractBuiltinType.DiscriminatedType;
  export const GraphqlType = AbstractBuiltinType.GraphqlType;
  export type GraphqlType = AbstractBuiltinType.GraphqlType;
  export type JsonType = AbstractBuiltinType.JsonType;
}
