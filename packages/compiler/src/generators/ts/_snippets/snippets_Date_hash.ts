import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_hash: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.hash`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const hash: ${snippets.HashFunction}<Date> = (hasher, value) => {
    hasher.update(${snippets.Date_toIsoDateString}(value));
  }
}`,
  );
