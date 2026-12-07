import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_Schema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.Schema`,
    code`\
namespace ${syntheticNamePrefix}String {
  export interface Schema<StringT extends string> {
    readonly datatype: ${imports.NamedNode};
    readonly hasValues?: readonly ${imports.Literal}[];
    readonly in?: readonly StringT[];
    readonly languageIn?: readonly string[];
    readonly kind: "String";
  }
}`,
  );
