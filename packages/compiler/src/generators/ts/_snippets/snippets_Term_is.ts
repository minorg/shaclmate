import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.is`,
    code`\
namespace ${syntheticNamePrefix}Term {
  export const is: ${snippets.TypeGuardFunction}<${snippets.Term}> =
    (value) => ${snippets.BlankNode_is}(value) || ${snippets.Literal_is}(value) || ${snippets.NamedNode_is}(value);
}`,
  );
