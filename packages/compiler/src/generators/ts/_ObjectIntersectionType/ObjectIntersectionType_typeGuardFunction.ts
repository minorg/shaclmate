import type { ObjectIntersectionType } from "../ObjectIntersectionType.js";
import { type Code, code, literalOf } from "../ts-poet-wrapper.js";

export function ObjectIntersectionType_typeGuardFunctionExpression(
  this: ObjectIntersectionType,
): Code {
  const discriminatedType = this.discriminatedType.unsafeCoerce();
  return code`(object): object is ${discriminatedType.expression} => object.${discriminatedType.discriminantProperty.name} === ${literalOf(discriminatedType.discriminantProperty.values[0])}`;
}
