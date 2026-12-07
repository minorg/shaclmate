import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_MutableSet_fromJsArray: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}MutableSet.fromJsArray`,
    code`\
namespace ${syntheticNamePrefix}MutableSet {
  export function fromJsArray<DefaultNamespaceT extends ${imports.NamespaceBuilder}, ItemSourceT, ItemTargetT>(itemFromJs: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT>): ${snippets.FromJsFunction}<readonly ItemSourceT[] | undefined, ItemTargetT[], DefaultNamespaceT> {
    return (value, options) => (typeof value === "undefined" ? ${imports.Either}.of([]) : ${imports.Either}.sequence(value.map(value => itemFromJs(value, options)))) as ${imports.Either}<Error, ItemTargetT[]>;
  }
}`,
  );
