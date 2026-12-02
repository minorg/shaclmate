import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export const sparqlWherePatterns: ${snippets.ValueSparqlWherePatternsFunction}<${snippets.Term_Filter}<${snippets.Term}>, ${snippets.Term_Schema}<${snippets.Term}>> =
    (parameters) => ${snippets.Term_Schema_sparqlPatterns}({ filterPatterns: ${snippets.Term_Filter_sparqlPatterns}(parameters), ...parameters });
}`,
  );
