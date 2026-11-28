import type { Literal } from "@rdfjs/types";
import { LiteralDecoder } from "@rdfx/literal";

import { AbstractDateType } from "./AbstractDateType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import { DateTimeType } from "./DateTimeType.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export class DateType extends AbstractDateType {
  override readonly fromJsonObjectFunction = new BuiltinCallable(
    this.reusables.snippets.Date_fromJsonObject,
  );
  override readonly fromRdfResourceValuesFunction = new BuiltinCallable(
    this.reusables.snippets.Date_fromRdfResourceValues,
  );
  override readonly graphqlType = new DateTimeType.GraphqlType(
    code`${this.reusables.imports.GraphQLDate}`,
    this.reusables,
  );
  override readonly hashFunction = new BuiltinCallable(
    this.reusables.snippets.Date_hash,
  );
  override readonly kind = "Date";
  protected override readonly jsonStringFormat = "date";
  override readonly toJsonValueFunction = new BuiltinCallable(
    this.reusables.snippets.Date_toJsonString,
  );
  override readonly toJsonObjectFunction = new BuiltinCallable(
    code`${this.reusables.snippets.Date_toJsonObject}(${this.rdfjsTermExpression(this.datatype)})`,
  );

  override valueExpression(literal: Date | Literal): Code {
    return code`new Date("${(literal instanceof Date ? literal : LiteralDecoder.decodeDateLiteral(literal).unsafeCoerce()).toISOString()}")`;
  }
}
