import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BlankNode_is: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BlankNode.is`,
    code`\
namespace ${syntheticNamePrefix}BlankNode {
  export const is: ${snippets.TypeGuardFunction}<${imports.BlankNode}> =
    (value): value is ${imports.BlankNode} => \
      typeof value === "object" &&
      value !== null &&
      "termType" in value && value["termType"] === "BlankNode" &&
      "equals" in value && typeof value["equals"] === "function" &&
      "value" in value && typeof value["value"] === "string";
}`,
  );
