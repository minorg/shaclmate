import { Either, Left } from "purify-ts";
import { invariant } from "ts-invariant";
import type * as ast from "../ast/index.js";
import { mergeAstStructTypes } from "./mergeAstStructTypes.js";

export function mergeAstTypes(
  astTypes: readonly ast.Type[],
  { shapeIdentifier }: { shapeIdentifier: ast.AbstractType["shapeIdentifier"] },
): Either<Error, ast.Type> {
  if (astTypes.length === 1) {
    return Either.of(astTypes[0]);
  }
  invariant(astTypes.length > 0);

  const astStructTypes = astTypes.filter(
    (astType) => astType.kind === "Struct",
  );
  if (astStructTypes.length === astTypes.length) {
    return mergeAstStructTypes(astStructTypes, { shapeIdentifier });
  }

  return Left(new Error(`unable to merge AST types: ${astTypes}`));
}
