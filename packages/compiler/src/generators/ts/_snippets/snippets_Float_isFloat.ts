import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Float_isFloat: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Float.isFloat`,
    code`\
namespace ${syntheticNamePrefix}Float {
  export const isFloat: ${snippets.TypeGuardFunction}<number> = (value) => typeof value === "number";
}`,
  );
