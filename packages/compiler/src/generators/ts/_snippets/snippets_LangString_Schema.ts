import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LangString_Schema: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LangString.Schema`,
    code`\
namespace ${syntheticNamePrefix}LangString {    
  export type Schema = Omit<${snippets.Literal_Schema}, "kind"> & { readonly kind: "LangString"; };
}`,
  );
