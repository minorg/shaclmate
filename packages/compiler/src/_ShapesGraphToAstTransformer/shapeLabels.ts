import type { Literal } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import { isNodeShape } from "./isNodeShape.js";
import { langStringOrStringToLiteral } from "./langStringOrStringToLiteral.js";

export function shapeLabels(
  shape: input.UndiscriminatedShape,
): ast.LabelsByType {
  let names: Literal[] = [];
  if (!isNodeShape(shape)) {
    names = names.concat(
      (shape as input.PropertyShape).names.map(langStringOrStringToLiteral),
    );
  }
  shape.shaclmateName.ifJust((shaclmateName) => {
    names.push(dataFactory.literal(shaclmateName));
  });

  return new ast.LabelsByType({
    alternative: shape.altLabels.map(langStringOrStringToLiteral),
    hidden: shape.hiddenLabels.map(langStringOrStringToLiteral),
    name: names,
    unqualified: shape.labels,
  });
}
