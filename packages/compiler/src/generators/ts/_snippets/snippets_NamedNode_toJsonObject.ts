import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_toJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.toJsonObject`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export function toJsonObject<IriT extends string = string>(namedNode: ${imports.NamedNode}<IriT>): ${snippets.Identifier_JsonObject}<IriT> {
    return { "@id": ${snippets.NamedNode_toJsonString}(namedNode) };
  }
}`,
  );
