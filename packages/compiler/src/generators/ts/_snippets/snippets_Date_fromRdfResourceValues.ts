import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Date_fromRdfResourceValues: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Date.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}Date {
  export const fromRdfResourceValues: ${snippets.FromRdfResourceValuesFunction}<Date, ${snippets.Date_Schema}> = 
    (values, options) => ${snippets.TermLike_fromRdfResourceValues}(values, options).chain(values => values.chainMap(value => options.schema.in ? value.toDate(options.schema.in) : value.toDate()));
}`,
  );
