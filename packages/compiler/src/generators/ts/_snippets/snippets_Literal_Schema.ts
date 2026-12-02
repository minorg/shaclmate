import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_Schema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.Schema`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export interface Schema {
    readonly hasValues?: readonly ${imports.Literal}[];
    readonly in?: readonly ${imports.Literal}[];
    readonly kind: "Literal";
    readonly languageIn?: readonly string[];
  }
}`,
  );
