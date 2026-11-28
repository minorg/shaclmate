import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DateTime_jsonSchema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DateTime.jsonSchema`,
    code`\
namespace ${syntheticNamePrefix}DateTime {    
  export const jsonSchema = ${imports.z}.coerce.date().transform((v) => v.toISOString());
}`,
  );
