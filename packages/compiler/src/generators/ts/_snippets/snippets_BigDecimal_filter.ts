import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigDecimal_filter: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigDecimal.filter`,
    code`\
namespace ${syntheticNamePrefix}BigDecimal {    
  export const filter: ${snippets.FilterFunction}<${snippets.Numeric_Filter}<${imports.BigDecimal}>, ${imports.BigDecimal}> = (filter, value) => {
    if (filter.in !== undefined && !filter.in.some(inValue => inValue.equals(value))) {
      return false;
    }

    if (filter.maxExclusive !== undefined && value.greaterThanOrEqualTo(filter.maxExclusive)) {
      return false;
    }

    if (filter.maxInclusive !== undefined && value.greaterThan(filter.maxInclusive)) {
      return false;
    }

    if (filter.minExclusive !== undefined && value.lessThanOrEqualTo(filter.minExclusive)) {
      return false;
    }

    if (filter.minInclusive !== undefined && value.lessThan(filter.minInclusive)) {
      return false;
    }

    return true;
  }
}`,
  );
