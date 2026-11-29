import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_filter_: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.filter`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const filter: ${snippets.FilterFunction}<${snippets.Date_Filter}, Date> = (filter, value) => {
    if (filter.in !== undefined && !filter.in.some(inValue => inValue.getTime() === value.getTime())) {
      return false;
    }

    if (filter.maxExclusive !== undefined && value.getTime() >= filter.maxExclusive.getTime()) {
      return false;
    }

    if (filter.maxInclusive !== undefined && value.getTime() > filter.maxInclusive.getTime()) {
      return false;
    }

    if (filter.minExclusive !== undefined && value.getTime() <= filter.minExclusive.getTime()) {
      return false;
    }

    if (filter.minInclusive !== undefined && value.getTime() < filter.minInclusive.getTime()) {
      return false;
    }

    return true;
  }
}`,
  );
