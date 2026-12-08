import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Set_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Set.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}Set {
  export function sparqlWherePatterns<ItemFilterT, ItemSchemaT>(itemSparqlWherePatternsFunction: ${snippets.ValueSparqlWherePatternsFunction}<ItemFilterT, ItemSchemaT>): ${snippets.ValueSparqlWherePatternsFunction}<${snippets.Collection_Filter}<ItemFilterT>, ${snippets.Collection_Schema}<ItemSchemaT>> {
    return ({ filter, schema, ...otherParameters }) => {
      const itemSparqlWherePatterns = itemSparqlWherePatternsFunction({ ...otherParameters, filter, schema: schema.itemType });

      const minCount = filter?.${syntheticNamePrefix}minCount ?? schema.minCount ?? 0;
      if (minCount > 0) {
        // Required
        return itemSparqlWherePatterns;
      }
      
      const [optionalSparqlWherePatterns, liftSparqlPatterns] = ${snippets.liftSparqlPatterns}(itemSparqlWherePatterns);
      return [{ patterns: optionalSparqlWherePatterns.concat(), type: "optional" }, ...liftSparqlPatterns];
    }
  }
}`,
  );
