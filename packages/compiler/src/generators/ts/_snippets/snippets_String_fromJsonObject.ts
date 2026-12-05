import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}String {
  export function fromJsonObject<StringT extends string>(jsonObject: ${snippets.Literal_JsonObject}, options: Parameters<${snippets.FromJsonFunction}<${snippets.Literal_JsonObject}, StringT, ${snippets.String_Schema}<StringT>>>[1]): ${imports.Either}<Error, StringT> {
    const { schema } = options;
    return ${snippets.Literal_fromJsonObject}(jsonObject)
      .chain(${imports.LiteralDecoder}.decodeStringLiteral)
      .chain(value => ${snippets.constrainPrimitive}<StringT, string>(value, schema.in)) as ${imports.Either}<Error, StringT>;
  }
}`,
  );
