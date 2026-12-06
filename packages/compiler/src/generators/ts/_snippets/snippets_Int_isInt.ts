import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Int_isInt: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Int.isInt`,
    code`\
namespace ${syntheticNamePrefix}Int {
  export const isInt: ${snippets.TypeGuardFunction}<number> = (value): value is number => Number.isInteger(value);
}`,
  );
