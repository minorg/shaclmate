import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_List_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}List.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}List {    
  export function fromJsonObject<ItemJsonValueT, ItemT, ItemSchemaT>(itemFromJsonValue: ${snippets.FromJsonFunction}<ItemJsonValueT, ItemT, ItemSchemaT>): ${snippets.FromJsonFunction}<{ "@list": ItemJsonValueT[] }, ItemT[], ${snippets.Collection_Schema}<ItemSchemaT>> {
    return (jsonObject, options) => {
      const { schema, ...otherOptions } = options;
      const itemFromJsonValueOptions = { schema: schema.itemType, ...otherOptions };
      return ${imports.Either}.sequence(jsonObject["@list"].map(itemJsonValue => itemFromJsonValue(itemJsonValue, itemFromJsonValueOptions)));
    }
  }
}`,
  );
