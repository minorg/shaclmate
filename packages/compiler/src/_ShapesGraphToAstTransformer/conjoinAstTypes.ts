import type { BlankNode, NamedNode } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";

import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { arrayEquals, termEquals } from "../ast/equals.js";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import { isNodeShape } from "./isNodeShape.js";
import { shapeAstTypeName } from "./shapeAstTypeName.js";

class AstStructLikeType {
  private readonly identifierType:
    | ast.BlankNodeType
    | ast.IdentifierType
    | ast.IriType;
  private readonly type: ast.StructIntersectionType | ast.StructType;

  private constructor({
    identifierType,
    type,
  }: {
    identifierType: ast.BlankNodeType | ast.IdentifierType | ast.IriType;
    type: ast.StructIntersectionType | ast.StructType;
  }) {
    this.identifierType = identifierType;
    this.type = type;
  }

  toAstStructIntersectionTypeMember(
    astStructIntersectionType: ast.StructIntersectionType,
  ): { type: ast.StructIntersectionType | ast.StructType } {
    const anonymize = (
      astType: ast.StructIntersectionType | ast.StructType,
    ): ast.StructIntersectionType | ast.StructType => {
      if (!astType.name.isJust()) {
        return astType;
      }

      if (
        !astType.shapeIdentifier.equals(
          astStructIntersectionType.shapeIdentifier,
        )
      ) {
        // If astType isn't derived from the same shape as the struct intersection type,
        // the name wasn't either.
        return astType;
      }

      switch (astType.kind) {
        case "Intersection":
          return astType.with({
            name: Maybe.empty(),
          });
        case "Struct":
          return astType.with({ name: Maybe.empty() });
      }
    };

    return { type: anonymize(this.type) };
  }

  toAstType(): ast.StructCompoundType | ast.StructType {
    return this.type;
  }

  get hasFields(): boolean {
    return this.#hasFields(this.type);
  }

  @Memoize()
  get shaclTypes(): readonly NamedNode[] {
    return [...this.#shaclTypes(this.type)];
  }

  get shapeIdentifier(): BlankNode | NamedNode {
    return this.type.shapeIdentifier;
  }

  static fromAstType(astType: ast.Type): Either<Error, AstStructLikeType> {
    let type: ast.StructIntersectionType | ast.StructType | undefined;
    switch (astType.kind) {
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

  #hasFields(type: ast.StructIntersectionType | ast.StructType): boolean {
    switch (type.kind) {
      case "Intersection":
        return type.members.some((member) => this.#hasFields(member.type));
      case "Struct":
        return type.hasFields;
    }
  }

  #shaclTypes(
    type: ast.StructIntersectionType | ast.StructType,
  ): TermSet<NamedNode> {
    switch (type.kind) {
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
  this: ShapesGraphToAstTransformer,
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
    return Either.of(astStructLikeTypes[0].toAstType());
  }

  const astStructIntersectionType = new ast.IntersectionType<
    ast.StructIntersectionType | ast.StructType
  >({
    comments: [],
    export: isNodeShape(shape) ? shape.export_.orDefault(true) : true,
    labels: ast.LabelsByType.empty,
    name: shapeAstTypeName.call(this, shape),
    shapeIdentifier: shape.$identifier(),
    synthetic: false,
  });
  for (const astStructLikeType of astStructLikeTypes) {
    astStructIntersectionType.addMember(
      astStructLikeType.toAstStructIntersectionTypeMember(
        astStructIntersectionType,
      ),
    );
  }
  astStructIntersectionType.finalize();

  return Either.of(astStructIntersectionType);
}
