import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.fromJs`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function fromJs<DefaultNamespaceT extends ${imports.NamespaceBuilder}, ItemSourceT, ItemTargetT>(convertToItem: ${snippets.FromJsFunction}<ItemSourceT, ItemTargetT, DefaultNamespaceT>): ${snippets.FromJsFunction}<ItemSourceT | ${imports.Maybe}<ItemTargetT> | undefined, ${imports.Maybe}<ItemTargetT>, DefaultNamespaceT> {
    return (value, options) => {
      switch (typeof value) {
        case "object": {
          if (${imports.Maybe}.isMaybe(value)) {
            return ${imports.Either}.of(value as ${imports.Maybe}<ItemTargetT>);
          }
          break;
        }
        case "undefined":
          return ${imports.Either}.of(${imports.Maybe}.empty());
      }

      return convertToItem(value, options).map(${imports.Maybe}.of);
    }
  }
}`,
  );
