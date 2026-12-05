import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Numeric_Schema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Numeric.Schema`,
    code`\
namespace ${syntheticNamePrefix}Numeric {
  export interface Schema<T> {
    readonly datatype: ${imports.NamedNode};
    readonly hasValues?: readonly ${imports.Literal}[];
    readonly in?: readonly T[];
    readonly kind: "BigDecimal" | "BigInt" | "Float" | "Int";
  }
}`,
  );
