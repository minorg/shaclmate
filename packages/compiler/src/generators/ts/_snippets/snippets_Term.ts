import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term`,
    code`type ${syntheticNamePrefix}Term = ${imports.BlankNode} | ${imports.Literal} | ${imports.NamedNode};`,
  );
