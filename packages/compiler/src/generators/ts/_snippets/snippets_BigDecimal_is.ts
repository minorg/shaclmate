import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigDecimal_is: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigDecimal.is`,
    code`\
namespace ${syntheticNamePrefix}BigDecimal {
  export const is: ${snippets.TypeGuardFunction}<${imports.BigDecimal}> = (value) => ${imports.BigDecimal}.isDecimal(value);
}`,
  );
