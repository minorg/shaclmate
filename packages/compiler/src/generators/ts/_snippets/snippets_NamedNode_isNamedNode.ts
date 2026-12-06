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
    (value): value is ${imports.NamedNode} => \
      typeof value === "object" &&
      value !== null &&
      "termType" in value && value["termType"] === "NamedNode" &&
      "equals" in value && typeof value["equals"] === "function" &&
      "value" in value && typeof value["value"] === "string";
}`,
  );
