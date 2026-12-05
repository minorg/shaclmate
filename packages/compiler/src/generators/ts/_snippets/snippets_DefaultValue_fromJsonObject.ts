import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DefaultValue_fromJsonObject: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DefaultValue.fromJsonObject`,
    code`\
export namespace ${syntheticNamePrefix}DefaultValue {
  export function fromJsonObject<ItemJsonObjectT extends object, ItemT, ItemSchemaT>(itemFromJsonObject: ${snippets.FromJsonFunction}<ItemJsonObjectT, ItemT, ItemSchemaT>): ${snippets.FromJsonFunction}<ItemJsonObjectT, ItemT, ${snippets.DefaultValue_Schema}<ItemSchemaT>> {
    return (jsonObject, options) => {
      const { schema, ...otherOptions } = options;
      return itemFromJsonObject(jsonObject, { schema: schema.itemType, ...otherOptions });
    }
  }
}`,
  );
