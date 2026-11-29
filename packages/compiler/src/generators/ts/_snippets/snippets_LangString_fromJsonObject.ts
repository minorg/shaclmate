import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LangString_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LangString.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}LangString {
  export const fromJsonObject: ${snippets.FromJsonFunction}<${snippets.LangString_JsonObject}, ${imports.Literal}, ${snippets.LangString_Schema}> = 
    (jsonObject) => ${imports.Either}.of<Error, ${imports.Literal}>(${imports.dataFactory}.literal(jsonObject["@value"], jsonObject["@language"]))
}`,
  );
