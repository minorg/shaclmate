import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_Filter: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.Filter`,
    code`\
namespace ${syntheticNamePrefix}String {
  export interface Filter {
    readonly in?: readonly string[];
    readonly maxLength?: number;
    readonly minLength?: number;
  }
}`,
  );
