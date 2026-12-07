import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ConstNamedNode_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ConstNamedNode.fromJs`,
    code`\
namespace ${syntheticNamePrefix}ConstNamedNode {    
  export function fromJs<IriT extends string>(value: IriT | ${snippets.ConstNamedNode}<IriT>, _options: { defaultNamespace: ${imports.NamespaceBuilder} | undefined }): ${imports.Either}<Error, ${snippets.ConstNamedNode}<IriT>> {
    switch (typeof value) {
      case "object":
        return ${imports.Either}.of(value);
      case "string":
        return ${imports.Either}.of(${imports.dataFactory}.namedNode<IriT>(value) as unknown as ${snippets.ConstNamedNode}<IriT>);
    }
  }
}`,
  );
