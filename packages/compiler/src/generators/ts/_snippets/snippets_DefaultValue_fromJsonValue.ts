import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DefaultValue_fromJsonValue: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DefaultValue.fromJsonValue`,
    code`\
export namespace ${syntheticNamePrefix}DefaultValue {    
  export function fromJsonValue<ItemJsonValueT, ItemT, ItemSchemaT>(itemFromJsonValue: ${snippets.FromJsonFunction}<ItemJsonValueT, ItemT, ItemSchemaT>): ${snippets.FromJsonFunction}<ItemJsonValueT, ItemT, ${snippets.DefaultValue_Schema}<ItemSchemaT>> {
    return (jsonValue, options) => {
      const { schema, ...otherOptions } = options;
      return itemFromJsonValue(jsonValue, { schema: schema.itemType, ...otherOptions });
    }
  }
}`,
  );
