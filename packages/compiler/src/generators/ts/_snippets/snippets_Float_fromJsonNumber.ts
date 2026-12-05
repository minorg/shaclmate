import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Float_fromJsonNumber: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Float.fromJsonNumber`,
    code`\
namespace ${syntheticNamePrefix}Float {
  export function fromJsonNumber<FloatT extends number>(jsonNumber: FloatT, _options: Parameters<${snippets.FromJsonFunction}<FloatT, FloatT, ${snippets.Numeric_Schema}<FloatT>>>[1]): ${imports.Either}<Error, FloatT> {
    return ${imports.Either}.of(jsonNumber);
  }
}`,
  );
