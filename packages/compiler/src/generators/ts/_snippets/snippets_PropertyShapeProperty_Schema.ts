import * as ast from "../../../ast/index.js";
import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput, joinCode } from "../ts-poet-wrapper.js";

export const snippets_PropertyShapeProperty_Schema: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}PropertyShapeProperty.Schema`,
    code`\
namespace ${syntheticNamePrefix}PropertyShapeProperty {
  export interface Schema<TypeSchemaT> {
    readonly kind: "Shacl";
    readonly labels?: {
      ${joinCode(ast.labelTypes.map((labelType) => code`readonly ${labelType}?: readonly (string | ${imports.Literal})[];`))}
    };
    readonly path: ${snippets.PropertyPath};
    readonly type: TypeSchemaT;
  }
}`,
  );
