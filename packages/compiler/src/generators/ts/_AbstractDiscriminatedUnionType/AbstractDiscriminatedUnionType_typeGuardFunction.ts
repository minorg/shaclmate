import type { AbstractDiscriminatedUnionType } from "../AbstractDiscriminatedUnionType.js";
import type { Type } from "../Type.js";
import { type Code, code, joinCode, literalOf } from "../ts-poet-wrapper.js";

export function AbstractDiscriminatedUnionType_typeGuardFunctionExpression<
  MemberTypeT extends Type,
>(this: AbstractDiscriminatedUnionType<MemberTypeT>): Code {
  const discriminant = this.discriminant;

  switch (discriminant.kind) {
    case "Extrinsic":
      return code`\
(value: unknown): value is ${this.expression} => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!(${literalOf(discriminant.name)} in value) || !("value" in value)) {
    return false;
  }
  switch (value[${literalOf(discriminant.name)}]) {
${joinCode(
  this.members.map((member) => {
    return code`${joinCode(
      member.discriminantValues.map(
        (discriminantValue) => code`case ${literalOf(discriminantValue)}:`,
      ),
    )} return ${member.type.typeGuardFunction.unannotatedUsage}(value.value);`;
  }),
  { on: "\n" },
)}
  default:
    return false;
  }
}`;

    case "Hybrid":
      return code`\
(value: unknown): value is ${this.expression} => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!(${literalOf(discriminant.name)} in value)) {
    return false;
  }
  switch (value[${literalOf(discriminant.name)}]) {
${joinCode(
  this.members.map((member, memberI) => {
    const cases = joinCode(
      member.discriminantValues.map(
        (discriminantValue) => code`case ${literalOf(discriminantValue)}:`,
      ),
    );
    if (discriminant.memberValues[memberI].kind === "Intrinsic") {
      return code`${cases} return ${member.type.typeGuardFunction.unannotatedUsage}(value);`;
    } else {
      return code`${cases} return "value" in value && ${member.type.typeGuardFunction.unannotatedUsage}(value.value);`;
    }
  }),
  { on: "\n" },
)}
  default:
    return false;
  }
}`;
    case "Intrinsic":
    case "Typeof":
      return code`(value: unknown): value is ${this.expression} => ${joinCode(
        this.members.map(
          (member) =>
            code`${member.type.typeGuardFunction.unannotatedUsage}(value)`,
        ),
        { on: " || " },
      )}`;
  }
}
