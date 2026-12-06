import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Set_fromJsArray: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Set.fromJsArray`,
    code`\
namespace ${syntheticNamePrefix}Set {
  export function fromJsArray<DefaultNamespaceT extends ${imports.NamespaceBuilder}, ItemSourceT, ItemTargetT>(itemFromJs: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT, DefaultNamespaceT>): ${snippets.FromJsFunction}<readonly ItemSourceT[] | undefined, readonly ItemTargetT[], DefaultNamespaceT> {
    return (value, options) => (typeof value === "undefined" ? ${imports.Either}.of([]) : ${imports.Either}.sequence(value.map(value => itemFromJs(value, options)))) as ${imports.Either}<Error, readonly ItemTargetT[]>;
  }
}`,
  );
