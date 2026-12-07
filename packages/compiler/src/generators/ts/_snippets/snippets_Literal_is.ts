import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_is: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.is`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export const is: ${snippets.TypeGuardFunction}<${imports.Literal}> =
    (value): value is ${imports.Literal} => \
      typeof value === "object" &&
      value !== null &&
      "termType" in value && value["termType"] === "Literal" &&
      "datatype" in value && ${snippets.NamedNode_is}(value["datatype"]) &&
      "equals" in value && typeof value["equals"] === "function" &&
      "language" in value && typeof value["language"] === "string" &&
      "value" in value && typeof value["value"] === "string";
}`,
  );
