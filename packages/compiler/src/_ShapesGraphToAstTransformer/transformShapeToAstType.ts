import { Either, Left, type Maybe } from "purify-ts";
import type * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentConstraints } from "./CurrentConstraints.js";
import { conjoinAstTypes } from "./conjoinAstTypes.js";
import { transformShapeToAstCompoundType } from "./transformShapeToAstCompoundType.js";
import { transformShapeToAstListType } from "./transformShapeToAstListType.js";
import { transformShapeToAstStructType } from "./transformShapeToAstStructType.js";
import { transformShapeToAstTermType } from "./transformShapeToAstTermType.js";

/**
 * Try to transform a shape to an AST type using some heuristics. All shape -> AST type transformation calls should go through this function,
 * not the other transformShapeToAst*Type functions directly.
 */
export function transformShapeToAstType(
  this: ShapesGraphToAstTransformer,
  currentConstraints: CurrentConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, ast.Type> {
  if (shape.ignore) {
    // ShapesGraphToAstTransformer and the property shape -> property transformation code skip shapes with .igniroe,
    // so any call to this method with a shape that has .ignore=true is a reference to an ignored shape.
    return Left(new Error(`reference to ignored ${shape}`));
  }

  const astType = this.cachedAstTypesByShapeIdentifier.get(shape.$identifier());
  if (astType) {
    return Either.of(astType);
  }

  return currentConstraints.push(shape).chain((currentConstraints) => {
    // Every transformShapeToAst*Type returns Either<Error, Maybe<ast.Type>>:
    //   1. Left/Error: the shape was the expected type but the transformation failed
    //   2. Right+Nothing = the shape wasn't the expected type
    //   3. Right+Some = the shape was the expected type and the transformation succeeded

    // A shape that's a list type can't be anything else.
    const astListTypeEither = transformShapeToAstListType.call(
      this,
      currentConstraints,
      shape,
    );
    if (astListTypeEither.isLeft()) {
      return astListTypeEither;
    }
    const astListType = (
      astListTypeEither.extract() as Maybe<ast.Type>
    ).extract();
    if (astListType) {
      return Either.of(astListType);
    }

    // Other shapes can intersect.
    const astTypes: ast.Type[] = [];
    for (const tryTransformShapeToAstTypeMethod of [
      transformShapeToAstCompoundType,
      transformShapeToAstStructType,
    ]) {
      const astTypeEither = tryTransformShapeToAstTypeMethod.call(
        this,
        currentConstraints, // Don't push the shape here, let the delegate functions do that.
        shape,
      );
      if (astTypeEither.isLeft()) {
        // Case 1: the shape was the expected type but the transformation failed
        return astTypeEither;
      }
      const astType = (astTypeEither.extract() as Maybe<ast.Type>).extract();
      if (astType) {
        // Case 3: the shape was the expected type and the transformation succeeded
        astTypes.push(astType);
      } // else Case 2: the shape wasn't the expected type
    }

    if (astTypes.length === 0) {
      // The shape didn't conform to any known types.
      // Fall back to treating the shape as a term type.
      return transformShapeToAstTermType
        .call(this, currentConstraints, shape)
        .ifRight((astType) => {
          this.cachedAstTypesByShapeIdentifier.set(
            shape.$identifier(),
            astType,
          );
        });
    }

    return conjoinAstTypes.call(this, astTypes, shape);
  });
}
