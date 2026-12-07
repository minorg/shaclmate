import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_MutableSet_fromJsScalar: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}MutableSet.fromJsScalar`,
    code`\
namespace ${syntheticNamePrefix}MutableSet {    
  export function fromJsScalar<DefaultNamespaceT extends ${imports.NamespaceBuilder}, ItemSourceT, ItemTargetT>(itemFromJs: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT, DefaultNamespaceT>): ${snippets.FromJsFunction}<ItemSourceT | readonly ItemSourceT[] | undefined, ItemTargetT[], DefaultNamespaceT> {
    return (value, options) => {
      if (typeof value === "undefined") {
        return ${imports.Either}.of<Error, ItemTargetT[]>([] as unknown as ItemTargetT[]);
      }
      if (Array.isArray(value)) {
        return ${imports.Either}.sequence(value.map(value => itemFromJs(value, options))) as ${imports.Either}<Error, ItemTargetT[]>;
      }
      return itemFromJs(value as ItemSourceT, options).map(value => [value]) as ${imports.Either}<Error, ItemTargetT[]>;
    };
  }
}`,
  );
