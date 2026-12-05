import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Numeric_hash: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Numeric.hash`,
    code`\
namespace ${syntheticNamePrefix}Numeric {
  exprot const hash: ${snippets.HashFunction}<${snippets.Numeric}> = (hasher, value) => {
    hasher.update(value.toString());
  }
}`,
  );
