import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_toJsonString: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.toJsonString`,
    code`\
namespace ${syntheticNamePrefix}Date {    
  export const toJsonString: ${snippets.ToJsonFunction}<Date, string> =
    (date) => ${snippets.Date_toIsoDateString}(date);
}`,
  );
