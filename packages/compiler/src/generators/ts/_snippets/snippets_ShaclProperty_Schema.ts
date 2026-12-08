import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ShaclProperty_Schema: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ShaclProperty.Schema`,
    code`\
namespace ${syntheticNamePrefix}ShaclProperty {
  export interface Schema<TypeSchemaT> {
    readonly kind: "Shacl";
    readonly label?: string;
    readonly path: ${snippets.PropertyPath};
    readonly type: TypeSchemaT;
  }
}`,
  );
