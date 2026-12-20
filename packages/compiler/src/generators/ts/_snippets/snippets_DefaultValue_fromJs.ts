import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DefaultValue_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DefaultValue.fromJs`,
    code`\
namespace ${syntheticNamePrefix}DefaultValue {
  export function fromJs<ItemSourceT, ItemTargetT, DefaultNamespaceT extends ${imports.NamespaceBuilder} = ${imports.NamespaceBuilder}>(itemFromJs: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT, DefaultNamespaceT>, defaultValue: ItemSourceT): ${snippets.FromJsFunction}<ItemSourceT | undefined, ItemTargetT, DefaultNamespaceT> {
    return (value, options) => {
      if (typeof value === "undefined") {
        return itemFromJs(defaultValue, options);
      }
      return itemFromJs(value, options);
    }
  }
}`,
  );
