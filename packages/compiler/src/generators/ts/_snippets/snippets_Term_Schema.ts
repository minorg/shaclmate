import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_Schema: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.Schema`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export interface Schema<TermT extends ${snippets.Term}> {
    readonly hasValues?: readonly Exclude<TermT, ${imports.BlankNode}>[];
    readonly in?: readonly Exclude<TermT, ${imports.BlankNode}>[];
    readonly kind: "Term";
    readonly types: readonly TermT["termType"][];
  }
}`,
  );
