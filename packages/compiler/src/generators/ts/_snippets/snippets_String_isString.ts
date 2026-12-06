import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_isString: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.isString`,
    code`\
namespace ${syntheticNamePrefix}String {
  export const isString: ${snippets.TypeGuardFunction}<string> = (value) => typeof value === "string";
}`,
  );
