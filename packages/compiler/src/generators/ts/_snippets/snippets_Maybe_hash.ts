import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_hash: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.hash`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function hash<ItemT>(hashItem: ${snippets.HashFunction}<ItemT>): ${snippets.HashFunction}<${imports.Maybe}<ItemT>> {
    return (hasher, value) => {
      value.ifJust(value => {
        hashItem(hasher, value);
      });
    }
  }
}`,
  );
