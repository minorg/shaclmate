import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ConstNamedNode_fromJsonString: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ConstNamedNode.fromJsonString`,
    code`\
namespace ${syntheticNamePrefix}ConstNamedNode {
  export function fromJsonString<IriT extends string>(jsonString: IriT, _options: Parameters<${snippets.FromJsonFunction}<IriT, ${snippets.ConstNamedNode}<IriT>, object>>[1]): ${imports.Either}<Error, ${snippets.ConstNamedNode}<IriT>> {
    return ${imports.Right}(${imports.dataFactory}.namedNode<IriT>(jsonString) as unknown as ${snippets.ConstNamedNode}<IriT>);
  }
}`,
  );
