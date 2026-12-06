import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_isDate: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.isDate`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const isDate: ${snippets.TypeGuardFunction}<Date> = (value) => value instanceof Date;
}`,
  );
