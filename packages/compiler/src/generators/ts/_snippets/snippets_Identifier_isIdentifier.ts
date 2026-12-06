import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Identifier_isIdentifier: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Identifier.isIdentifier`,
    code`\
namespace ${syntheticNamePrefix}Identifier {
  export const isIdentifier: ${snippets.TypeGuardFunction}<${snippets.Identifier}> =
    (value) => ${snippets.BlankNode_isBlankNode}(value) || ${snippets.NamedNode_isNamedNode}(value);
}`,
  );
