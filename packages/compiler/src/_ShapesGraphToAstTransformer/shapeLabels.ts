import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import { langStringOrStringToLiteral } from "./langStringOrStringToLiteral.js";

export function shapeLabels(
  shape: input.UndiscriminatedShape,
): ast.LabelsByType {
  return new ast.LabelsByType({
    alternative: shape.altLabels.map(langStringOrStringToLiteral),
    hidden: shape.hiddenLabels.map(langStringOrStringToLiteral),
    preferred: shape.prefLabels.map(langStringOrStringToLiteral),
    unqualified: shape.labels,
  });
}
