import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_List_toJsonObject: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}List.toJsonObject`,
    code`\
namespace ${syntheticNamePrefix}List {    
  export function toJsonObject<ItemT, ItemJsonValueT>(itemToJsonValue: ${snippets.ToJsonFunction}<ItemT, ItemJsonValueT>): ${snippets.ToJsonFunction}<readonly ItemT[], { "@list": ItemJsonValueT[] }> {
    return (values) => ({ "@list": values.map(itemToJsonValue) });
  }
}`,
  );
