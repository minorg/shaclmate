import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.is`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const is: ${snippets.TypeGuardFunction}<Date> = (value) => value instanceof Date;
}`,
  );
