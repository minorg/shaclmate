import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LangString_JsonObject: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LangString.JsonObject`,
    code`\
namespace ${syntheticNamePrefix}LangString {    
  export interface JsonObject {
    "@language": string;
    "@value": string;
  }
    
  export namespace JsonObject {
    export const schema = ${imports.z}.object({
      "@language": ${imports.z}.string().min(1),
      "@value": ${imports.z}.string().min(1)
    });
  }
}`,
  );
