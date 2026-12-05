import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_hash: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.hash`,
    code`\
namespace ${syntheticNamePrefix}String {
  export const hash: ${snippets.HashFunction}<string> = (hasher, value) => {
    hasher.update(value);
  }
}`,
  );
