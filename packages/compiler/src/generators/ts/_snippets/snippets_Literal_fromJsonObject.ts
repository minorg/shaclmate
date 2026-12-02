import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export const fromJsonObject: ${snippets.FromJsonFunction}<${snippets.Literal_JsonObject}, ${imports.Literal}, undefined> = 
    (jsonObject) => ${imports.Right}(
      ${imports.dataFactory}.literal(
        jsonObject["@value"],
        jsonObject["@language"] !== undefined
          ? jsonObject["@language"]
          : (
              jsonObject["@type"] !== undefined
              ? ${imports.dataFactory}.namedNode(jsonObject["@type"]!)
              : undefined
            )
      )
    );
}`,
  );
