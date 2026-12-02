import { xsd } from "@tpluscode/rdf-ns-builders";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_sparqlWherePatterns: SnippetFactory = ({
  rdfjsTermExpression,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const sparqlWherePatterns: ${snippets.ValueSparqlWherePatternsFunction}<${snippets.Date_Filter}, ${snippets.Date_Schema}> =
    ({ filter, schema, valueVariable, ...otherParameters }) => {
      const filterPatterns: ${snippets.SparqlFilterPattern}[] = [];

      if (filter) {
        if (filter.in !== undefined && filter.in.length > 0) {
          filterPatterns.push({
            expression: {
              type: "operation",
              operator: "in",
              args: [valueVariable, filter.in.map(inValue => ${snippets.literalFactory}.date(inValue, schema.kind === "Date" ? ${rdfjsTermExpression(xsd.date)} : ${rdfjsTermExpression(xsd.dateTime)}))],
            },
            lift: true,
            type: "filter",
          });
        }

        if (filter.maxExclusive !== undefined) {
          filterPatterns.push({
            expression: {
              type: "operation",
              operator: "<",
              args: [valueVariable, ${snippets.literalFactory}.date(filter.maxExclusive, schema.kind === "Date" ? ${rdfjsTermExpression(xsd.date)} : ${rdfjsTermExpression(xsd.dateTime)})],
            },
            lift: true,
            type: "filter"
          });
        }

        if (filter.maxInclusive !== undefined) {
          filterPatterns.push({
            expression: {
              type: "operation",
              operator: "<=",
              args: [valueVariable, ${snippets.literalFactory}.date(filter.maxInclusive, schema.kind === "Date" ? ${rdfjsTermExpression(xsd.date)} : ${rdfjsTermExpression(xsd.dateTime)})],
            },
            lift: true,
            type: "filter"
          });
        }

        if (filter.minExclusive !== undefined) {
          filterPatterns.push({
            expression: {
              type: "operation",
              operator: ">",
              args: [valueVariable, ${snippets.literalFactory}.date(filter.minExclusive, schema.kind === "Date" ? ${rdfjsTermExpression(xsd.date)} : ${rdfjsTermExpression(xsd.dateTime)})],
            },
            lift: true,
            type: "filter"
          });
        }

        if (filter.minInclusive !== undefined) {
          filterPatterns.push({
            expression: {
              type: "operation",
              operator: ">=",
              args: [valueVariable, ${snippets.literalFactory}.date(filter.minInclusive, schema.kind === "Date" ? ${rdfjsTermExpression(xsd.date)} : ${rdfjsTermExpression(xsd.dateTime)})],
            },
            lift: true,
            type: "filter"
          });
        }
      }

      return ${snippets.Term_Schema_sparqlPatterns}({ ...otherParameters, filterPatterns, schema, valueVariable });
    }
}`,
  );
