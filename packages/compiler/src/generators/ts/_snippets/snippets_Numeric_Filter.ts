import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Numeric_Filter: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Numeric.Filter`,
    code`\
namespace ${syntheticNamePrefix}Numeric {
  export interface Filter<T> {
    readonly in?: readonly T[];
    readonly maxExclusive?: T;
    readonly maxInclusive?: T;
    readonly minExclusive?: T;
    readonly minInclusive?: T;
  }
}`,
  );
