import type { Literal } from "@rdfjs/types";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";

export function mergeAstLabels(
  astLabels: ast.LabelsByType[],
): ast.LabelsByType {
  if (astLabels.length === 1) {
    return astLabels[0];
  }
  invariant(astLabels.length > 0);

  const merged: Record<ast.LabelType, Literal[]> = {
    alternative: [],
    hidden: [],
    name: [],
    preferred: [],
    unqualified: [],
  };

  for (const astLabels_ of astLabels) {
    for (const labelType of ast.labelTypes) {
      for (const label of astLabels_[labelType]) {
        if (
          !merged[labelType].some((existingLabel) =>
            existingLabel.equals(label),
          )
        ) {
          merged[labelType].push(label);
        }
      }
    }
  }

  return new ast.LabelsByType(merged);
}
