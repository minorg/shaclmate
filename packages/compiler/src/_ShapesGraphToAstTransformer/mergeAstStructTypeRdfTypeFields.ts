import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import type * as ast from "../ast/index.js";

function mergeTerms<TermT extends BlankNode | Literal | NamedNode>(
  inNewTerms: Iterable<TermT>,
  outMergedTerms: TermT[],
): void {
  for (const newTerm of inNewTerms) {
    if (!outMergedTerms.some((mergedTerm) => mergedTerm.equals(newTerm))) {
      outMergedTerms.push(newTerm);
    }
  }
}

export function mergeAstStructTypeRdfFields(
  astStructTypeRdfTypeFields: readonly ast.StructType.RdfTypeField[],
): Omit<
  ConstructorParameters<typeof ast.StructType.RdfTypeField>[0],
  "structType"
> {
  const mergedClasses: NamedNode[] = [];
  const mergedDefaultValues: NamedNode[] = [];
  const mergedIn: NamedNode[] = [];
  for (const rdfTypeField of astStructTypeRdfTypeFields) {
    mergeTerms(rdfTypeField.classes, mergedClasses);
    mergeTerms(rdfTypeField.defaultValues, mergedDefaultValues);
    mergeTerms(rdfTypeField.in, mergedIn);
  }
  return {
    classes: mergedClasses,
    defaultValues: mergedDefaultValues,
    in_: mergedIn,
  };
}
