import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigInt_isBigInt: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigInt.isBigInt`,
    code`\
namespace ${syntheticNamePrefix}BigInt {
  export const isBigInt: ${snippets.TypeGuardFunction}<bigint> = (value) => typeof value === "bigint";
}`,
  );
