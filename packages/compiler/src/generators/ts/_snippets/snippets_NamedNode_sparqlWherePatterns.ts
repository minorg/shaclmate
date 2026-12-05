import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export const sparqlWherePatterns: ${snippets.ValueSparqlWherePatternsFunction}<${snippets.NamedNode_Filter}, ${snippets.NamedNode_Schema}<string>> =
    ({ filter, valueVariable, ...otherParameters }) => {
      const filterPatterns: ${snippets.SparqlFilterPattern}[] = [];

      if (filter?.in !== undefined && filter.in.length > 0) {
        filterPatterns.push(${snippets.sparqlValueInPattern}({ lift: true, valueVariable, valueIn: filter.in }));
      }

      return ${snippets.Term_Schema_sparqlPatterns}({ ...otherParameters, filterPatterns, valueVariable });
    };
}`,
  );
