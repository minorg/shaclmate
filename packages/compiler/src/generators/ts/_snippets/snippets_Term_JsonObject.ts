import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_JsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.JsonObject`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export type JsonObject = ${snippets.Identifier_JsonObject} | ${snippets.Literal_JsonObject};
  
  export namespace JsonObject {
    export const schema = ${imports.z}.union([${snippets.Identifier_JsonObject}.schema, ${snippets.Literal_JsonObject}.schema]);
  }
}`,
  );
