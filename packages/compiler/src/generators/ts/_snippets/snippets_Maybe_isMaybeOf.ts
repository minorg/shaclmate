import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_isMaybeOf: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.isMaybeOf`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function isMaybeOf<ItemT>(itemTypeGuard: ${snippets.TypeGuardFunction}<ItemT>): ${snippets.TypeGuardFunction}<${imports.Maybe}<ItemT>> {
    return (value): value is ${imports.Maybe}<ItemT> => ${imports.Maybe}.isMaybe(value) && value.map(itemTypeGuard).orDefault(true);
  }
}`,
  );
