import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigInt_convert: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigInt.fromJs`,
    code`\
namespace ${syntheticNamePrefix}BigInt {
  export const fromJs: ${snippets.FromJsFunction}<bigint | number | string, bigint> = (value) =>
    ${imports.Either}.encase(() => BigInt(value));
}`,
  );
