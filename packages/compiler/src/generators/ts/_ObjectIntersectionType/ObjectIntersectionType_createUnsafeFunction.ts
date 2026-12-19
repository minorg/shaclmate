import type { Callable } from "../Callable.js";
import type { ObjectIntersectionType } from "../ObjectIntersectionType.js";
import { code } from "../ts-poet-wrapper.js";

export function ObjectIntersectionType_createUnsafeFunction(
  this: ObjectIntersectionType,
): Callable {
  // Same code as ObjectType_createUnsafeFunction but reusing via this is too much of a pain.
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
