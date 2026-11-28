import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DateTime_toJsonString: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DateTime.toJsonString`,
    code`\
namespace ${syntheticNamePrefix}DateTime {    
  export const toJsonString: ${snippets.ToJsonFunction}<Date, string> =
    (date) => date.toISOString();
}`,
  );
