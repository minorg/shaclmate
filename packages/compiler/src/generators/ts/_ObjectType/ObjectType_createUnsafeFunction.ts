import type { Callable } from "../Callable.js";
import type { ObjectType } from "../ObjectType.js";
import { code } from "../ts-poet-wrapper.js";

export function ObjectType_createUnsafeFunction(this: ObjectType): Callable {
  const syntheticNamePrefix = this.configuration.syntheticNamePrefix;
  return this.createFunctionParameters
    .map((createFunctionParameters) =>
      this._function({
        type: code`<${syntheticNamePrefix}DefaultNamespaceT extends ${this.reusables.imports.NamespaceBuilder} = ${this.reusables.imports.NamespaceBuilder}>(${createFunctionParameters.signature}) => ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}`,
        unannotatedExpression: () =>
          code`(${createFunctionParameters.variable}) => create(${createFunctionParameters.variable}).unsafeCoerce()`,
        unqualifiedName: "createUnsafe",
      }),
    )
    .orDefaultLazy(() =>
      this._function({
        type: code`() => ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}`,
        unannotatedExpression: () => code`() => create().unsafeCoerce()`,
        unqualifiedName: "createUnsafe",
      }),
    );
}
