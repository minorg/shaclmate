import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_List_convert: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}List.convert`,
    code`\
namespace ${syntheticNamePrefix}List {
  export function convert<DefaultNamespaceT extends ${imports.NamespaceBuilder}, ItemSourceT, ItemTargetT>(convertToItem: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT, DefaultNamespaceT>): ${snippets.FromJsFunction}<readonly ItemSourceT[], readonly ItemTargetT[], DefaultNamespaceT> {
    return (value, options) => ${imports.Either}.sequence(value.map(value => convertToItem(value, options))) as ${imports.Either}<Error, readonly ItemTargetT[]>;
  }
}`,
  );
