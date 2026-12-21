import { Either, Maybe } from "purify-ts";

import type * as ast from "../ast/index.js";
import type * as input from "../input/index.js";

import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentConstraints } from "./CurrentConstraints.js";
import { transformShapeToAstType } from "./transformShapeToAstType.js";

export function transformShapeNodeConstraintToAstType(
  this: ShapesGraphToAstTransformer,
  currentConstraints: CurrentConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.Type>> {
  currentConstraints.ensureTopShape(shape);

  // If the shape has an sh:node itself then transform that instead
  const shapeNode = shape.node.extract();
  if (!shapeNode) {
    return Either.of(Maybe.empty());
  }

  return this.shapesGraph
    .nodeShape(shapeNode)
    .chain((nodeShape) =>
      transformShapeToAstType.call(this, currentConstraints, nodeShape),
    )
    .map(Maybe.of);
}
