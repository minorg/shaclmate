import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_Filter_sparqlPatterns: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.Filter.sparqlPatterns`,
    code`\
namespace ${syntheticNamePrefix}Term {
  export namespace Filter {
    export function sparqlPatterns({ filter, valueVariable }: { filter?: ${snippets.Term_Filter}<${snippets.Term}>; valueVariable: ${imports.Variable} }): readonly ${snippets.SparqlFilterPattern}[] {
      if (!filter) {
        return [];
      }

      const filterPatterns: ${snippets.SparqlFilterPattern}[] = [];

      if (
        filter.datatypeIn !== undefined &&
        filter.datatypeIn.length > 0
      ) {
        filterPatterns.push({
          expression: {
            type: "operation",
            operator: "in",
            args: [
              { args: [valueVariable], operator: "datatype", type: "operation" },
              filter.datatypeIn.concat(),
            ],
          },
          lift: true,
          type: "filter",
        });
      }

      if (filter.in !== undefined && filter.in.length > 0) {
        filterPatterns.push(${snippets.sparqlValueInPattern}({ lift: true, valueVariable, valueIn: filter.in }));
      }

      if (
        filter.languageIn !== undefined &&
        filter.languageIn.length > 0
      ) {
        filterPatterns.push({
          expression: {
            type: "operation",
            operator: "in",
            args: [{ args: [valueVariable], operator: "lang", type: "operation" }, filter.languageIn.map(value => ${imports.dataFactory}.literal(value))]
          },
          lift: true,
          type: "filter",
        });
      }

      if (filter.typeIn !== undefined) {
        const typeInExpressions = filter.typeIn
          .map((inType) => {
            switch (inType) {
              case "BlankNode":
                return "isBlank";
              case "Literal":
                return "isLiteral";
              case "NamedNode":
                return "isIRI";
              default:
                inType satisfies never;
                throw new RangeError(inType);
            }
          })
          .map((operator) => ({
            type: "operation" as const,
            operator,
            args: [valueVariable],
          }));

        switch (typeInExpressions.length) {
          case 0:
            break;
          case 1:
            filterPatterns.push({
              expression: typeInExpressions[0],
              lift: true,
              type: "filter",
            });
            break;
          default:
            filterPatterns.push({
              expression: {
                type: "operation",
                operator: "||",
                args: typeInExpressions,
              },
              lift: true,
              type: "filter",
            });
        }
      }

      return filterPatterns;
    }
  }
}`,
  );
