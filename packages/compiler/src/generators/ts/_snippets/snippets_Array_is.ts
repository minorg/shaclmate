import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Array_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Array.is`,
    code`\
namespace ${syntheticNamePrefix}Array {
  export function is<ItemT>(itemTypeGuard: ${snippets.TypeGuardFunction}<ItemT>): ${snippets.TypeGuardFunction}<readonly ItemT[]> {
    return (value): value is readonly ItemT[] => Array.isArray(value) && (value as readonly unknown[]).every(itemTypeGuard);
  }
}`,
  );
