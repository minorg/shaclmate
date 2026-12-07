import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectType_typeGuardFunctionExpression(this: ObjectType): Code {
  const variables = {
    object: code`value`,
  };
  return code`\
(value: unknown): value is ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)} => ${joinCode(
    [
      code`typeof ${variables.object} === "object" && ${variables.object} !== null`,
    ].concat(
      this.properties.flatMap((property) =>
        property
          .typeGuardExpression({
            variables,
          })
          .toList(),
      ),
    ),
    { on: " && " },
  )}`;
}
