import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LangString_toJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LangString.toJsonObject`,
    code`\
namespace ${syntheticNamePrefix}LangString {
  export const toJsonObject: ${snippets.ToJsonFunction}<${imports.Literal}, ${snippets.LangString_JsonObject}> =
    (literal) => ({ "@language": literal.language, "@value": literal.value });
}`,
  );
