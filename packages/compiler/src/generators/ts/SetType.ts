import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";

import { AbstractCollectionType } from "./AbstractCollectionType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { InlineCallable } from "./InlineCallable.js";
import { SchemaObject } from "./SchemaObject.js";
import type { Snippet } from "./Snippet.js";
import { type Code, code, joinCode } from "./ts-poet-wrapper.js";

export class SetType<
  ItemTypeT extends SetType.ItemType,
> extends AbstractCollectionType<ItemTypeT> {
  override readonly graphqlArgs: AbstractCollectionType<ItemTypeT>["graphqlArgs"] =
    Maybe.empty();
  override readonly jsTypes = [
    { instanceof: "Array", typeof: "object" },
  ] as const;
  override readonly kind = "Set";
  readonly minCount: bigint;

  constructor({
    minCount,
    ...superParameters
  }: {
    minCount: bigint;
  } & ConstructorParameters<typeof AbstractCollectionType<ItemTypeT>>[0]) {
    super(superParameters);
    this.minCount = minCount;
    invariant(this.minCount >= 0n, "immutable set minCount must be >= 0");
    if (this._mutable) {
      invariant(this.minCount === 0n, "mutable set minCount must be 0");
    }
  }

  @Memoize()
  override get jsonValueType(): AbstractCollectionType<ItemTypeT>["jsonValueType"] {
    return this.jsonTypeFactory.createJsonArrayType(
      this.itemType.jsonValueType,
      {
        minCount: this.minCount,
        name: this.name.map((name) => [name, "Json"]).extract(),
      },
    );
  }

  @Memoize()
  override get fromJsFunction(): Maybe<AbstractCollectionType.FromJsFunction> {
    const itemFromJsFunction = this.itemType.fromJsFunction.orDefault(
      this.itemFromJsFunctionDefault,
    );

    let fromJsFunction: Snippet;
    const sourceTypes: AbstractCollectionType.FromJsFunction["sourceTypes"] =
      [];

    if (
      itemFromJsFunction.sourceTypes.some(
        (sourceType) =>
          sourceType.jsType.typeof === "object" &&
          sourceType.jsType.instanceof === "Array",
      )
    ) {
      // Convert from an array
      fromJsFunction = this._mutable
        ? this.reusables.snippets.MutableSet_fromJsArray
        : this.reusables.snippets.Set_fromJsArray;
    } else {
      fromJsFunction = this._mutable
        ? this.reusables.snippets.MutableSet_fromJsScalar
        : this.reusables.snippets.Set_fromJsScalar;
      // Convert from a single item
      sourceTypes.push(...itemFromJsFunction.sourceTypes);
    }

    // Convert from an array of items
    sourceTypes.push({
      expression: code`readonly (${joinCode(
        itemFromJsFunction.sourceTypes.map(
          (itemSourceType) => code`${itemSourceType.expression}`,
        ),
        { on: " | " },
      )})[]`,
      jsType: { instanceof: "Array", typeof: "object" },
    });

    // Convert from undefined to an empty array
    if (this.minCount === 0n) {
      sourceTypes.push({
        expression: code`undefined`,
        jsType: { typeof: "undefined" },
      });
    }

    return Maybe.of({
      code: code`${fromJsFunction}(${itemFromJsFunction.code})`,
      sourceTypes,
    });
  }

  override get jsonObjectType(): AbstractCollectionType<ItemTypeT>["jsonObjectType"] {
    throw new Error("should never be called");
  }

  @Memoize()
  override get fromJsonValueFunction(): AbstractCollectionType<ItemTypeT>["fromJsonValueFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Array_fromJson}(${this.itemType.fromJsonValueFunction.annotatedUsage})`,
    );
  }

  override get fromJsonObjectFunction(): AbstractCollectionType<ItemTypeT>["fromJsonObjectFunction"] {
    throw new Error("should never be called");
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return new InlineCallable(
      code`${this._mutable ? this.reusables.snippets.MutableSet_fromRdfResourceValues : this.reusables.snippets.Set_fromRdfResourceValues}<${this.itemType.expression}, ${this.itemType.schema.type.expression}>(${this.itemType.fromRdfResourceValuesFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  override get toJsonValueFunction(): AbstractCollectionType<ItemTypeT>["toJsonValueFunction"] {
    return new BuiltinCallable(
      code`${this.minCount > 0n ? this.reusables.snippets.NonEmptyArray_toJson : this.reusables.snippets.Array_toJson}(${this.itemType.toJsonValueFunction.annotatedUsage})`,
    );
  }

  override get toJsonObjectFunction(): AbstractCollectionType<ItemTypeT>["toJsonObjectFunction"] {
    throw new Error("should never be called");
  }

  override get toRdfResourceValueTypes(): AbstractCollectionType<ItemTypeT>["toRdfResourceValueTypes"] {
    return this.itemType.toRdfResourceValueTypes;
  }

  @Memoize()
  override get valueSparqlConstructTriplesFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Set_sparqlConstructTriples}<${this.itemType.filterType}, ${this.itemType.schema.type.expression}>(${this.itemType.valueSparqlConstructTriplesFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  override get valueSparqlWherePatternsFunction(): Callable {
    return new InlineCallable(
      code`${this.reusables.snippets.Set_sparqlWherePatterns}<${this.itemType.filterType}, ${this.itemType.schema.type.expression}>(${this.itemType.valueSparqlWherePatternsFunction.unannotatedUsage})`,
    );
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.BuiltinType> {
    if (this.minCount > 0n) {
      return new SchemaObject({
        properties: {
          ...super.schema.properties,
          minCount: code`minCount: ${Number(this.minCount)}`,
        },
        type: super.schema.type,
        variable: super.schema.variable,
      });
    } else {
      return super.schema;
    }
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<
    AbstractCollectionType<ItemTypeT>["toRdfResourceValuesExpression"]
  >[0]): Code {
    return code`${variables.value}.flatMap((item) => ${this.itemType.toRdfResourceValuesExpression(
      {
        variables: { ...variables, value: code`item` },
      },
    )})`;
  }

  override toStringExpression({
    variables,
  }: Parameters<
    AbstractCollectionType<ItemTypeT>["toStringExpression"]
  >[0]): Code {
    return code`(${variables.value}.length > 0 ? \`[\${${variables.value}.map(item => (${this.itemType.toStringExpression({ variables: { value: code`item` } })}))}]\` : undefined)`;
  }
}

export namespace SetType {
  export type ItemType = AbstractCollectionType.ItemType;
  export const isItemType = AbstractCollectionType.isItemType;
}
