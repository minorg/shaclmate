import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Boolean_isBoolean: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Boolean.isBoolean`,
    code`\
namespace ${syntheticNamePrefix}Boolean {
  export const isBoolean: ${snippets.TypeGuardFunction}<boolean> = (value) => typeof value === "boolean";
}`,
  );
