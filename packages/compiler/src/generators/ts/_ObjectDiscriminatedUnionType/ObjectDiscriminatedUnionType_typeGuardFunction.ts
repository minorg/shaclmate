import type { ObjectDiscriminatedUnionType } from "../ObjectDiscriminatedUnionType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectDiscriminatedUnionType_typeGuardFunctionExpression(
  this: ObjectDiscriminatedUnionType,
): Code {
  return code`(object) => ${joinCode(
    this.members.map(
      (member) =>
        code`${member.type.typeGuardFunction.unannotatedUsage}(object)`,
    ),
    { on: " || " },
  )};`;
}
