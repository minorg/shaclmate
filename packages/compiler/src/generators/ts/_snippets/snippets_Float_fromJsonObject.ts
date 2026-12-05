import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Float_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Float.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Float {
  export function fromJsonObject<FloatT extends number>(jsonObject: ${snippets.TypedLiteralJsonObject}, options: Parameters<${snippets.FromJsonFunction}<${snippets.TypedLiteralJsonObject}, FloatT, ${snippets.Numeric_Schema}<FloatT>>>[1]): ${imports.Either}<Error, FloatT> {
    const { schema } = options;
    return ${snippets.Literal_fromJsonObject}(jsonObject)
      .chain(${imports.LiteralDecoder}.decodeFloatLiteral)
      .chain(value => ${snippets.constrainPrimitive}<FloatT, number>(value, schema.in)) as ${imports.Either}<Error, FloatT>;
  }
}`,
  );
