import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_Schema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.Schema`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export interface Schema<IriT extends string = string> {
    readonly hasValues?: readonly ${imports.NamedNode}[];
    readonly in?: readonly ${imports.NamedNode}<IriT>[];
    readonly kind: "Iri";
  }
}`,
  );
