import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DefaultValue_fromJs: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DefaultValue.fromJs`,
    code`\
export namespace ${syntheticNamePrefix}DefaultValue {
  export function fromJs<ItemSourceT, ItemTargetT>(itemFromJs: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT>, defaultValue: ItemSourceT): ${snippets.FromJsFunction}<ItemSourceT | undefined, ItemTargetT> {
    return (value, options) => {
      if (typeof value === "undefined") {
        return itemFromJs(defaultValue, options);
      }
      return itemFromJs(value, options);
    }
  }
}`,
  );
