import type { Literal } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";

export function langStringOrStringToLiteral(
  langStringOrString: Literal | string,
): Literal {
  return typeof langStringOrString === "string"
    ? dataFactory.literal(langStringOrString)
    : langStringOrString;
}
