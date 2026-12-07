import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_fromJsonValue: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.fromJsonValue`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function fromJsonValue<ItemJsonValueT, ItemT, ItemSchemaT>(itemFromJsonValue: ${snippets.FromJsonFunction}<ItemJsonValueT, ItemT, ItemSchemaT>): ${snippets.FromJsonFunction}<ItemJsonValueT | undefined, ${imports.Maybe}<ItemT>, ${snippets.Maybe_Schema}<ItemSchemaT>> {
    return (value, options) => {
      if (value === undefined) {
        return ${imports.Either}.of(${imports.Maybe}.empty());
      }
      const { schema, ...otherOptions } = options;
      return itemFromJsonValue(value, { schema: schema.itemType, ...otherOptions }).map(value => ${imports.Maybe}.of(value));
    };
  }
}`,
  );
