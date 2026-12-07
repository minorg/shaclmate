import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Boolean_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Boolean.is`,
    code`\
namespace ${syntheticNamePrefix}Boolean {
  export const is: ${snippets.TypeGuardFunction}<boolean> = (value) => typeof value === "boolean";
}`,
  );
