import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";

import { AbstractContainerType } from "./AbstractContainerType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { codeEquals } from "./codeEquals.js";
import { InlineCallable } from "./InlineCallable.js";
import { SchemaObject } from "./SchemaObject.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export class OptionType<
  ItemTypeT extends OptionType.ItemType,
> extends AbstractContainerType<ItemTypeT> {
  override readonly graphqlArgs: AbstractContainerType<ItemTypeT>["graphqlArgs"] =
    Maybe.empty();
  override readonly jsTypes = [
    { instanceof: "Maybe", typeof: "object" },
  ] as const;
  override readonly kind = "Option";

  override get jsonValueType(): AbstractContainerType<ItemTypeT>["jsonValueType"] {
    return this.itemType.jsonValueType;
  }

  @Memoize()
  override get fromJsFunction(): Maybe<AbstractContainerType.FromJsFunction> {
    const itemFromJsFunction = this.itemType.fromJsFunction.orDefault(
      this.itemFromJsFunctionDefault,
    );
    return Maybe.of({
      code: code`${this.reusables.snippets.Maybe_fromJs}(${itemFromJsFunction.code})`,
      sourceTypes: (
        itemFromJsFunction.sourceTypes as AbstractContainerType.FromJsFunction["sourceTypes"]
      ).concat(
        {
          expression: this.expression,
          jsType: { instanceof: "Maybe", typeof: "object" },
        },
        {
          expression: code`undefined`,
          jsType: { typeof: "undefined" },
        },
      ),
    });
  }

  @Memoize()
  override get equalsFunction(): Callable {
    return new InlineCallable(
      code`((left, right) => ${this.reusables.snippets.Maybe_equals}(left, right, ${this.itemType.equalsFunction.annotatedUsage}))`,
    );
  }

  override get jsonObjectType(): AbstractContainerType<ItemTypeT>["jsonObjectType"] {
    return this.itemType.jsonObjectType;
  }

  @Memoize()
  override get filterFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Maybe_filter_}<${this.itemType.expression}, ${this.itemType.filterType}>(${this.itemType.filterFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  override get filterType(): Code {
    return code`${this.reusables.snippets.Maybe_Filter}<${this.itemType.filterType}>`;
  }

  @Memoize()
  override get fromJsonValueFunction(): AbstractContainerType<ItemTypeT>["fromJsonValueFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Maybe_fromJsonValue}(${this.itemType.fromJsonValueFunction.annotatedUsage})`,
    );
  }

  @Memoize()
  override get fromJsonObjectFunction(): AbstractContainerType<ItemTypeT>["fromJsonObjectFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Maybe_fromJsonObject}(${this.itemType.fromJsonObjectFunction.annotatedUsage})`,
    );
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Maybe_fromRdfResourceValues}<${this.itemType.expression}, ${this.itemType.schema.type.expression}>(${this.itemType.fromRdfResourceValuesFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  override get graphqlType(): AbstractContainerType.GraphqlType {
    invariant(!this.itemType.graphqlType.nullable);
    return new AbstractContainerType.GraphqlType(
      this.itemType.graphqlType.expression,
      this.reusables,
      {
        nullable: true,
      },
    );
  }

  @Memoize()
  override get hashFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Maybe_hash}(${this.itemType.hashFunction.annotatedUsage})`,
    );
  }

  @Memoize()
  override get typeGuardFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Maybe_isMaybeOf}(${this.itemType.typeGuardFunction.annotatedUsage})`,
    );
  }

  override get mutable(): boolean {
    return this.itemType.mutable;
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.BuiltinType> {
    return new SchemaObject({
      properties: super.schema.properties,
      type: new SchemaObject.BuiltinType(
        code`${this.reusables.snippets.Maybe_Schema}<${this.itemType.schema.type.expression}>`,
      ),
      variable: super.schema.variable,
    });
  }

  @Memoize()
  override get toJsonValueFunction(): AbstractContainerType<ItemTypeT>["toJsonValueFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Maybe_toJsonValue}(${this.itemType.toJsonValueFunction.annotatedUsage})`,
    );
  }

  @Memoize()
  override get toJsonObjectFunction(): AbstractContainerType<ItemTypeT>["toJsonObjectFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Maybe_toJsonObject}(${this.itemType.toJsonObjectFunction.annotatedUsage})`,
    );
  }

  override get toRdfResourceValueTypes(): AbstractContainerType<ItemTypeT>["toRdfResourceValueTypes"] {
    return this.itemType.toRdfResourceValueTypes;
  }

  @Memoize()
  override get validationFunction(): Maybe<Callable> {
    return Maybe.of(
      new InlineCallable(
        code`${this.reusables.snippets.Maybe_validate}(${this.itemType.validationFunction
          .map((_) => _.annotatedUsage)
          .orDefault(this.itemValidationFunctionDefault.annotatedUsage)})`,
      ),
    );
  }

  @Memoize()
  override get valueSparqlConstructTriplesFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Maybe_sparqlConstructTriples}<${this.itemType.filterType}, ${this.itemType.schema.type.expression}>(${this.itemType.valueSparqlConstructTriplesFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  override get valueSparqlWherePatternsFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Maybe_sparqlWherePatterns}<${this.itemType.filterType}, ${this.itemType.schema.type.expression}>(${this.itemType.valueSparqlWherePatternsFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  @Memoize()
  protected override get inlineExpression(): Code {
    return code`${this.reusables.imports.Maybe}<${this.itemType.expression}>`;
  }

  override graphqlResolveExpression(
    parameters: Parameters<
      AbstractContainerType<ItemTypeT>["graphqlResolveExpression"]
    >[0],
  ): Code {
    return code`${this.itemType.graphqlResolveExpression(parameters)}.extractNullable()`;
  }

  override toLoggableExpression({
    variables,
  }: Parameters<
    AbstractContainerType<ItemTypeT>["toLoggableExpression"]
  >[0]): Code {
    return code`${variables.value}.map(item => (${this.itemType.toLoggableExpression({ variables: { value: code`item` } })})).extract()`;
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<
    AbstractContainerType<ItemTypeT>["toRdfResourceValuesExpression"]
  >[0]): Code {
    const itemTypeToRdfExpression = this.itemType.toRdfResourceValuesExpression(
      {
        variables: { ...variables, value: code`value` },
      },
    );
    let toRdfExpression = code`${variables.value}.toList()`;
    if (!codeEquals(itemTypeToRdfExpression, code`[value]`)) {
      toRdfExpression = code`${toRdfExpression}.flatMap((value) => ${itemTypeToRdfExpression})`;
    }
    return toRdfExpression;
  }

  override toStringExpression({
    variables,
  }: Parameters<
    AbstractContainerType<ItemTypeT>["toStringExpression"]
  >[0]): Code {
    return code`${variables.value}.map(item => (${this.itemType.toStringExpression({ variables: { value: code`item` } })})).extract()`;
  }
}

export namespace OptionType {
  export type ItemType = AbstractContainerType.ItemType;
  export const isItemType = AbstractContainerType.isItemType;
}
