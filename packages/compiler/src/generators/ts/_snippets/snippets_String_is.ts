import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.is`,
    code`\
namespace ${syntheticNamePrefix}String {
  export const is: ${snippets.TypeGuardFunction}<string> = (value) => typeof value === "string";
}`,
  );
