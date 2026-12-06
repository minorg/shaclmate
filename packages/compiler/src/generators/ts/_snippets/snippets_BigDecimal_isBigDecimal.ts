import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigDecimal_isBigDecimal: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigDecimal.isBigDecimal`,
    code`\
namespace ${syntheticNamePrefix}BigDecimal {
  export const isBigDecimal: ${snippets.TypeGuardFunction}<${imports.BigDecimal}> = (value) => ${imports.BigDecimal}.isDecimal(value);
}`,
  );
