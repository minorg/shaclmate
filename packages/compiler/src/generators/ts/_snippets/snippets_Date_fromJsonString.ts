import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_fromJsonString: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.fromJsonString`,
    code`\
namespace ${syntheticNamePrefix}Date {    
  export const fromJsonString: ${snippets.FromJsonFunction}<string, Date, ${snippets.Date_Schema}> = 
    (jsonValue) => ${imports.Either}.encase(() => new Date(jsonValue));
}`,
  );
