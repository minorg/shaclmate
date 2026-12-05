import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_Schema: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.Schema`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export interface Schema<ItemSchemaT>{
    readonly itemType: ItemSchemaT;
    readonly kind: "Option";
  }
}`,
  );
