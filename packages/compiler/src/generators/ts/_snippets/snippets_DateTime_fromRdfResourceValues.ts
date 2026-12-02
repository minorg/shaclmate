import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_DateTime_fromRdfResourceValues: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}DateTime.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}DateTime {    
  export const fromRdfResourceValues: ${snippets.FromRdfResourceValuesFunction}<Date, ${snippets.Date_Schema}> =
    (values, options) => ${snippets.TermLike_fromRdfResourceValues}(values, options).chain(values => values.chainMap(value => options.schema.in ? value.toDateTime(options.schema.in) : value.toDateTime()));
}`,
  );
