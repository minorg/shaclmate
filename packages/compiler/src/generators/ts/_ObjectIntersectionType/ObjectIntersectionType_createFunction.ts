import type { Callable } from "../Callable.js";
import type { ObjectIntersectionType } from "../ObjectIntersectionType.js";
import { type Code, code, joinCode, literalOf } from "../ts-poet-wrapper.js";

function ObjectIntersectionType_createFunctionExpression(
  this: ObjectIntersectionType,
): Code {
  const monkeyPatchMethods: Record<string, Code> = {};
  if (this.configuration.features.has("Object.toJson")) {
    monkeyPatchMethods["toJson"] = this.toJsonObjectFunction.annotatedUsage;
  }
  if (this.configuration.features.has("Object.toString")) {
    monkeyPatchMethods[`${this.configuration.syntheticNamePrefix}toString`] =
      this.toStringFunction.annotatedUsage;
  }

  return this.createFunctionParameters
    .map((createFunctionParameters) => {
      const parametersVariable = createFunctionParameters.variable;

      let returnExpression = code`\
      ${joinCode(
        this.members.map(
          (member, memberI) =>
            code`(${member.type.createFunction.unannotatedUsage})(${parametersVariable}).${memberI + 1 < this.members.length ? "chain" : "map"}(member${memberI} =>`,
        ),
      )} ({ ${joinCode(
        this.members
          .map((_, memberI) => code`...member${memberI}`)
          .concat(
            this.discriminatedType
              .map(
                ({ discriminantProperty }) =>
                  code`${discriminantProperty.name}: ${literalOf(discriminantProperty.values[0])} as const`,
              )
              .toList(),
          ),
        { on: "," },
      )} }) ${")".repeat(this.members.length)}`;

      if (Object.keys(monkeyPatchMethods).length > 0) {
        returnExpression = code`${returnExpression}.map(object => ${this.reusables.snippets.monkeyPatchObject}(object, ${monkeyPatchMethods}))`;
      }

      return code`(${parametersVariable}) => ${returnExpression}`;
    })
    .orDefaultLazy(() => {
      let returnExpression = code`{}`;
      if (Object.keys(monkeyPatchMethods).length > 0) {
        returnExpression = code`${this.reusables.snippets.monkeyPatchObject}((${returnExpression}), ${monkeyPatchMethods})`;
      }
      return code`() => ${this.reusables.imports.Either}.of(${returnExpression})`;
    });
}

export function ObjectIntersectionType_createFunction(
  this: ObjectIntersectionType,
): Callable {
  return this.createFunctionParameters
    .map((createFunctionParameters) =>
      this._function({
        type: code`<${this.configuration.syntheticNamePrefix}DefaultNamespaceT extends ${this.reusables.imports.NamespaceBuilder} = ${this.reusables.imports.NamespaceBuilder}>(${createFunctionParameters.signature}) => ${this.reusables.imports.Either}<Error, ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}>`,
        unannotatedExpression: () =>
          ObjectIntersectionType_createFunctionExpression.call(this),
        unqualifiedName: "create",
      }),
    )
    .orDefaultLazy(() =>
      this._function({
        type: code`() => ${this.reusables.imports.Either}<Error, ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}>`,
        unannotatedExpression: () =>
          ObjectIntersectionType_createFunctionExpression.call(this),
        unqualifiedName: "create",
      }),
    );
}
