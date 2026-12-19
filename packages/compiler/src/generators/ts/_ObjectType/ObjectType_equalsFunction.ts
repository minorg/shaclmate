import type { ObjectType } from "../ObjectType.js";
import { type Code, code, joinCode } from "../ts-poet-wrapper.js";

const variables = {
  leftObject: code`left`,
  rightObject: code`right`,
};

export function ObjectType_equalsFunctionExpression(this: ObjectType): Code {
  const chain: Code[] = [];
  for (const property of this.properties) {
    chain.push(...property.equalsExpression({ variables }).toList());
  }
  if (chain.length === 0) {
    return code`() => ${this.reusables.snippets.EqualsResult}.Equal`;
  }

  return code`\
(left, right) =>
  ${joinCode(
    chain.map((chainPart, chainPartI) =>
      chainPartI === 0 ? chainPart : code`chain(() => ${chainPart})`,
    ),
    { on: "." },
  )}`;
}

export function ObjectType_equalsFunctionType(this: ObjectType): Code {
  return code`${this.reusables.snippets.EqualsFunction}<${this.propertySubsetExpression(
    (property) => property.equalsExpression({ variables }).isJust(),
  )}>`;
}
