import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Array_isArrayOf: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Array.isArrayOf`,
    code`\
namespace ${syntheticNamePrefix}Array {
  export function isArrayOf<ItemT>(itemTypeGuard: ${snippets.TypeGuardFunction}<ItemT>): ${snippets.TypeGuardFunction}<readonly ItemT[]> {
    return (value): value is readonly ItemT[] => Array.isArray(value) && (value as readonly unknown[]).every(itemTypeGuard);
  }
}`,
  );
