import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_hash: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term_hash`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export const hash: ${snippets.HashFunction}<${snippets.Term}> = (hasher, value) => {
    hasher.update(value.termType);
    hasher.update(value.value);
    if (value.termType === "Literal") {
      hasher.update(value.datatype.value);
      hasher.update(value.language);
    }
  }
}`,
  );
