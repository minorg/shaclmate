import type { Literal } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import { isNodeShape } from "./isNodeShape.js";
import { langStringOrStringToLiteral } from "./langStringOrStringToLiteral.js";

export function shapeLabels(
  shape: input.UndiscriminatedShape,
): ast.LabelsByType {
  return new ast.LabelsByType({
    alternative: shape.altLabels.map(langStringOrStringToLiteral),
    hidden: shape.hiddenLabels.map(langStringOrStringToLiteral),
    name: !isNodeShape(shape)
      ? (shape as input.PropertyShape).names.map(langStringOrStringToLiteral)
      : undefined,
    preferred: shape.prefLabels.map(langStringOrStringToLiteral),
    unqualified: shape.labels,
  });
}
