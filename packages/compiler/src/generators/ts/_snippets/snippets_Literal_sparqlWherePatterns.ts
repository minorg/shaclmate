import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}Literal {    
  export const sparqlWherePatterns: ${snippets.ValueSparqlWherePatternsFunction}<${snippets.Literal_Filter}, ${snippets.Literal_Schema}> =
    (parameters) => ${snippets.Literal_Schema_sparqlPatterns}({ filterPatterns: ${snippets.Term_Filter_sparqlPatterns}(parameters), ...parameters });
}`,
  );
