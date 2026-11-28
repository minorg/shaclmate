import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DateTime_hash: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DateTime.hash`,
    code`\
namespace ${syntheticNamePrefix}DateTime {    
  export const hash: ${snippets.HashFunction}<Date> = (hasher, value) => {
    hasher.update(value.toISOString());
  }
}`,
  );
