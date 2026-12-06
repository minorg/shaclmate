import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BlankNode_isBlankNode: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BlankNode.isBlankNode`,
    code`\
namespace ${syntheticNamePrefix}BlankNode {
  export const isBlankNode: ${snippets.TypeGuardFunction}<${imports.BlankNode}> =
    (value) => \
      typeof value === "object" &&
      value["termType"] === "BlankNode" &&
      typeof value["equals"] === "function" &&
      typeof value["value"] === "string";
}`,
  );
