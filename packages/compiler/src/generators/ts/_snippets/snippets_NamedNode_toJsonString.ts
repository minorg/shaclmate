import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_toJsonString: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.toJsonString`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export function toJsonString<IriT extends string = string>(namedNode: ${imports.NamedNode}<IriT>): IriT {
    return namedNode.value;
  }
}`,
  );
