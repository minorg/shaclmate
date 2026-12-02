import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_Filter: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.Filter`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export interface Filter<TermT extends ${snippets.Term}> {
    readonly datatypeIn?: readonly ${imports.NamedNode}[];
    readonly in?: readonly Exclude<TermT, ${imports.BlankNode}>[];
    readonly languageIn?: readonly string[];
    readonly typeIn?: readonly TermT["termType"][];
  }
}`,
  );
