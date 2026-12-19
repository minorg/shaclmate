import { invariant } from "ts-invariant";
import type { Callable } from "../Callable.js";
import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

function ObjectType_createFunctionExpression(this: ObjectType): Code {
  const syntheticNamePrefix = this.configuration.syntheticNamePrefix;

  const monkeyPatchMethods: Record<string, Code> = {};
  if (this.configuration.features.has("Object.toJson")) {
    monkeyPatchMethods["toJson"] = this.toJsonObjectFunction.annotatedUsage;
  }
  if (this.configuration.features.has("Object.toString")) {
    monkeyPatchMethods[`${syntheticNamePrefix}toString`] =
      this.toStringFunction.annotatedUsage;
  }

  return this.createFunctionParameters
    .map((createFunctionParameters) => {
      const propertyInitializers = this.properties.flatMap((property) =>
        property
          .createInitializer({
            variables: { parameters: createFunctionParameters.variable },
          })
          .toList(),
      );
      invariant(propertyInitializers.length > 0);

      let returnExpression = code`${this.reusables.snippets.sequenceRecord}({ ${joinCode(propertyInitializers, { on: "," })} })`;
      if (Object.keys(monkeyPatchMethods).length > 0) {
        returnExpression = code`${returnExpression}.map(object => ${this.reusables.snippets.monkeyPatchObject}(object, ${monkeyPatchMethods}))`;
      }

      let body: Code;
      if (
        this.properties.some(
          (property) =>
            property.kind === "Shacl" && property.type.kind === "DefaultValue",
        )
      ) {
        body = code`{ type ${syntheticNamePrefix}DefaultNamespaceT = NonNullable<typeof ${createFunctionParameters.variable}.${syntheticNamePrefix}defaultNamespace>; return ${returnExpression}; }`;
      } else {
        body = returnExpression;
      }

      return code`(${createFunctionParameters.variable}${createFunctionParameters.hasQuestionToken ? code` = {}` : code``}) => ${body}`;
    })
    .orDefaultLazy(() => {
      let returnExpression = code`{}`;
      if (Object.keys(monkeyPatchMethods).length > 0) {
        returnExpression = code`${this.reusables.snippets.monkeyPatchObject}((${returnExpression}), ${monkeyPatchMethods})`;
      }
      return code`() => ${this.reusables.imports.Either}.of(${returnExpression})`;
    });
}

export function ObjectType_createFunction(this: ObjectType): Callable {
  return this.createFunctionParameters
    .map((createFunctionParameters) =>
      this._function({
        type: code`<${this.configuration.syntheticNamePrefix}DefaultNamespaceT extends ${this.reusables.imports.NamespaceBuilder} = ${this.reusables.imports.NamespaceBuilder}>(${createFunctionParameters.signature}) => ${this.reusables.imports.Either}<Error, ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}>`,
        unannotatedExpression: () =>
          ObjectType_createFunctionExpression.call(this),
        unqualifiedName: "create",
      }),
    )
    .orDefaultLazy(() =>
      this._function({
        type: code`() => ${this.reusables.imports.Either}<Error, ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}>`,
        unannotatedExpression: () =>
          ObjectType_createFunctionExpression.call(this),
        unqualifiedName: "create",
      }),
    );
}
