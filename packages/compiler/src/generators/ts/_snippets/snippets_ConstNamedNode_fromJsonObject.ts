import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ConstNamedNode_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ConstNamedNode.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}ConstNamedNode {
  export function fromJsonObject<IriT extends string>(jsonObject: ${snippets.Identifier_JsonObject}<IriT>, options: Parameters<${snippets.FromJsonFunction}<${snippets.Identifier_JsonObject}<IriT>, ${snippets.ConstNamedNode}<IriT>, ${snippets.NamedNode_Schema}<IriT>>>[1]): ${imports.Either}<Error, ${snippets.ConstNamedNode}<IriT>> {
    return ${snippets.ConstNamedNode_fromJsonString}(jsonObject["@id"], options);
  }
}`,
  );
