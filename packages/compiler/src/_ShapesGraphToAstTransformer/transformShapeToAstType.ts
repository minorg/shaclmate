import { Either, Left, type Maybe } from "purify-ts";
import type * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import { mergeAstTypes } from "./mergeAstTypes.js";
import type { ShapeStack } from "./ShapeStack.js";
import { transformShapeNodeConstraintToAstType } from "./transformShapeNodeConstraintToAstType.js";
import { transformShapeToAstCompoundType } from "./transformShapeToAstCompoundType.js";
import { transformShapeToAstListType } from "./transformShapeToAstListType.js";
import { transformShapeToAstStructType } from "./transformShapeToAstStructType.js";
import { transformShapeToAstTermType } from "./transformShapeToAstTermType.js";

const tryTransformShapeToAstTypeMethods = [
  transformShapeToAstListType, // List type must be before compound type since a list shape uses sh:xone
  transformShapeToAstCompoundType,
  transformShapeNodeConstraintToAstType,
  transformShapeToAstStructType,
];

/**
 * Try to transform a shape to an AST type using some heuristics. All shape -> AST type transformation calls should go through this function,
 * not the other transformShapeToAst*Type functions directly.
 */
export function transformShapeToAstType(
  this: ShapesGraphToAstTransformer,
  shape: input.UndiscriminatedShape,
  shapeStack: ShapeStack,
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

  // Every transformShapeToAst*Type returns Either<Error, Maybe<ast.Type>>:
  //   1. Left/Error: the shape was the expected type but the transformation failed
  //   2. Right+Nothing = the shape wasn't the expected type
  //   3. Right+Some = the shape was the expected type and the transformation succeeded

  // Multiple transformations may succeed. In that case we need to merge the types.
  const astTypes: ast.Type[] = [];

  for (const tryTransformShapeToAstTypeMethod of tryTransformShapeToAstTypeMethods) {
    const astTypeEither = tryTransformShapeToAstTypeMethod.call(
      this,
      shape,
      shapeStack,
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
      .call(this, shape, shapeStack)
      .ifRight((astType) => {
        this.cachedAstTypesByShapeIdentifier.set(shape.$identifier(), astType);
      });
  }

  return mergeAstTypes(astTypes, { shapeIdentifier: shape.$identifier() });
}
