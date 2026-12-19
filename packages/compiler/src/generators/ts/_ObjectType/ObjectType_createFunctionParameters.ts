import { Maybe } from "purify-ts";
import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectType_createFunctionParameters(
  this: ObjectType,
): Maybe<ObjectType.CreateFunctionParameters> {
  let hasQuestionToken: boolean = true;
  const syntheticNamePrefix = this.configuration.syntheticNamePrefix;
  const propertySignatures: Code[] = [];
  for (const property of this.properties) {
    property.createFunctionParameter.ifJust((propertyConstructorParameter) => {
      if (propertySignatures.length === 0) {
        // Only need defaultNamespace if there are other parameters.
        propertySignatures.push(
          code`readonly ${syntheticNamePrefix}defaultNamespace?: ${syntheticNamePrefix}DefaultNamespaceT;`,
        );
      }
      hasQuestionToken =
        hasQuestionToken && propertyConstructorParameter.hasQuestionToken;
      propertySignatures.push(propertyConstructorParameter.signature);
    });
  }
  if (propertySignatures.length === 0) {
    return Maybe.empty();
  }

  const typeInlineExpression = code`{ ${joinCode(propertySignatures)} }`;
  const type = {
    expression: this.name
      .map(
        (name) =>
          code`${name}.CreateParameters<${syntheticNamePrefix}DefaultNamespaceT>`,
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
