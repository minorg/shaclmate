import type { AbstractDiscriminatedUnionType } from "../AbstractDiscriminatedUnionType.js";
import type { Type } from "../Type.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function AbstractDiscriminatedUnionType_typeGuardFunctionExpression<
  MemberTypeT extends Type,
>(this: AbstractDiscriminatedUnionType<MemberTypeT>): Code {
  return code`(value: unknown): value is ${this.expression} => ${joinCode(
    this.members.map(
      (member) =>
        code`${member.type.discriminatedType.map((discriminatedType) => discriminatedType.typeGuardFunction).orDefault(member.type.typeGuardFunction).unannotatedUsage}(value)`,
    ),
    { on: " || " },
  )}`;
}
