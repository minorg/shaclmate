import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigDecimal_convert: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigDecimal.fromJs`,
    code`\
namespace ${syntheticNamePrefix}BigDecimal {
  export const fromJs: ${snippets.FromJsFunction}<number | string | ${imports.BigDecimal}, ${imports.BigDecimal}> = (value) =>
    ${imports.Either}.encase(() => new ${imports.BigDecimal}(value));
}`,
  );
