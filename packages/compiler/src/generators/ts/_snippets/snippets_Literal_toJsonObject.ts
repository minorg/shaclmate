import { xsd } from "@tpluscode/rdf-ns-builders";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_toJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.toJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Literal {    
  export const toJsonObject: ${snippets.ToJsonFunction}<${imports.Literal}, ${snippets.Literal_JsonObject}> =
    (literal) => {
      const jsonObject: ${snippets.Literal_JsonObject} = { "@value": literal.value };
      if (literal.language.length > 0) {
        jsonObject["@language"] = literal.language;
      }
      if (literal.datatype.value !== "${xsd.string.value}") {
        jsonObject["@type"] = literal.datatype.value;
      }
      return jsonObject;
    }
}`,
  );
