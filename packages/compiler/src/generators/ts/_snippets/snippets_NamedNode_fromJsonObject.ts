import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export function fromJsonObject(jsonObject: ${snippets.Identifier_JsonObject}, options: Parameters<${snippets.FromJsonFunction}<${snippets.Identifier_JsonObject}, ${imports.NamedNode}, ${snippets.NamedNode_Schema}>>[1]): ${imports.Either}<Error, ${imports.NamedNode}> {
    return ${snippets.NamedNode_fromJsonString}(jsonObject["@id"], options);
  }
}`,
  );
