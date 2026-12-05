import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DefaultValue_Schema: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DefaultValue.Schema`,
    code`\
export namespace ${syntheticNamePrefix}DefaultValue {    
  export interface Schema<ItemSchemaT> {
    readonly defaultValue: ${imports.Literal} | ${imports.NamedNode};
    readonly itemType: ItemSchemaT;
    readonly kind: "DefaultValue";
  }
}`,
  );
