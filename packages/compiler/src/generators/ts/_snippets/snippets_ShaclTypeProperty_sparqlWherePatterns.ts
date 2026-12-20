import { rdf, rdfs } from "@tpluscode/rdf-ns-builders";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ShaclTypeProperty_sparqlWherePatterns: SnippetFactory = ({
  imports,
  rdfjsTermExpression,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ShaclTypeProperty.sparqlWherePatterns`,
    code`\
namespace ${syntheticNamePrefix}ShaclTypeProperty {
  export function sparqlWherePatterns(
    { focusIdentifier, ignoreRdfType, shaclTypes, variablePrefix }:
    {
      focusIdentifier: ${imports.NamedNode} | ${imports.Variable},
      ignoreRdfType: boolean | undefined;
      shaclTypes: readonly ${imports.NamedNode}[];
      variablePrefix: string;
    }
  ): readonly ${snippets.SparqlPattern}[] {
    if (ignoreRdfType) {
      return [];
    }

    const rdfClassVariable = ${imports.dataFactory}.variable!(\`\${variablePrefix}RdfClass\`);
    const rdfTypeVariable = ${imports.dataFactory}.variable!(\`\${variablePrefix}RdfType\`);

    return shaclTypes.map(shaclType => ({
      triples: [
        {
          subject: focusIdentifier,
          predicate: {
            items: [
              ${rdfjsTermExpression(rdf.type)},
              {
                items: [${rdfjsTermExpression(rdfs.subClassOf)}],
                pathType: "*",
                type: "path",
              },
            ],
            pathType: "/",
            type: "path",
          },
          object: shaclType,
        },
      ],
      type: "bgp",
    }) as ${snippets.SparqlPattern}).concat(
      {
        triples: [
          {
            subject: focusIdentifier,
            predicate: ${rdfjsTermExpression(rdf.type)},
            object: rdfTypeVariable
          }
        ],
        type: "bgp"
      },
      {
        patterns: [
          {
            triples: [
              {
                subject: rdfTypeVariable,
                predicate: {
                  items: [${rdfjsTermExpression(rdfs.subClassOf)}],
                  pathType: "+",
                  type: "path"
                },
                object: rdfClassVariable
              }
            ],
            type: "bgp"
          }
        ],
        type: "optional"
      }
    );
  }
}`,
  );
