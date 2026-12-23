import type { Logger } from "@rdfx/logger";
import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import type { ObjectDiscriminatedUnionType } from "./ObjectDiscriminatedUnionType.js";
import type { ObjectIntersectionType } from "./ObjectIntersectionType.js";
import type { ObjectType } from "./ObjectType.js";
import type { Reusables } from "./Reusables.js";
import type { TsGenerator } from "./TsGenerator.js";
import {
  type Code,
  code,
  def,
  joinCode,
  literalOf,
} from "./ts-poet-wrapper.js";

/**
 * The $Object discriminated union used in type guard functions (isSomeObjectType(object: $Object)) and some convenience methods.
 */
export class UberObjectDiscriminatedUnionType {
  private readonly configuration: TsGenerator.Configuration;
  private readonly members: readonly UberObjectDiscriminatedUnionType.Member[];
  private readonly reusables: Reusables;

  constructor({
    configuration,
    members,
    reusables,
  }: {
    configuration: TsGenerator.Configuration;
    logger: Logger;
    members: readonly UberObjectDiscriminatedUnionType.Member[];
    reusables: Reusables;
  }) {
    this.configuration = configuration;
    this.members = members;
    invariant(
      this.members.every(
        (member) =>
          member.name.isJust() && (member.kind !== "Object" || !member.extern),
      ),
    );
    this.reusables = reusables;
  }

  get declaration(): Maybe<Code> {
    if (this.members.length === 0) {
      return Maybe.empty();
    }

    const declarations: Code[] = [];

    if (this.configuration.features.has("Object.type")) {
      declarations.push(
        code`export type ${def(this.name)} = ${this.members.flatMap((member) => (member.kind !== "ObjectDiscriminatedUnion" ? [`${member.name.unsafeCoerce()}.Discriminated`] : [])).join(" | ")};`,
      );
    }

    const companionObjectDeclarations: Code[] = [
      ...this.equalsFunctionDeclaration.toList(),
      ...this.hashFunctionDeclaration.toList(),
      ...this.typeGuardFunctionDeclarations,
      ...this.toJsonObjectFunctionDeclaration.toList(),
      ...this.toRdfResourceFunctionDeclaration.toList(),
      ...this.toStringFunctionDeclaration.toList(),
    ];

    if (companionObjectDeclarations.length > 0) {
      declarations.push(code`\
export namespace ${def(this.name)} {
${joinCode(companionObjectDeclarations, { on: "\n\n" })}
}`);
    }

    if (declarations.length === 0) {
      return Maybe.empty();
    }

    return Maybe.of(joinCode(declarations, { on: "\n\n" }));
  }

  private get typeGuardFunctionDeclarations(): readonly Code[] {
    return this.members.map((member) => {
      const memberName = member.name.unsafeCoerce();
      const memberDiscriminatedType = member.discriminatedType.unsafeCoerce();
      const memberDiscriminantProperty =
        memberDiscriminatedType.discriminantProperty;
      let statement: Code;
      if (memberDiscriminantProperty.values.length === 1) {
        statement = code`return object.${memberDiscriminantProperty.name} === ${literalOf(memberDiscriminantProperty.values[0])};`;
      } else {
        statement = code`switch (object.${memberDiscriminantProperty.name}) { ${joinCode(memberDiscriminantProperty.values.map((value) => code`case ${literalOf(value)}:`))} return true; default: return false; }`;
      }
      return code`export function is${memberName}(object: ${this.name}): object is ${memberDiscriminatedType.expression} { ${statement} }`;
    });
  }

  private get equalsFunctionDeclaration(): Maybe<Code> {
    if (!this.configuration.features.has("Object.equals")) {
      return Maybe.empty();
    }

    if (this.members.length === 1) {
      return Maybe.of(
        code`export const equals = ${this.members[0].name.unsafeCoerce()}.equals`,
      );
    }

    return Maybe.of(code`\
export function equals(left: ${this.name}, right: ${this.name}): ${this.reusables.snippets.EqualsResult} {
  if (left.${this.configuration.objectDiscriminantProperty.name} !== right.${this.configuration.objectDiscriminantProperty.name}) {
    return ${this.reusables.imports.Left}({ left, right, propertyName: "type", propertyValuesUnequal: { left: typeof left, right: typeof right, type: "boolean" as const }, type: "property" as const });
  }

${this.memberTypeSwitch({
  caseBlock: (member) =>
    code`return ${member.equalsFunction.annotatedUsage}(left, right as ${member.name.unsafeCoerce()});`,
  variables: { value: code`left` },
})}
}`);
  }

  @Memoize()
  private get name(): string {
    return `${this.configuration.syntheticNamePrefix}Object`;
  }

  private get toJsonObjectFunctionDeclaration(): Maybe<Code> {
    if (!this.configuration.features.has("Object.toJson")) {
      return Maybe.empty();
    }

    if (this.members.length === 1) {
      return Maybe.of(
        code`export const toJson = ${this.members[0].name.unsafeCoerce()}.toJson;`,
      );
    }

    return Maybe.of(code`\
export function toJson(object: ${this.name}) {
${this.memberTypeSwitch({
  caseBlock: (member) =>
    code`\
return {
  ...(${member.toJsonObjectFunction.annotatedUsage})(object),
  ${literalOf(this.configuration.objectDiscriminantProperty.jsonName)}: ${literalOf(member.discriminatedType.unsafeCoerce().discriminantProperty.values[0])} as const
};`,
  variables: { value: code`object` },
})}
}`);
  }

  private get toRdfResourceFunctionDeclaration(): Maybe<Code> {
    if (!this.configuration.features.has("Object.toRdf")) {
      return Maybe.empty();
    }

    if (this.members.length === 1) {
      return Maybe.of(
        code`export const toRdfResource = ${this.members[0].name.unsafeCoerce()}.toRdfResource;`,
      );
    }

    return Maybe.of(code`\
export const toRdfResource: ${this.reusables.snippets.ToRdfResourceFunction}<${this.reusables.imports.Resource}.Identifier, ${this.name}> = (object, options) => {
${this.memberTypeSwitch({
  caseBlock: (member) =>
    code`return ${member.name.unsafeCoerce()}.toRdfResource(object, options);`,
  variables: { value: code`object` },
})}
};`);
  }

  private get hashFunctionDeclaration(): Maybe<Code> {
    if (!this.configuration.features.has("Object.hash")) {
      return Maybe.empty();
    }

    if (this.members.length === 1) {
      return Maybe.of(
        code`export const hash = ${this.members[0].name.unsafeCoerce()}.hash;`,
      );
    }

    return Maybe.of(code`\
export const hash: ${this.reusables.snippets.HashFunction}<${this.name}> = (hasher, object) => {
${this.memberTypeSwitch({
  caseBlock: (member) =>
    code`${member.hashFunction.annotatedUsage}(hasher, object); break;`,
  variables: { value: code`object` },
})}
}`);
  }

  private get toStringFunctionDeclaration(): Maybe<Code> {
    if (!this.configuration.features.has("Object.toString")) {
      return Maybe.empty();
    }

    const syntheticNamePrefix = this.configuration.syntheticNamePrefix;

    if (this.members.length === 1) {
      return Maybe.of(
        code`export const ${syntheticNamePrefix}toString = ${this.members[0].name.unsafeCoerce()}.${syntheticNamePrefix}toString;`,
      );
    }

    return Maybe.of(code`\
export function ${syntheticNamePrefix}toString(object: ${this.name}) {
${this.memberTypeSwitch({
  caseBlock: (member) =>
    code`return ${member.toStringExpression({ variables: { value: code`object` } })};`,
  variables: { value: code`object` },
})}
}`);
  }

  private memberTypeSwitch({
    caseBlock,
    variables,
  }: {
    caseBlock: (member: UberObjectDiscriminatedUnionType.Member) => Code;
    variables: { value: Code };
  }) {
    return code`\
switch (${variables.value}.${this.configuration.objectDiscriminantProperty.name}) {
${joinCode(
  this.members.flatMap((member) =>
    member.kind !== "ObjectDiscriminatedUnion"
      ? member.discriminatedType
          .unsafeCoerce()
          .discriminantProperty.values.map(
            (discriminantPropertyValue) =>
              code`case ${literalOf(discriminantPropertyValue)}: ${caseBlock(member)}`,
          )
      : [],
  ),
  { on: "\n" },
)}
default: ${variables.value} satisfies never; throw new Error("should never reach this point");
}`;
  }
}

export namespace UberObjectDiscriminatedUnionType {
  export type Member =
    | ObjectDiscriminatedUnionType
    | ObjectIntersectionType
    | ObjectType;
}
