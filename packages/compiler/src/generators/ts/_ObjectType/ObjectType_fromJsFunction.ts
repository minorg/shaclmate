import { Maybe } from "purify-ts";
import type { AbstractType_FromJsFunction } from "../_AbstractType/AbstractType_FromJsFunction.js";
import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectType_fromJsFunction(
  this: ObjectType,
): Maybe<AbstractType_FromJsFunction> {
  if (this.name.isJust()) {
    return Maybe.empty();
  }

  const sourceTypePropertySignatures: Code[] = [];
  for (const property of this.properties) {
    property.createFunctionParameter.ifJust((propertyConstructorParameter) => {
      sourceTypePropertySignatures.push(propertyConstructorParameter.signature);
    });
  }
  const sourceTypeExpression = code`{ ${joinCode(sourceTypePropertySignatures)} }`;
  const syntheticNamePrefix = this.configuration.syntheticNamePrefix;
  return Maybe.of({
    code: code`(<${syntheticNamePrefix}DefaultNamespaceT extends ${this.reusables.imports.NamespaceBuilder} = ${this.reusables.imports.NamespaceBuilder}>(value: ${sourceTypeExpression}, { defaultNamespace }: { defaultNamespace: ${syntheticNamePrefix}DefaultNamespaceT | undefined }) => ${this.createFunction.unannotatedUsage}({ ...value, ${syntheticNamePrefix}defaultNamespace: defaultNamespace }))`,
    sourceTypes: [
      {
        expression: sourceTypeExpression,
        jsType: {
          instanceof: "Object",
          typeof: "object",
        },
      },
    ],
  });
}
