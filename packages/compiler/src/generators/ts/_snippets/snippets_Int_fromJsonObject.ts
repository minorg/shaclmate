import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Int_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Int.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Int {    
  export function fromJsonObject<IntT extends number>(jsonObject: ${snippets.TypedLiteralJsonObject}, options: Parameters<${snippets.FromJsonFunction}<${snippets.TypedLiteralJsonObject}, IntT, ${snippets.Numeric_Schema}<IntT>>>[1]): ${imports.Either}<Error, IntT> {
    const { schema } = options;
    return ${snippets.Literal_fromJsonObject}(jsonObject)
      .chain(${imports.LiteralDecoder}.decodeIntLiteral)
      .chain(value => ${snippets.constrainPrimitive}<IntT, number>(value, schema.in)) as ${imports.Either}<Error, IntT>;
  }
}`,
  );
