import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_isTerm: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.isTerm`,
    code`\
namespace ${syntheticNamePrefix}Term {
  export const isTerm: ${snippets.TypeGuardFunction}<${snippets.Term}> =
    (value) => ${snippets.BlankNode_isBlankNode}(value) || ${snippets.Literal_isLiteral}(value) || ${snippets.NamedNode_isNamedNode}(value);
}`,
  );
