import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_sparqlWherePatterns: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function sparqlWherePatterns<ItemFilterT, ItemSchemaT>(itemSparqlWherePatternsFunction: ${snippets.ValueSparqlWherePatternsFunction}<ItemFilterT, ItemSchemaT>): ${snippets.ValueSparqlWherePatternsFunction}<${snippets.Maybe_Filter}<ItemFilterT>, ${snippets.Maybe_Schema}<ItemSchemaT>> {  
    return ({ filter, schema, ...otherParameters }) => {
      if (filter === undefined) {
        // Treat the item's patterns as optional
        const [itemSparqlWherePatterns, liftSparqlPatterns] = ${snippets.liftSparqlPatterns}(itemSparqlWherePatternsFunction({ ...otherParameters, filter, schema: schema.itemType }));
        return [{ patterns: itemSparqlWherePatterns.concat(), type: "optional" }, ...liftSparqlPatterns];
      }
        
      if (filter === null) {
        // Use FILTER NOT EXISTS around the item's patterns
        const [itemSparqlWherePatterns, liftSparqlPatterns] = ${snippets.liftSparqlPatterns}(itemSparqlWherePatternsFunction({ ...otherParameters, filter: undefined, schema: schema.itemType }));
        return [{ expression: { args: itemSparqlWherePatterns.concat(), operator: "notexists", type: "operation" }, lift: true, type: "filter" }, ...liftSparqlPatterns]
      }

      // Treat the item as required.
      return itemSparqlWherePatternsFunction({ ...otherParameters, filter, schema: schema.itemType });
    }
  }
}`,
  );
