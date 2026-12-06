import type { Literal } from "@rdfjs/types";
import { LiteralDecoder } from "@rdfx/literal";

import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";

import { AbstractPrimitiveType } from "./AbstractPrimitiveType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { SchemaObject } from "./SchemaObject.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export class BooleanType extends AbstractPrimitiveType<boolean> {
  protected override readonly builtinTypeGuardFunction = new BuiltinCallable(
    this.reusables.snippets.Boolean_isBoolean,
  );
  protected override readonly decodedIn = this.in_.map((in_) =>
    LiteralDecoder.decodeBooleanLiteral(in_).unsafeCoerce(),
  );

  override readonly fromJsFunction: Maybe<AbstractPrimitiveType.FromJsFunction> =
    Maybe.empty();
  override readonly filterFunction = new BuiltinCallable(
    this.reusables.snippets.Boolean_filter_,
  );
  override readonly filterType =
    code`${this.reusables.snippets.Boolean_Filter}`;
  override readonly graphqlType = new AbstractPrimitiveType.GraphqlType(
    code`${this.reusables.imports.GraphQLBoolean}`,
    this.reusables,
  );
  override readonly hashFunction = new BuiltinCallable(
    this.reusables.snippets.Boolean_hash,
  );
  override readonly jsTypes = [{ typeof: "boolean" }] as const;
  override readonly jsonValueType: AbstractPrimitiveType.JsonType =
    this.jsonTypeFactory.createJsonBooleanType({ in_: this.decodedIn });
  override readonly kind = "Boolean";
  override readonly valueSparqlWherePatternsFunction = new BuiltinCallable(
    this.reusables.snippets.Boolean_sparqlWherePatterns,
  );

  @Memoize()
  override get fromJsonObjectFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Boolean_fromJsonObject}<${this.expression}>`,
    );
  }

  @Memoize()
  override get fromJsonValueFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Boolean_fromJsonBoolean}<${this.expression}>`,
    );
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Boolean_fromRdfResourceValues}<${this.expression}>`,
    );
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.BuiltinType> {
    return new SchemaObject({
      properties: super.schema.properties,
      type: new SchemaObject.BuiltinType(
        code`${this.reusables.snippets.Boolean_Schema}<${this.expression}>`,
      ),
      variable: super.schema.variable,
    });
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<
    AbstractPrimitiveType<boolean>["toRdfResourceValuesExpression"]
  >[0]): Code {
    return code`[${this.reusables.snippets.literalFactory}.boolean(${variables.value}, ${this.rdfjsTermExpression(this.datatype)})]`;
  }

  override valueExpression(literal: boolean | Literal): Code {
    return code`${typeof literal === "boolean" ? literal : LiteralDecoder.decodeBooleanLiteral(literal).unsafeCoerce()}`;
  }
}
