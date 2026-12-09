import { labelTypes } from "../../../ast/labelTypes.js";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput, joinCode } from "../ts-poet-wrapper.js";

export const snippets_ShaclProperty_Schema: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ShaclProperty.Schema`,
    code`\
namespace ${syntheticNamePrefix}ShaclProperty {
  export interface Schema<TypeSchemaT> {
    readonly kind: "Shacl";
    readonly labels?: {
      ${joinCode(labelTypes.map((labelType) => code`readonly ${labelType}?: readonly (string | ${imports.Literal})[];`))}
    };
    readonly path: ${snippets.PropertyPath};
    readonly type: TypeSchemaT;
  }
}`,
  );
