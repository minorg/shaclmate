import { Either, Maybe } from "purify-ts";

import type * as ast from "../ast/index.js";
import type * as input from "../input/index.js";

import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentValueNodeConstraints } from "./CurrentValueNodeConstraints.js";
import { transformShapeToAstType } from "./transformShapeToAstType.js";

export function transformShapeNodeConstraintToAstType(
  this: ShapesGraphToAstTransformer,
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.Type>> {
  // If the shape has an sh:node itself then transform that instead
  const shapeNode = shape.node.extract();
  if (!shapeNode) {
    return Either.of(Maybe.empty());
  }

  return currentValueNodeConstraints
    .push(shape) // Push the current shape so the sh:node "inherits" constraints from it. Both apply to the current value node.
    .chain((currentValueNodeConstraints) =>
      this.shapesGraph
        .nodeShape(shapeNode)
        .chain((nodeShape) =>
          transformShapeToAstType.call(
            this,
            currentValueNodeConstraints,
            nodeShape,
          ),
        )
        .map(Maybe.of),
    );
}
