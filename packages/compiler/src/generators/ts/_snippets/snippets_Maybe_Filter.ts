import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_Filter: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.Filter`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export type Filter<ItemFilterT> = ItemFilterT | null;
}`,
  );
