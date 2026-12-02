import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_JsonObject: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.JsonObject`,
    code`\
namespace ${syntheticNamePrefix}Literal {    
  export interface JsonObject {
    "@language"?: string;
    "@type"?: string;
    "@value": string;
  }
  
  export namespace JsonObject {
    export const schema = ${imports.z}.object({
      "@language": ${imports.z}.string().min(1).optional(),
      "@type": ${imports.z}.string().min(1).optional(),
      "@value": ${imports.z}.string().min(1)
    });
  }
}`,
  );
