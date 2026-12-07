import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigInt_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigInt.is`,
    code`\
namespace ${syntheticNamePrefix}BigInt {
  export const is: ${snippets.TypeGuardFunction}<bigint> = (value) => typeof value === "bigint";
}`,
  );
