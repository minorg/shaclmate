import { rdf } from "@tpluscode/rdf-ns-builders";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ShaclTypeProperty_fromRdf: SnippetFactory = ({
  imports,
  rdfjsTermExpression,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ShaclTypeProperty.fromRdf`,
    code`\
namespace ${syntheticNamePrefix}ShaclTypeProperty {
  export function fromRdf(
    { focusResource, ignoreRdfType, graph, shaclTypes }:
    {
      graph: Exclude<${imports.Quad_Graph}, ${imports.Variable}> | undefined;
      focusResource: ${imports.Resource};
      ignoreRdfType: boolean | undefined;
      shaclTypes: readonly ${imports.NamedNode}[];
    }
  ): ${imports.Either}<Error, void> {
    if (ignoreRdfType) {
      return ${imports.Right}(undefined);
    }

    return focusResource.value(${rdfjsTermExpression(rdf.type)}, { graph }).chain(actualRdfTypeValue => actualRdfTypeValue.toIri()).chain(actualRdfType => {
      for (const shaclType of shaclTypes) {
        if (!resource.isInstanceOf(shaclType, { graph })) {
          return ${imports.Left}(new Error(\`\${resource.identifier} is not an instance of \${shaclType}\`));
        }
      }

      return ${imports.Right}(undefined);
    });
  }
}`,
  );
