import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_isNamedNode: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.isNamedNode`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export const isNamedNode: ${snippets.TypeGuardFunction}<${imports.NamedNode}> =
    (value) => \
      typeof value === "object" &&
      value["termType"] === "NamedNode" &&
      typeof value["equals"] === "function" &&
      typeof value["value"] === "string";
}`,
  );
