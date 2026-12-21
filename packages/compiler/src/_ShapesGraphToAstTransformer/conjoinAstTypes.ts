import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";

export function conjoinAstTypes(
  astTypes: readonly ast.Type[],
  shape: input.UndiscriminatedShape,
): Either<Error, ast.Type> {
  invariant(astTypes.length > 0);

  if (astTypes.length === 1) {
    return Either.of(astTypes[0]);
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
  for (const astType of astTypes) {
    let astStructType:
      | ast.StructDiscriminatedUnionType
      | ast.StructIntersectionType
      | ast.StructType
      | undefined;
    switch (astType.kind) {
      case "DiscriminatedUnion":
        if (astType.isStructDiscriminatedUnionType()) {
          astStructType = astType;
        }
        break;
      case "Intersection":
        if (astType.isStructIntersectionType()) {
          astStructType = astType;
        }
        break;
      case "Struct":
        astStructType = astType;
        break;
    }
    if (!astStructType) {
      return Left(
        new Error(`${shape}: unable to conjoin AST ${astType.kind} type`),
      );
    }
    astStructIntersectionType.addMember({ type: astStructType });
  }
  astStructIntersectionType.finalize();

  return Either.of(astStructIntersectionType);
}
