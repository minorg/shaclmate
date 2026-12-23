import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_SparqlQueryClient: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}SparqlQueryClient`,
    code`\
/**
 * SPARQL 1.1 Protocol query operations.
 *
 * Copied from @rdfx/sparql-client to avoid a direct dependency.
 */
export interface ${syntheticNamePrefix}SparqlQueryClient {
  /**
   * SELECT queries.
   */
  queryBindings(
    query: string,
  ): Promise<readonly Record<string, ${snippets.Term}>[]>;

  /**
   * CONSTRUCT or DESCRIBE queries
   */
  queryQuads(query: string): Promise<readonly ${imports.Quad}[]>;
}`,
  );
