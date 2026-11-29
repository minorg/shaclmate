import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_equals: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.equals`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const equals: ${snippets.EqualsFunction}<Date> = (left, right) =>
    ${snippets.EqualsResult}.fromBooleanEqualsResult(
      left,
      right,
      left.getTime() === right.getTime(),
    );
}`,
  );
