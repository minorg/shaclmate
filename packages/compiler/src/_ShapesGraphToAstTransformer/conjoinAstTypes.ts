import type { NamedNode } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";

import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { arrayEquals, termEquals } from "../ast/equals.js";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";

class AstStructLikeType {
  readonly identifierType: ast.BlankNodeType | ast.IdentifierType | ast.IriType;
  readonly type: ast.StructCompoundType | ast.StructType;

  private constructor({
    identifierType,
    type,
  }: {
    identifierType: ast.BlankNodeType | ast.IdentifierType | ast.IriType;
    type: ast.StructCompoundType | ast.StructType;
  }) {
    this.identifierType = identifierType;
    this.type = type;
  }

  get hasFields(): boolean {
    return this.#hasFields(this.type);
  }

  @Memoize()
  get shaclTypes(): readonly NamedNode[] {
    return [...this.#shaclTypes(this.type)];
  }

  static fromAstType(astType: ast.Type): Either<Error, AstStructLikeType> {
    let type:
      | ast.StructDiscriminatedUnionType
      | ast.StructIntersectionType
      | ast.StructType
      | undefined;
    switch (astType.kind) {
      case "DiscriminatedUnion":
        if (astType.isStructDiscriminatedUnionType()) {
          type = astType;
        }
        break;
      case "Intersection":
        if (astType.isStructIntersectionType()) {
          type = astType;
        }
        break;
      case "Struct":
        type = astType;
        break;
    }
    if (!type) {
      return Left(new Error(`unable to conjoin AST ${astType.kind} type`));
    }

    return ast.StructCompoundType.identifierType(type).map(
      (identifierType) =>
        new AstStructLikeType({
          identifierType,
          type,
        }),
    );
  }

  /**
   * Is the left type a supertype of the right type?
   *
   * With struct intersections like
   *   type A = { a: string };
   *   type B = { b: string };
   *   type C = A & B;
   * C is a subtype of A and A is a supertype of C.
   */
  isSuperTypeOf(other: AstStructLikeType): boolean {
    if (!ast.Type.equals(this.identifierType, other.identifierType)) {
      return false;
    }

    if (this.hasFields) {
      // Don't try to calculate common fields
      return false;
    }

    invariant(this.shaclTypes.length > 0);
    invariant(other.hasFields || other.shaclTypes.length > 0);

    if (arrayEquals(termEquals)(this.shaclTypes, other.shaclTypes)) {
      return true;
    }

    return false;
  }

  #hasFields(type: ast.StructCompoundType | ast.StructType): boolean {
    switch (type.kind) {
      case "DiscriminatedUnion":
      case "Intersection":
        return type.members.some((member) => this.#hasFields(member.type));
      case "Struct":
        return type.hasFields;
    }
  }

  #shaclTypes(
    type: ast.StructCompoundType | ast.StructType,
  ): TermSet<NamedNode> {
    switch (type.kind) {
      case "DiscriminatedUnion":
        return type.members.reduce((shaclTypes, member) => {
          for (const shaclType of this.#shaclTypes(member.type)) {
            shaclTypes.add(shaclType);
          }
          return shaclTypes;
        }, new TermSet<NamedNode>());
      case "Intersection":
        return type.members.reduce((shaclTypes, member, memberI) => {
          if (memberI === 0) {
            for (const shaclType of this.#shaclTypes(member.type)) {
              shaclTypes.add(shaclType);
            }
          } else {
            shaclTypes = shaclTypes.intersection(this.#shaclTypes(member.type));
          }
          return shaclTypes;
        }, new TermSet<NamedNode>());
      case "Struct":
        return new TermSet(type.shaclTypes);
    }
  }
}

export function conjoinAstTypes(
  astTypes: readonly ast.Type[],
  shape: input.UndiscriminatedShape,
): Either<Error, ast.Type> {
  invariant(astTypes.length > 0);

  if (astTypes.length === 1) {
    return Either.of(astTypes[0]);
  }

  const astStructLikeTypes: AstStructLikeType[] = [];
  for (const astType of astTypes) {
    const astStructLikeTypeEither = AstStructLikeType.fromAstType(astType);
    if (astStructLikeTypeEither.isLeft()) {
      return astStructLikeTypeEither.mapLeft(
        (error) => new Error(`${shape}: ${error.message}`),
      );
    }

    const astStructLikeType =
      astStructLikeTypeEither.extract() as AstStructLikeType;
    if (
      !astStructLikeTypes.some((existingAstStructLikeType) =>
        astStructLikeType.isSuperTypeOf(existingAstStructLikeType),
      )
    ) {
      // If this type is a supertype of an existing type in the intersection then we don't need it.
      astStructLikeTypes.push(astStructLikeType);
    }
  }

  invariant(astStructLikeTypes.length > 0);
  if (astStructLikeTypes.length === 1) {
    return Either.of(astStructLikeTypes[0].type);
  }

  const astStructIntersectionType = new ast.IntersectionType<
    ast.StructCompoundType | ast.StructType
  >({
    comments: [],
    synthetic: false,
    labels: ast.LabelsByType.empty,
    name: Maybe.empty(),
    shapeIdentifier: shape.$identifier(),
  });
  for (const astStructLikeType of astStructLikeTypes) {
    astStructIntersectionType.addMember({ type: astStructLikeType.type });
  }
  astStructIntersectionType.finalize();

  return Either.of(astStructIntersectionType);
}
