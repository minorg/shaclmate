import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Float_is: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Float.is`,
    code`\
namespace ${syntheticNamePrefix}Float {
  export const is: ${snippets.TypeGuardFunction}<number> = (value) => typeof value === "number";
}`,
  );
