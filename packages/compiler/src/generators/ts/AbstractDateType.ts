import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";

import { AbstractTypedLiteralType } from "./AbstractTypedLiteralType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import { SchemaObject } from "./SchemaObject.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export abstract class AbstractDateType extends AbstractTypedLiteralType<Date> {
  protected override readonly inlineExpression = code`Date`;
  protected abstract readonly jsonStringFormat: "date" | "datetime";

  /**
   * Date has no fromJsFunction to avoid source type overlap with other types (e.g., string).
   */
  override readonly fromJsFunction: Maybe<AbstractTypedLiteralType.FromJsFunction> =
    Maybe.empty();
  override readonly equalsFunction = new BuiltinCallable(
    this.reusables.snippets.Date_equals,
  );
  override readonly filterFunction = new BuiltinCallable(
    this.reusables.snippets.Date_filter_,
  );
  override readonly filterType = code`${this.reusables.snippets.Date_Filter}`;
  override readonly fromJsonValueFunction = new BuiltinCallable(
    this.reusables.snippets.Date_fromJsonString,
  );
  override readonly jsTypes = [
    {
      instanceof: "Date",
      typeof: "object",
    },
  ] as const;
  override readonly typeGuardFunction = new BuiltinCallable(
    this.reusables.snippets.Date_isDate,
  );
  override readonly valueSparqlWherePatternsFunction = new BuiltinCallable(
    this.reusables.snippets.Date_sparqlWherePatterns,
  );

  @Memoize()
  override get jsonValueType(): AbstractTypedLiteralType.JsonType {
    return this.jsonTypeFactory.createJsonStringType({
      format: this.jsonStringFormat,
    });
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.BuiltinType> {
    return new SchemaObject({
      properties: super.schema.properties,
      type: new SchemaObject.BuiltinType(this.reusables.snippets.Date_Schema),
      variable: super.schema.variable,
    });
  }

  override toLoggableExpression({
    variables,
  }: Parameters<
    AbstractTypedLiteralType<Date>["toLoggableExpression"]
  >[0]): Code {
    return code`${variables.value}.toISOString()`;
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<
    AbstractTypedLiteralType<Date>["toRdfResourceValuesExpression"]
  >[0]): Code {
    return code`[${this.reusables.snippets.literalFactory}.date(${variables.value}, ${this.rdfjsTermExpression(this.datatype)})]`;
  }
}

export namespace AbstractDateType {
  export type FromJsFunction = AbstractTypedLiteralType.FromJsFunction;
}
