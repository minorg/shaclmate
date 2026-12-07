import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Numeric_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Numeric.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}Numeric {
  export function sparqlWherePatterns<NumericT extends ${snippets.Numeric}>({ filter, valueVariable, ...otherParameters }: Parameters<${snippets.ValueSparqlWherePatternsFunction}<${snippets.Numeric_Filter}<NumericT>, ${snippets.Numeric_Schema}<NumericT>>>[0]): ReturnType<${snippets.ValueSparqlWherePatternsFunction}<${snippets.Numeric_Filter}<NumericT>, ${snippets.Numeric_Schema}<NumericT>>> {
    const filterPatterns: ${snippets.SparqlFilterPattern}[] = [];

    if (filter) {
      if (filter.in !== undefined && filter.in.length > 0) {
        filterPatterns.push(${snippets.sparqlValueInPattern}({ lift: true, valueVariable, valueIn: filter.in }));
      }

      if (filter.maxExclusive !== undefined) {
        filterPatterns.push({
          expression: {
            type: "operation",
            operator: "<",
            args: [valueVariable, ${snippets.literalFactory}.primitive(filter.maxExclusive)],
          },
          lift: true,
          type: "filter",
        });
      }

      if (filter.maxInclusive !== undefined) {
        filterPatterns.push({
          expression: {
            type: "operation",
            operator: "<=",
            args: [valueVariable, ${snippets.literalFactory}.primitive(filter.maxInclusive)],
          },
          lift: true,
          type: "filter",
        });
      }

      if (filter.minExclusive !== undefined) {
        filterPatterns.push({
          expression: {
            type: "operation",
            operator: ">",
            args: [valueVariable, ${snippets.literalFactory}.primitive(filter.minExclusive)],
          },
          lift: true,
          type: "filter",
        });
      }

      if (filter.minInclusive !== undefined) {
        filterPatterns.push({
          expression: {
            type: "operation",
            operator: ">=",
            args: [valueVariable, ${snippets.literalFactory}.primitive(filter.minInclusive)],
          },
          lift: true,
          type: "filter",
        });
      }
    }

    return ${snippets.Term_Schema_sparqlPatterns}({ ...otherParameters, filterPatterns, valueVariable });
  }
}`,
  );
