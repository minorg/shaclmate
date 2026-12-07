import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Set_fromJsScalar: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Set.fromJsScalar`,
    code`\
namespace ${syntheticNamePrefix}Set {
  export function fromJsScalar<DefaultNamespaceT extends ${imports.NamespaceBuilder}, ItemSourceT, ItemTargetT>(itemFromJs: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT, DefaultNamespaceT>): ${snippets.FromJsFunction}<ItemSourceT | readonly ItemSourceT[] | undefined, readonly ItemTargetT[], DefaultNamespaceT> {
    return (value, options) => {
      if (typeof value === "undefined") {
        return ${imports.Either}.of<Error, readonly ItemTargetT[]>([] as unknown as readonly ItemTargetT[]);
      }
      if (Array.isArray(value)) {
        return ${imports.Either}.sequence(value.map(value => itemFromJs(value, options))) as ${imports.Either}<Error, readonly ItemTargetT[]>;
      }
      return itemFromJs(value as ItemSourceT, options).map(value => [value]) as ${imports.Either}<Error, readonly ItemTargetT[]>;
    };
  }
}`,
  );
