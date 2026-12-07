import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ConstNamedNode: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ConstNamedNode`,
    code`\
/**
 * A NamedNode<IriT extends string> where IriT must be a string literal or union of string literals, not a string.
 */
type ${syntheticNamePrefix}ConstNamedNode<IriT extends string> = ${imports.NamedNode}<${snippets.PrimitiveLiteral}<IriT>>;`,
  );
