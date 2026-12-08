import type { Primitive } from "@rdfx/literal";

import { Memoize } from "typescript-memoize";

import { AbstractLiteralType } from "./AbstractLiteralType.js";
import { AbstractTypedLiteralType } from "./AbstractTypedLiteralType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { InlineCallable } from "./InlineCallable.js";
import { type Code, code, joinCode, literalOf } from "./ts-poet-wrapper.js";

/**
 * Abstract base class of typed literals whose datatype corresponds to a JavaScript primitive type.
 */
export abstract class AbstractPrimitiveType<
  ValueT extends Primitive,
> extends AbstractTypedLiteralType<ValueT> {
  protected abstract readonly builtinTypeGuardFunction: BuiltinCallable;
  protected abstract readonly decodedIn: readonly ValueT[];

  override readonly equalsFunction = new BuiltinCallable(
    this.reusables.snippets.strictEquals,
  );

  @Memoize()
  override get toJsonObjectFunction(): AbstractTypedLiteralType<ValueT>["toJsonObjectFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Primitive_toJsonObject}<${this.expression}>(${this.rdfjsTermExpression(this.datatype)})`,
    );
  }

  @Memoize()
  override get toJsonValueFunction(): AbstractTypedLiteralType<ValueT>["toJsonValueFunction"] {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Primitive_toJsonValue}<${this.expression}>`,
    );
  }

  @Memoize()
  get typeGuardFunction(): Callable {
    if (this.in_.length > 0) {
      return new InlineCallable(
        this.name
          .map(
            (name) =>
              code`(value): value is ${this.expression} => typeof value === ${literalOf(this.jsTypes[0].typeof)} && (${name}.schema["in"] as readonly ${this.jsTypes[0].typeof}[]).includes(value)`,
          )
          .orDefault(
            code`(value): value is ${this.expression} => ${joinCode(
              this.in_.map(
                (in_) => code`value === ${this.valueExpression(in_)}`,
              ),
              { on: " || " },
            )}`,
          ),
        {
          type: code`${this.reusables.snippets.TypeGuardFunction}<${this.expression}>`,
        },
      );
    }

    return this.builtinTypeGuardFunction;
  }

  @Memoize()
  protected override get inlineExpression(): Code {
    if (this.in_.length > 0) {
      return this.name
        .map((name) => code`${name}.Schema["in"][number]`)
        .orDefault(
          code`${joinCode(
            this.in_.map((value) => this.valueExpression(value)),
            { on: " | " },
          )}`,
        );
    }

    return code`${this.jsTypes[0].typeof}`;
  }

  override toLoggableExpression({
    variables,
  }: Parameters<AbstractLiteralType["toLoggableExpression"]>[0]): Code {
    return variables.value;
  }
}

export namespace AbstractPrimitiveType {
  export type FromJsFunction = AbstractLiteralType.FromJsFunction;
  export type DiscriminatedType = AbstractLiteralType.DiscriminatedType;
  export type JsType = AbstractLiteralType.JsType;
  export const GraphqlType = AbstractLiteralType.GraphqlType;
  export type GraphqlType = AbstractLiteralType.GraphqlType;
  export type JsonType = AbstractLiteralType.JsonType;
}
