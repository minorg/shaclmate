import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_String_fromJsonString: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}String.fromJsonString`,
    code`\
namespace ${syntheticNamePrefix}String {
  export function fromJsonString<StringT extends string>(jsonString: StringT, _options: Parameters<${snippets.FromJsonFunction}<StringT, StringT, ${snippets.String_Schema}<StringT>>>[1]): ${imports.Either}<Error, StringT> {
    return ${imports.Either}.of(jsonString);
  }
}`,
  );
