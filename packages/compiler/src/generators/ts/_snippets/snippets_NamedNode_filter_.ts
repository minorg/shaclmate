import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_filter_: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.filter`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export const filter: ${snippets.FilterFunction}<${snippets.NamedNode_Filter}, ${imports.NamedNode}> = (filter, value) => {
    if (filter.in !== undefined && !filter.in.some(inValue => inValue.equals(value))) {
      return false;
    }

    return true;
  }
}`,
  );
