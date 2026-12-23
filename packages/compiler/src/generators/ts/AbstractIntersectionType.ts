import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { AbstractIntersectionType_equalsFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_equalsFunction.js";
import { AbstractIntersectionType_filterFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_filterFunction.js";
import { AbstractIntersectionType_hashFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_hashFunction.js";
import { AbstractIntersectionType_toLoggableFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_toLoggableFunction.js";
import { AbstractIntersectionType_toStringFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_toStringFunction.js";
import { AbstractIntersectionType_valueSparqlConstructTriplesFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_valueSparqlConstructTriplesFunction.js";
import { AbstractIntersectionType_valueSparqlWherePatternsFunctionExpression } from "./_AbstractIntersectionType/AbstractIntersectionType_valueSparqlWherePatternsFunction.js";
import { AbstractCompoundType } from "./AbstractCompoundType.js";
import type { ObjectType } from "./ObjectType.js";
import { SchemaObject } from "./SchemaObject.js";
import type { Type } from "./Type.js";
import { type Code, code, joinCode } from "./ts-poet-wrapper.js";

export abstract class AbstractIntersectionType<
  MemberTypeT extends Type,
> extends AbstractCompoundType<
  AbstractIntersectionType.Member<MemberTypeT>,
  MemberTypeT
> {
  protected override equalsFunctionExpression =
    AbstractIntersectionType_equalsFunctionExpression;
  protected override filterFunctionExpression =
    AbstractIntersectionType_filterFunctionExpression;
  protected override hashFunctionExpression =
    AbstractIntersectionType_hashFunctionExpression;
  protected override toLoggableFunctionExpression =
    AbstractIntersectionType_toLoggableFunctionExpression;
  protected override toStringFunctionExpression =
    AbstractIntersectionType_toStringFunctionExpression;
  protected override valueSparqlConstructTriplesFunctionExpression =
    AbstractIntersectionType_valueSparqlConstructTriplesFunctionExpression;
  protected valueSparqlWherePatternsFunctionExpression =
    AbstractIntersectionType_valueSparqlWherePatternsFunctionExpression;

  override readonly fromJsFunction: AbstractCompoundType<
    AbstractIntersectionType.Member<MemberTypeT>,
    MemberTypeT
  >["fromJsFunction"] = Maybe.empty();
  override readonly graphqlArgs: AbstractCompoundType<
    AbstractIntersectionType.Member<MemberTypeT>,
    MemberTypeT
  >["graphqlArgs"] = Maybe.empty();
  readonly identifierProperty: Maybe<ObjectType.IdentifierProperty>;
  abstract override readonly kind: "ObjectIntersection" | "Intersection";
  readonly members: readonly AbstractIntersectionType.Member<MemberTypeT>[];
  override readonly recursive: boolean;
  override readonly validationFunction: AbstractCompoundType<
    AbstractIntersectionType.Member<MemberTypeT>,
    MemberTypeT
  >["validationFunction"] = Maybe.empty();

  constructor({
    identifierProperty,
    members,
    recursive,
    ...superParameters
  }: {
    identifierProperty: Maybe<ObjectType.IdentifierProperty>;
    members: readonly AbstractIntersectionType.Member<MemberTypeT>[];
    recursive: boolean;
    synthetic: boolean;
  } & ConstructorParameters<
    typeof AbstractCompoundType<
      AbstractIntersectionType.Member<MemberTypeT>,
      MemberTypeT
    >
  >[0]) {
    super(superParameters);
    this.identifierProperty = identifierProperty;
    invariant(members.length >= 2);
    this.members = members;
    this.recursive = recursive;
  }

  @Memoize()
  override get graphqlType(): AbstractCompoundType.GraphqlType {
    throw new Error("not implemented");
  }

  @Memoize()
  override get jsTypes(): AbstractCompoundType<
    AbstractIntersectionType.Member<MemberTypeT>,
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
    invariant(jsTypes.length === 1);
    return jsTypes;
  }

  @Memoize()
  protected override get inlineExpression(): Code {
    return joinCode(
      this.members.map((member) => member.type.expression),
      { on: " & " },
    );
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.UserDefinedType> {
    return new SchemaObject({
      properties: {
        ...super.schema.properties,
        members: code`members: [${joinCode(
          this.members.map(({ type }) => type.schema.expression),
          { on: "," },
        )}] as const`,
      },
      type: new SchemaObject.UserDefinedType({
        members: {
          ...super.schema.type.members,
          members: code`members: Readonly<[${joinCode(
            this.members.map(({ type }) => type.schema.type.expression),
            { on: ", " },
          )}]>`,
        },
        name: super.schema.type.name,
      }),
      variable: super.schema.variable,
    });
  }

  protected filterTypeExpression(): Code {
    return joinCode(
      this.members.map(({ type }) => type.filterType),
      { on: " & " },
    );
  }
}

export namespace AbstractIntersectionType {
  export type DiscriminatedType = AbstractCompoundType.DiscriminatedType;
  export type JsonType = AbstractCompoundType.JsonType;
  export interface Member<TypeT extends Type> {
    readonly type: TypeT;
  }
  export const ObjectSetType = AbstractCompoundType.ObjectSetType;
  export type ObjectSetType = AbstractCompoundType.ObjectSetType;
}
