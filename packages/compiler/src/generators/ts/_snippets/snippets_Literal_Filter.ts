import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_Filter: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.Filter`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export type Filter = Omit<${snippets.Term_Filter}<${imports.Literal}>, "typeIn">;
}`,
  );
