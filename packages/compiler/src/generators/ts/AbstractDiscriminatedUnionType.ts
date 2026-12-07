import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import type { AbstractDiscriminatedUnionType_Discriminant } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_Discriminant.js";
import { AbstractDiscriminatedUnionType_equalsFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_equalsFunction.js";
import { AbstractDiscriminatedUnionType_filterFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_filterFunction.js";
import { AbstractDiscriminatedUnionType_filterTypeExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_filterTypeExpression.js";
import { AbstractDiscriminatedUnionType_fromJsFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_fromJsFunction.js";
import { AbstractDiscriminatedUnionType_fromJsonObjectFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_fromJsonObjectFunction.js";
import { AbstractDiscriminatedUnionType_fromRdfResourceValuesFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_fromRdfResourceValuesFunction.js";
import { AbstractDiscriminatedUnionType_hashFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_hashFunction.js";
import { AbstractDiscriminatedUnionType_inferDiscriminant } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_inferDiscriminant.js";
import { AbstractDiscriminatedUnionType_inlineExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_inlineExpression.js";
import { AbstractDiscriminatedUnionType_toJsonObjectFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_toJsonObjectFunction.js";
import { AbstractDiscriminatedUnionType_toLoggableFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_toLoggableFunction.js";
import { AbstractDiscriminatedUnionType_toRdfResourceValuesFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_toRdfResourceValuesFunction.js";
import { AbstractDiscriminatedUnionType_toStringFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_toStringFunction.js";
import { AbstractDiscriminatedUnionType_typeGuardFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_typeGuardFunction.js";
import { AbstractDiscriminatedUnionType_valueSparqlConstructTriplesFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_valueSparqlConstructTriplesFunction.js";
import { AbstractDiscriminatedUnionType_valueSparqlWherePatternsFunctionExpression } from "./_AbstractDiscriminatedUnionType/AbstractDiscriminatedUnionType_valueSparqlWherePatternsFunction.js";
import { AbstractCompoundType } from "./AbstractCompoundType.js";
import type { Callable } from "./Callable.js";
import { DeclaredCallable } from "./DeclaredCallable.js";
import type { ObjectType } from "./ObjectType.js";
import { SchemaObject } from "./SchemaObject.js";
import type { Type } from "./Type.js";
import { type Code, code, joinCode, literalOf } from "./ts-poet-wrapper.js";

export abstract class AbstractDiscriminatedUnionType<
  MemberTypeT extends Type,
> extends AbstractCompoundType<
  AbstractDiscriminatedUnionType.Member<MemberTypeT>,
  MemberTypeT
> {
  protected readonly discriminant: AbstractDiscriminatedUnionType.Discriminant;

  protected override equalsFunctionExpression =
    AbstractDiscriminatedUnionType_equalsFunctionExpression;
  protected override filterFunctionExpression =
    AbstractDiscriminatedUnionType_filterFunctionExpression;
  protected override filterTypeExpression =
    AbstractDiscriminatedUnionType_filterTypeExpression;
  protected override fromJsonObjectFunctionExpression =
    AbstractDiscriminatedUnionType_fromJsonObjectFunctionExpression;
  protected override fromRdfResourceValuesFunctionExpression =
    AbstractDiscriminatedUnionType_fromRdfResourceValuesFunctionExpression;
  protected override hashFunctionExpression =
    AbstractDiscriminatedUnionType_hashFunctionExpression;
  protected override toJsonObjectFunctionExpression =
    AbstractDiscriminatedUnionType_toJsonObjectFunctionExpression;
  protected override toLoggableFunctionExpression =
    AbstractDiscriminatedUnionType_toLoggableFunctionExpression;
  protected override toRdfResourceValuesFunctionExpression =
    AbstractDiscriminatedUnionType_toRdfResourceValuesFunctionExpression;
  protected override toStringFunctionExpression =
    AbstractDiscriminatedUnionType_toStringFunctionExpression;
  protected override typeGuardFunctionExpression =
    AbstractDiscriminatedUnionType_typeGuardFunctionExpression;
  protected override valueSparqlConstructTriplesFunctionExpression =
    AbstractDiscriminatedUnionType_valueSparqlConstructTriplesFunctionExpression;
  protected override valueSparqlWherePatternsFunctionExpression =
    AbstractDiscriminatedUnionType_valueSparqlWherePatternsFunctionExpression;

  override readonly graphqlArgs: AbstractCompoundType<
    AbstractDiscriminatedUnionType.Member<MemberTypeT>,
    MemberTypeT
  >["graphqlArgs"] = Maybe.empty();
  readonly identifierProperty: Maybe<ObjectType.IdentifierProperty>;
  abstract override readonly kind:
    | "ObjectDiscriminatedUnion"
    | "DiscriminatedUnion";
  override readonly recursive: boolean;
  override readonly validationFunction: AbstractCompoundType<
    AbstractDiscriminatedUnionType.Member<MemberTypeT>,
    MemberTypeT
  >["validationFunction"] = Maybe.empty();

  constructor({
    identifierProperty,
    members,
    recursive,
    ...superParameters
  }: {
    identifierProperty: Maybe<ObjectType.IdentifierProperty>;
    members: readonly (Pick<
      AbstractDiscriminatedUnionType.Member<MemberTypeT>,
      "type"
    > & {
      readonly discriminantValue: Maybe<number | string>;
    })[];
    recursive: boolean;
    synthetic: boolean;
  } & ConstructorParameters<
    typeof AbstractCompoundType<
      AbstractDiscriminatedUnionType.Member<MemberTypeT>,
      MemberTypeT
    >
  >[0]) {
    super(superParameters);
    this.identifierProperty = identifierProperty;
    invariant(members.length >= 2);
    this.recursive = recursive;
    this.discriminant = AbstractDiscriminatedUnionType_inferDiscriminant.call(
      this,
      members,
    );

    this.lazyMembers = () =>
      members.map((member, memberI) => {
        let discriminantValues: AbstractCompoundType.DiscriminatedType["discriminantProperty"]["values"];
        switch (this.discriminant.kind) {
          case "Extrinsic":
            discriminantValues = [this.discriminant.memberValues[memberI]];
            break;
          case "Hybrid":
            discriminantValues = this.discriminant.memberValues[memberI].values;
            break;
          case "Intrinsic": {
            discriminantValues =
              member.type.discriminatedType.unsafeCoerce().discriminantProperty
                .values;
            break;
          }
          case "Typeof":
            discriminantValues = [this.discriminant.memberValues[memberI]];
            break;
          default:
            throw this.discriminant satisfies never;
        }

        invariant(discriminantValues.length > 0);

        return {
          discriminantValues,
          primaryDiscriminantValue: discriminantValues[0],
          type: member.type,
          typeCheck: (instance: Code): Code => {
            const discriminant = this.discriminant; // To get type narrowing to work

            if (discriminant.kind === "Typeof") {
              return code`(${joinCode(
                discriminantValues.map(
                  (discriminantValue) =>
                    code`typeof ${instance} === ${literalOf(discriminantValue)}`,
                ),
                { on: " || " },
              )})`;
            }

            // Causes problems in mixed Object | other dicriminated unions
            // if (discriminant.kind === "Intrinsic" && !json) {
            //   switch (member.type.kind) {
            //     case "Object":
            //     case "ObjectDiscriminatedUnion":
            //       return code`${member.type.name.unsafeCoerce()}.is${member.type.name.unsafeCoerce()}(${instance})`;
            //   }
            // }

            const discriminantName = discriminant.name;

            return code`(${joinCode(
              discriminantValues.map(
                (discriminantValue) =>
                  code`${instance}["${discriminantName}"] === ${literalOf(discriminantValue)}`,
              ),
              { on: " || " },
            )})`;
          },
          unwrap: (instance: Code): Code => {
            switch (this.discriminant.kind) {
              case "Extrinsic":
                return code`${instance}.value`;
              case "Hybrid":
                return this.discriminant.memberValues[memberI].kind ===
                  "Intrinsic"
                  ? instance
                  : code`${instance}.value`;
              case "Intrinsic":
              case "Typeof":
                return instance;
            }
          },
          wrap: (instance: Code): Code => {
            switch (this.discriminant.kind) {
              case "Extrinsic":
                return code`{ ${this.discriminant.name}: ${literalOf(discriminantValues[0])} as const, value: ${instance} }`;
              case "Hybrid":
                return this.discriminant.memberValues[memberI].kind ===
                  "Intrinsic"
                  ? instance
                  : code`{ ${this.discriminant.name}: ${literalOf(discriminantValues[0])} as const, value: ${instance} }`;
              case "Intrinsic":
              case "Typeof":
                return instance;
            }
          },
        };
      });
  }

  @Memoize()
  override get discriminatedType(): Maybe<AbstractCompoundType.DiscriminatedType> {
    switch (this.discriminant.kind) {
      case "Extrinsic":
        return Maybe.of({
          discriminantProperty: {
            name: this.discriminant.name,
            values: this.discriminant.memberValues,
          },
          expression: this.expression,
        });
      case "Hybrid":
        return Maybe.of({
          discriminantProperty: {
            name: "termType",
            values: this.discriminant.memberValues.flatMap((_) => _.values),
          },
          expression: this.expression,
        });
      case "Intrinsic":
        return Maybe.of({
          discriminantProperty: {
            name: this.discriminant.name,
            values: this.discriminant.memberValues,
          },
          expression: this.expression,
        });
      case "Typeof":
        return Maybe.empty();
      default:
        throw this.discriminant satisfies never;
    }
  }

  @Memoize()
  override get fromJsFunction(): Maybe<AbstractCompoundType.FromJsFunction> {
    if (this.fromJsFunctionExpression.isNothing()) {
      return this.fromJsFunctionExpression;
    }

    return this.name
      .map((name) =>
        Maybe.of({
          code: code`${name}.fromJs`,
          sourceTypes: this.fromJsFunctionExpression.extract()!.sourceTypes,
        }),
      )
      .orDefault(this.fromJsFunctionExpression);
  }

  @Memoize()
  override get graphqlType(): AbstractCompoundType.GraphqlType {
    const name = this.name.extract();
    if (
      !name ||
      !this.members.every((member) => member.type.kind === "Object")
    ) {
      throw new Error("not implemented");
    }
    return new AbstractCompoundType.GraphqlType(
      code`${name}.GraphQL`,
      this.reusables,
    );
  }

  @Memoize()
  override get jsTypes(): AbstractCompoundType<
    AbstractDiscriminatedUnionType.Member<MemberTypeT>,
    MemberTypeT
  >["jsTypes"] {
    const jsTypes: AbstractCompoundType.JsType[] = [];
    for (const member of this.members) {
      for (const memberJsType of member.type.jsTypes) {
        if (
          !jsTypes.some((jsType) =>
            AbstractCompoundType.JsType.equals(jsType, memberJsType),
          )
        ) {
          jsTypes.push(memberJsType);
        }
      }
    }
    return jsTypes;
  }

  @Memoize()
  get jsonObjectType(): AbstractCompoundType<
    AbstractDiscriminatedUnionType.Member<MemberTypeT>,
    MemberTypeT
  >["jsonObjectType"] {
    return this.jsonTypeFactory.createJsonDiscriminatedUnionType(
      this.members.flatMap((member) => {
        const memberJsonObjectType = member.type.jsonObjectType;

        switch (memberJsonObjectType.kind) {
          case "JsonDiscriminatedUnion":
            return memberJsonObjectType.members;
          case "JsonObject":
            return [
              {
                discriminantValue: member.primaryDiscriminantValue,
                type: memberJsonObjectType,
              },
            ];
          case "JsonIntersection":
            if (
              memberJsonObjectType.memberTypes.every(
                (member) => member.kind === "JsonObject",
              )
            ) {
              return [
                {
                  discriminantValue: member.primaryDiscriminantValue,
                  type: memberJsonObjectType,
                },
              ];
            }
            break;
        }

        throw new Error(
          `unable to create JSON discriminated union from ${memberJsonObjectType.kind}`,
        );
      }),
      {
        name: this.name.map((name) => [name, "Json"]).extract(),
        recursive: this.recursive,
      },
    );
  }

  get jsonValueType(): AbstractCompoundType<
    AbstractDiscriminatedUnionType.Member<MemberTypeT>,
    MemberTypeT
  >["jsonValueType"] {
    return this.jsonObjectType;
  }

  @Memoize()
  get members(): readonly AbstractDiscriminatedUnionType.Member<MemberTypeT>[] {
    return this.lazyMembers();
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.UserDefinedType> {
    return new SchemaObject({
      properties: {
        ...super.schema.properties,
        members: code`members: { ${joinCode(
          this.members.map(
            ({ discriminantValues, type, primaryDiscriminantValue }) =>
              code`${literalOf(primaryDiscriminantValue)}: ${{
                discriminantValues: discriminantValues,
                type: type.schema.expression,
              }}`,
          ),
          { on: "," },
        )} }`,
      },
      type: new SchemaObject.UserDefinedType({
        members: {
          ...super.schema.type.members,
          members: code`members: { ${joinCode(
            this.members.map(
              ({ type, primaryDiscriminantValue }) =>
                code`readonly ${literalOf(primaryDiscriminantValue)}: ${{
                  discriminantValues: code`readonly (number | string)[]`,
                  type: type.schema.type.expression,
                }}`,
            ),
            { on: ";" },
          )} }`,
        },
        name: super.schema.type.name,
      }),
      variable: super.schema.variable,
    });
  }

  @Memoize()
  protected override get inlineExpression(): Code {
    return AbstractDiscriminatedUnionType_inlineExpression.call(this);
  }

  @Memoize()
  private get fromJsFunctionExpression(): Maybe<AbstractCompoundType.FromJsFunction> {
    return AbstractDiscriminatedUnionType_fromJsFunctionExpression.call(this);
  }

  protected override staticModuleDeclarations(
    name: string,
  ): Record<string, Code> {
    const staticModuleDeclarations: Record<string, Code> = {
      ...super.staticModuleDeclarations(name),
    };

    function addFunctionDeclaration(function_: Callable) {
      invariant(function_ instanceof DeclaredCallable);
      staticModuleDeclarations[function_.unqualifiedName] =
        code`export ${function_.declaration}`;
    }

    this.fromJsFunctionExpression.ifJust((fromJsFunction) => {
      staticModuleDeclarations["fromJs"] =
        code`export const fromJs = ${fromJsFunction.code};`;
    });

    if (this.configuration.features.has("Object.type")) {
      addFunctionDeclaration(this.typeGuardFunction);
    }

    return staticModuleDeclarations;
  }

  private readonly lazyMembers: () => readonly AbstractDiscriminatedUnionType.Member<MemberTypeT>[];
}

export namespace AbstractDiscriminatedUnionType {
  export type Discriminant = AbstractDiscriminatedUnionType_Discriminant;

  export interface Member<TypeT extends Type> {
    readonly discriminantValues: AbstractCompoundType.DiscriminatedType["discriminantProperty"]["values"];
    readonly primaryDiscriminantValue: AbstractCompoundType.DiscriminatedType["discriminantProperty"]["values"][number];
    readonly type: TypeT;
    readonly typeCheck: (instance: Code) => Code;
    readonly unwrap: (instance: Code) => Code;
    readonly wrap: (instance: Code) => Code;
  }
}
