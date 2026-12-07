import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Collection_Filter: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Collection.Filter`,
    code`\
namespace ${syntheticNamePrefix}Collection {    
  export type Filter<ItemFilterT> = ItemFilterT & {
    readonly ${syntheticNamePrefix}maxCount?: number;
    readonly ${syntheticNamePrefix}minCount?: number;
  };
}`,
  );
