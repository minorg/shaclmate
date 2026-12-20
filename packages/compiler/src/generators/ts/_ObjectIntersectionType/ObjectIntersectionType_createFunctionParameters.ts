import { Maybe } from "purify-ts";
import type { ObjectIntersectionType } from "../ObjectIntersectionType.js";
import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectIntersectionType_createFunctionParameters(
  this: ObjectIntersectionType,
): Maybe<ObjectType.CreateFunctionParameters> {
  let hasQuestionToken: boolean = true;
  const memberTypeExpressions: Code[] = [];
  for (const member of this.members) {
    member.type.createFunctionParameters.ifJust((createFunctionParameters) => {
      if (!createFunctionParameters.hasQuestionToken) {
        hasQuestionToken = false;
      }
      memberTypeExpressions.push(createFunctionParameters.type.expression);
    });
  }
  if (memberTypeExpressions.length === 0) {
    return Maybe.empty();
  }

  const typeInlineExpression = joinCode(memberTypeExpressions, { on: " & " });
  const type = {
    expression: this.name
      .map(
        (name) =>
          code`${name}.CreateParameters<${this.configuration.syntheticNamePrefix}DefaultNamespaceT>`,
      )
      .orDefault(typeInlineExpression),
    inlineExpression: typeInlineExpression,
  };

  return Maybe.of({
    hasQuestionToken,
    signature: code`parameters${hasQuestionToken ? "?" : ""}: ${type.expression}`,
    type,
    variable: code`parameters`,
  });
}
