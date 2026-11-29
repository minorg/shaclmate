import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_Schema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.Schema`,
    code`\
namespace ${syntheticNamePrefix}Date {    
  export interface Schema {
    readonly datatype: ${imports.NamedNode};
    readonly hasValues?: readonly ${imports.Literal}[];
    readonly in?: readonly Date[];
    readonly kind: "Date" | "DateTime",
  }
}`,
  );
