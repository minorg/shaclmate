import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import { Eithers } from "../Eithers.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentValueNodeConstraints } from "./CurrentValueNodeConstraints.js";
import { isNodeShape } from "./isNodeShape.js";
import { shapeAstTypeName } from "./shapeAstTypeName.js";
import { shapeLabels } from "./shapeLabels.js";
import { transformShapeToAstType } from "./transformShapeToAstType.js";

/**
 * Try to transform a shape to a compound type (intersection or union) using some heuristics.
 */
export function transformShapeToAstCompoundType(
  this: ShapesGraphToAstTransformer,
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.Type>> {
  return Eithers.chain3(
    currentValueNodeConstraints.push(shape), // Push the current shape so the sh:and/sh:or/et al. shapes "inherit" constraints from it.
    Either.sequence(
      shape.and
        .orDefault([])
        .map((shapeIdentifier) => this.shapesGraph.shape(shapeIdentifier)),
    ),
    Either.sequence(
      shape.xone
        .orDefault([])
        .map((shapeIdentifier) => this.shapesGraph.shape(shapeIdentifier)),
    ),
  ).chain(
    ([
      currentValueNodeConstraints,
      andConstraintShapes,
      xoneConstraintShapes,
    ]) => {
      let compoundTypeKind: "Intersection" | "DiscriminatedUnion";
      // Distinguish constraints that take arbitrary shapes from those that only take node shapes
      // With the latter we'll do special transformations.
      let memberShapes: readonly input.UndiscriminatedShape[];

      if (andConstraintShapes.length > 0) {
        memberShapes = andConstraintShapes;
        compoundTypeKind = "Intersection";
      } else if (xoneConstraintShapes.length > 0) {
        memberShapes = xoneConstraintShapes;
        compoundTypeKind = "DiscriminatedUnion";
      } else {
        return Either.of(Maybe.empty());
      }

      invariant(memberShapes.length > 0);

      const memberDiscriminantValues = new Set<number | string>();
      const compoundType: ast.IntersectionType | ast.DiscriminatedUnionType =
        new (
          compoundTypeKind === "Intersection"
            ? ast.IntersectionType
            : ast.DiscriminatedUnionType
        )({
          comments: shape.comments,
          labels: shapeLabels(shape),
          name: shapeAstTypeName.call(this, shape),
          shapeIdentifier: shape.$identifier(),
          synthetic: false,
        });

      if (memberShapes.length === 1) {
        return transformShapeToAstType
          .call(this, currentValueNodeConstraints, memberShapes[0])
          .map(Maybe.of);
      }

      // Put a placeholder in the cache to deal with cyclic references
      this.cachedAstTypesByShapeIdentifier.set(
        shape.$identifier(),
        compoundType,
      );

      return Either.sequence(
        memberShapes.map((memberShape) =>
          transformShapeToAstType.call(
            this,
            currentValueNodeConstraints,
            memberShape,
          ),
        ),
      )
        .chain(
          (
            memberShapeTypes,
          ): Either<
            Error,
            Maybe<ast.IntersectionType | ast.DiscriminatedUnionType>
          > => {
            for (let memberI = 0; memberI < memberShapes.length; memberI++) {
              const memberShape = memberShapes[memberI];
              const memberType = memberShapeTypes[memberI];

              if (!ast.IntersectionType.isMemberType(memberType)) {
                return Left(
                  new Error(
                    `${shape} has an invalid member type kind "${memberType.kind}"`,
                  ),
                );
              }

              // Check for duplicate types
              for (const [
                existingMemberI,
                existingMemberType,
              ] of memberShapeTypes.entries()) {
                if (existingMemberI === memberI) {
                  continue;
                }
                if (ast.Type.equals(memberType, existingMemberType)) {
                  return Left(
                    new Error(
                      `${shape} has duplicate ${compoundTypeKind} member type: ${memberType}`,
                    ),
                  );
                }
              }

              // Check for duplicate discriminant values
              let memberDiscriminantValue: number | string | undefined;
              if (compoundTypeKind === "DiscriminatedUnion") {
                if (isNodeShape(memberShape)) {
                  memberDiscriminantValue =
                    memberShape.discriminantValue.extract();
                }
                if (memberDiscriminantValue) {
                  if (memberDiscriminantValues.has(memberDiscriminantValue)) {
                    return Left(
                      new Error(
                        `${shape} member ${memberShape} has a duplicate discriminant value: ${memberDiscriminantValue}`,
                      ),
                    );
                  }
                  memberDiscriminantValues.add(memberDiscriminantValue);
                }
              }

              compoundType.addMember({
                discriminantValue: Maybe.fromNullable(memberDiscriminantValue),
                type: memberType,
              });
            }

            compoundType.finalize();

            return Either.of(Maybe.of(compoundType));
          },
        )
        .ifLeft(() =>
          this.cachedAstTypesByShapeIdentifier.delete(shape.$identifier()),
        );
    },
  );
}
