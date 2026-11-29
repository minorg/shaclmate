import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_jsonSchema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.jsonSchema`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const jsonSchema = ${imports.z}.coerce.date().transform((v) => v.toISOString().slice(0, 10));
}`,
  );
