import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_Filter: SnippetFactory = ({ syntheticNamePrefix }) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.Filter`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export interface Filter {
    readonly in?: readonly Date[];
    readonly maxExclusive?: Date;
    readonly maxInclusive?: Date;
    readonly minExclusive?: Date;
    readonly minInclusive?: Date;
  }
}`,
  );
