import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_toIsoDateString: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.toIsoDateString`,
    code`\
namespace ${syntheticNamePrefix}Date {    
  export function toIsoDateString(date: Date): string {
    return date.toISOString().replace(/T.*$/, '')
  }
}`,
  );
