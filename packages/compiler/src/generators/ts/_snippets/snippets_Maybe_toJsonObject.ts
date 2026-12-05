import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_toJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.toJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function toJsonObject<ItemT, ItemJsonObjectT extends object>(itemToJsonObject: ${snippets.ToJsonFunction}<ItemT, ItemJsonObjectT>): ${snippets.ToJsonFunction}<${imports.Maybe}<ItemT>, ItemJsonObjectT | undefined> {
    return (value) => value.map(value => itemToJsonObject(value)).extract();
  }
}`,
  );
