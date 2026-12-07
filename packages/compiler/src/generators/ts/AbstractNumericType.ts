import { Memoize } from "typescript-memoize";

import { AbstractPrimitiveType } from "./AbstractPrimitiveType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { SchemaObject } from "./SchemaObject.js";
import { type Code, code } from "./ts-poet-wrapper.js";

/**
 * Abstract base class for TypeScript numeric types (bigint | number).
 */
export abstract class AbstractNumericType<
  ValueT extends bigint | number,
> extends AbstractPrimitiveType<ValueT> {
  override readonly hashFunction = new BuiltinCallable(
    this.reusables.snippets.Numeric_hash,
  );
  abstract override readonly kind: "BigInt" | "Float" | "Int";

  @Memoize()
  override get filterFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Numeric_filter_}<${this.expression}>`,
    );
  }

  @Memoize()
  override get filterType(): Code {
    return code`${this.reusables.snippets.Numeric_Filter}<${this.expression}>`;
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.BuiltinType> {
    return new SchemaObject({
      properties: super.schema.properties,
      type: new SchemaObject.BuiltinType(
        code`${this.reusables.snippets.Numeric_Schema}<${this.expression}>`,
      ),
      variable: super.schema.variable,
    });
  }

  @Memoize()
  override get valueSparqlWherePatternsFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Numeric_sparqlWherePatterns}<${this.expression}>`,
    );
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<
    AbstractPrimitiveType<string>["toRdfResourceValuesExpression"]
  >[0]): Code {
    return code`[${this.reusables.snippets.literalFactory}.${this.jsTypes[0].typeof}(${variables.value}, ${this.rdfjsTermExpression(this.datatype)})]`;
  }
}

export namespace AbstractNumericType {
  export type FromJsFunction = AbstractPrimitiveType.FromJsFunction;
  export type JsonType = AbstractPrimitiveType.JsonType;
}
