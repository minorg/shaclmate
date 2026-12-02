import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const fromJsonObject: ${snippets.FromJsonFunction}<${snippets.TypedLiteralJsonObject}, Date, undefined> = 
    (jsonObject) => ${snippets.Literal_fromJsonObject}(jsonObject).chain(${imports.LiteralDecoder}.decodeDateLiteral);
}`,
  );
