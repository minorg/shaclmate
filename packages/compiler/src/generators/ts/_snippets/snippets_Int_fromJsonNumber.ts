import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Int_fromJsonNumber: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Int.fromJsonNumber`,
    code`\
namespace ${syntheticNamePrefix}Int {
  export function fromJsonNumber<IntT extends number>(jsonNumber: IntT, _options: Parameters<${snippets.FromJsonFunction}<IntT, IntT, ${snippets.Numeric_Schema}<IntT>>>[1]): ${imports.Either}<Error, IntT> {
    return ${imports.Either}.of(jsonNumber);
  }
}`,
  );
