import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectType_typeGuardFunctionExpression(this: ObjectType): Code {
  const variables = {
    object: this.thisVariable,
  };
  return code`\
(${this.thisVariable}) => ${joinCode(
    [code`typeof ${variables.object} === "object"`].concat(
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
