import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DateTime_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DateTime.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}DateTime {
  export const fromJsonObject: ${snippets.FromJsonFunction}<${snippets.TypedLiteralJsonObject}, Date, undefined> =
    (jsonObject) => ${snippets.Literal_fromJsonObject}(jsonObject).chain(${imports.LiteralDecoder}.decodeDateTimeLiteral);
}`,
  );
