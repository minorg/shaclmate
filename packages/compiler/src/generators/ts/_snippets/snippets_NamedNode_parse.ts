import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_parse: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.parse`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export function parse(identifier: string): ${imports.Either}<Error, ${imports.NamedNode}> {
    return \
      ${snippets.Identifier_parse}(identifier)\
        .chain((identifier) => (identifier.termType === "NamedNode") ? ${imports.Right}(identifier) : ${imports.Left}(new Error("expected identifier to be NamedNode"))) \
      as ${imports.Either}<Error, ${imports.NamedNode}>;
  }
}`,
  );
