import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

export function ObjectType_fromJsonObjectFunctionExpression(
  this: ObjectType,
): Code {
  const optionsVariable = code`options`;

  const variables = {
    context: code`${optionsVariable}.context`,
    jsonObject: code`jsonObject`,
    objectSets: code`${optionsVariable}.objectSets`,
    options: optionsVariable,
  };

  const propertyInitializers = this.properties.flatMap((property) =>
    property.fromJsonObjectInitializer({ variables }).toList(),
  );

  let optionsParameter = optionsVariable;
  this.name.ifNothing(() => {
    optionsParameter = code`${optionsParameter}: Parameters<${ObjectType_fromJsonObjectFunctionType.call(this)}>[1]`;
  });
  optionsParameter = code`${optionsParameter} = {}`;

  if (propertyInitializers.length === 0) {
    return code`\
(_${variables.jsonObject}, _${optionsParameter}) => ${this.createFunction.annotatedUsage}()`;
  }

  return code`\
(${variables.jsonObject}, ${optionsParameter}) => ${this.reusables.snippets.sequenceRecord}({ ${joinCode(propertyInitializers, { on: "," })} }).chain(${this.createFunction.annotatedUsage})`;
}

export function ObjectType_fromJsonObjectFunctionType(this: ObjectType): Code {
  return code`${this.reusables.snippets.FromJsonFunction}<${this.jsonObjectType.expression}, ${this.discriminatedType.map((discriminatedType) => discriminatedType.expression).orDefault(this.expression)}, undefined>`;
}
