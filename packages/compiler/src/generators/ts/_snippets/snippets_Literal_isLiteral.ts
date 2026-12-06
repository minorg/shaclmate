import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_isLiteral: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.isLiteral`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export const isLiteral: ${snippets.TypeGuardFunction}<${imports.Literal}> =
    (value) => \
      typeof value === "object" &&
      value["termType"] === "Literal" &&
      ${snippets.NamedNode_isNamedNode}(value["datatype"]) &&
      typeof value["equals"] === "function" &&
      typeof value["language"] === "string" &&
      typeof value["value"] === "string";
}`,
  );
