import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.fromJs`,
    code`\
namespace ${syntheticNamePrefix}Literal {    
  export const fromJs: ${snippets.FromJsFunction}<bigint | boolean | Date | number | string | ${imports.Literal}, ${imports.Literal}> = (value) => {
    if (typeof value === "object") {
      if (value instanceof Date) {
        return ${imports.Either}.of(${snippets.literalFactory}.date(value));
      }
      return ${imports.Either}.of(value);
    }

    return ${imports.Either}.of(${snippets.literalFactory}.primitive(value));
  }
}`,
  );
