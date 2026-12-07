import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Identifier_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Identifier.is`,
    code`\
namespace ${syntheticNamePrefix}Identifier {
  export const is: ${snippets.TypeGuardFunction}<${snippets.Identifier}> =
    (value) => ${snippets.BlankNode_is}(value) || ${snippets.NamedNode_is}(value);
}`,
  );
