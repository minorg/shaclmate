import { Either, Maybe } from "purify-ts";

import type * as ast from "../ast/index.js";
import type * as input from "../input/index.js";

import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { InheritedConstraints } from "./InheritedConstraints.js";
import { transformShapeToAstType } from "./transformShapeToAstType.js";

export function transformShapeNodeConstraintToAstType(
  this: ShapesGraphToAstTransformer,
  inheritedConstraints: InheritedConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.Type>> {
  // If the shape has an sh:node itself then transform that instead
  if (!shape.node.isJust()) {
    return Either.of(Maybe.empty());
  }

  inheritedConstraints.push(shape);
  try {
    return this.shapesGraph
      .nodeShape(shape.node.unsafeCoerce())
      .chain((nodeShape) =>
        transformShapeToAstType.call(this, inheritedConstraints, nodeShape),
      )
      .map(Maybe.of);
  } finally {
    inheritedConstraints.pop(shape);
  }
}
