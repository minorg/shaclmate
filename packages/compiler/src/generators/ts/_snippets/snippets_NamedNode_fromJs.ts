import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_fromJs: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.fromJs`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export function fromJs<DefaultNamespaceT extends ${imports.NamespaceBuilder} = ${imports.NamespaceBuilder}>(value: ${imports.NamedNode} | (keyof DefaultNamespaceT & string), { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined }): ${imports.Either}<Error, ${imports.NamedNode}> {
    switch (typeof value) {
      case "object":
        return ${imports.Either}.of(value);
      case "string":
        return ${imports.expandIri}(value, { dataFactory: ${imports.dataFactory}, defaultNamespace });
    }
  }
}`,
  );
