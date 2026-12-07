import type { ObjectIntersectionType } from "../ObjectIntersectionType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectIntersectionType_typeGuardFunctionExpression(
  this: ObjectIntersectionType,
): Code {
  return code`(value: unknown): value is ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)} => ${joinCode(
    this.members.map(
      (member) =>
        code`${member.type.typeGuardFunction.unannotatedUsage}(value)`,
    ),
    { on: " && " },
  )}`;
}
