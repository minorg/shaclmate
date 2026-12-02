import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_filter_: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.filter`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export const filter: ${snippets.FilterFunction}<${snippets.Literal_Filter}, ${imports.Literal}> = (filter, value) => 
    ${snippets.Term_filter_}(filter, value);
}`,
  );
