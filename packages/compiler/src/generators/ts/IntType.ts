import type { Literal } from "@rdfjs/types";
import { LiteralDecoder } from "@rdfx/literal";

import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";

import { AbstractNumericType } from "./AbstractNumericType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export class IntType extends AbstractNumericType<number> {
  protected override readonly builtinTypeGuardFunction = new BuiltinCallable(
    this.reusables.snippets.Int_isInt,
  );
  protected override readonly decodedIn = this.in_.map((in_) =>
    LiteralDecoder.decodeFloatLiteral(in_).unsafeCoerce(),
  );

  override readonly fromJsFunction: Maybe<AbstractNumericType.FromJsFunction> =
    Maybe.empty();
  override readonly jsTypes = [{ typeof: "number" }] as const;
  override readonly jsonValueType: AbstractNumericType.JsonType =
    this.jsonTypeFactory.createJsonNumberType({ in_: this.decodedIn });
  override readonly kind = "Int";

  @Memoize()
  get fromJsonObjectFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Int_fromJsonObject}<${this.expression}>`,
    );
  }

  @Memoize()
  override get fromJsonValueFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Int_fromJsonNumber}<${this.expression}>`,
    );
  }

  @Memoize()
  get fromRdfResourceValuesFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Int_fromRdfResourceValues}<${this.expression}>`,
    );
  }

  @Memoize()
  override get graphqlType() {
    return new AbstractNumericType.GraphqlType(
      code`${this.reusables.imports.GraphQLInt}`,
      this.reusables,
    );
  }

  override valueExpression(literal: Literal | number): Code {
    return code`${typeof literal === "number" ? literal : LiteralDecoder.decodeIntLiteral(literal).unsafeCoerce()}`;
  }
}
