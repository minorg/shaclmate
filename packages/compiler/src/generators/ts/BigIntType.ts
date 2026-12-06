import type { Literal } from "@rdfjs/types";
import { LiteralDecoder } from "@rdfx/literal";

import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";

import { AbstractNumericType } from "./AbstractNumericType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export class BigIntType extends AbstractNumericType<bigint> {
  protected override readonly builtinTypeGuardFunction = new BuiltinCallable(
    this.reusables.snippets.BigInt_isBigInt,
  );
  protected override readonly decodedIn = this.in_.map((in_) =>
    LiteralDecoder.decodeBigIntLiteral(in_).unsafeCoerce(),
  );

  override readonly jsTypes = [{ typeof: "bigint" } as const];
  readonly fromJsFunction: Maybe<AbstractNumericType.FromJsFunction> =
    this.in_.length > 0
      ? Maybe.empty()
      : Maybe.of({
          code: code`${this.reusables.snippets.BigInt_fromJs}`,
          sourceTypes: [
            {
              expression: code`bigint`,
              jsType: this.jsTypes[0],
            },
            {
              expression: code`number`,
              jsType: { typeof: "number" },
            },
            {
              expression: code`string`,
              jsType: { typeof: "string" },
            },
          ],
        });
  override readonly graphqlType = new AbstractNumericType.GraphqlType(
    code`${this.reusables.imports.GraphQLBigInt}`,
    this.reusables,
  );
  override readonly jsonValueType: AbstractNumericType.JsonType =
    this.jsonTypeFactory.createJsonStringType({
      format: this.decodedIn.length === 0 ? "bigint" : undefined,
      in_: this.decodedIn.map((in_) => in_.toString()),
    });
  override readonly kind = "BigInt";

  @Memoize()
  override get fromJsonObjectFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.BigInt_fromJsonObject}<${this.expression}>`,
    );
  }

  @Memoize()
  override get fromJsonValueFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.BigInt_fromJsonString}<${this.jsonValueType.expression}, ${this.expression}>`,
    );
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.BigInt_fromRdfResourceValues}<${this.expression}>`,
    );
  }

  @Memoize()
  override get toJsonObjectFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.BigInt_toJsonObject}(${this.rdfjsTermExpression(this.datatype)})`,
    );
  }

  @Memoize()
  override get toJsonValueFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.BigInt_toJsonString}`,
    );
  }

  override valueExpression(literal: bigint | Literal): Code {
    return code`${typeof literal === "bigint" ? literal : LiteralDecoder.decodeBigIntLiteral(literal).unsafeCoerce()}n`;
  }
}
