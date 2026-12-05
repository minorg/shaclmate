import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_Filter: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.Filter`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export interface Filter {
    readonly in?: readonly ${imports.NamedNode}[];
  }
}`,
  );
