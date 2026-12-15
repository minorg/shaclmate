import { Either, Maybe } from "purify-ts";
import type * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { InheritedConstraints } from "./InheritedConstraints.js";
import { transformShapeToAstType } from "./transformShapeToAstType.js";

export function transformShapeNodeConstraintToAstType(
  this: ShapesGraphToAstTransformer,
  shape: input.UndiscriminatedShape,
  inheritedConstraints: InheritedConstraints,
): Either<Error, Maybe<ast.Type>> {
  // If the shape has an sh:node itself then transform that instead
  if (!shape.node.isJust()) {
    return Either.of(Maybe.empty());
  }

  return this.shapesGraph
    .nodeShape(shape.node.unsafeCoerce())
    .chain((nodeShape) =>
      transformShapeToAstType.call(this, nodeShape, inheritedConstraints),
    )
    .map((astType) => {
      if (astType.kind === "Struct" && shape.classes.length > 0) {
        astType = astType.with({ shaclTypes: shape.classes });
      }
      return Maybe.of(astType);
    });
}
