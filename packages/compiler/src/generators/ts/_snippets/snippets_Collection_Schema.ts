import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Collection_Schema: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Collection.Schema`,
    code`\
namespace ${syntheticNamePrefix}Collection {
  export interface Schema<ItemSchemaT> {
    readonly itemType: ItemSchemaT;
    readonly kind: "List" | "Set";
    readonly minCount?: number;
  }
}`,
  );
