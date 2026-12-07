import { rdf } from "@tpluscode/rdf-ns-builders";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LangString_isLangString: SnippetFactory = ({
  imports,
  rdfjsTermExpression,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LangString.isLangString`,
    code`\
namespace ${syntheticNamePrefix}LangString {   
  export const isLangString: ${snippets.TypeGuardFunction}<${imports.Literal}> = (value): value is ${imports.Literal} =>
    ${snippets.Literal_isLiteral}(value) &&
    value.datatype.equals(${rdfjsTermExpression(rdf.langString)}) &&
    value.language.length > 0;
}`,
  );
