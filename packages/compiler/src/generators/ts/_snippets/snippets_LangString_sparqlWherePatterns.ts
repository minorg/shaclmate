import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LangString_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LangString.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}LangString {    
  export const sparqlWherePatterns: ${snippets.ValueSparqlWherePatternsFunction}<${snippets.Literal_Filter}, ${snippets.LangString_Schema}> =
    (parameters) => ${snippets.Literal_Schema_sparqlPatterns}({ filterPatterns: ${snippets.Term_Filter_sparqlPatterns}(parameters), ...parameters });
}`,
  );
