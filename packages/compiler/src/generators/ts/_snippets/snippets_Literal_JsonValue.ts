import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Literal_JsonValue: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Literal.JsonValue.schema`,
    code`\
namespace ${syntheticNamePrefix}Literal {
  export namespace JsonValue {
    export const schema = \
      ${imports.z}.union([
        ${imports.z}.boolean(),
        ${imports.z}.number(),
        ${snippets.Literal_JsonObject}.schema,
        ${imports.z}.string(),
      ]).transform((v): ${snippets.Literal_JsonObject} => {
        if (typeof v === "object") {
          return v;
        }

        const literal = ${snippets.literalFactory}.primitive(v);
        return { "@type": literal.datatype.value, "@value": literal.value };
    }) as unknown as ${imports.z}.ZodType<${snippets.Literal_JsonObject}, boolean | number | ${snippets.Literal_JsonObject} | string>;
  }
}`,
  );
