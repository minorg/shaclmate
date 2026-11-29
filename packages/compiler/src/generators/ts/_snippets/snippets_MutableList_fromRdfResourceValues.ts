import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_MutableList_fromRdfResourceValues: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}MutableList.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}MutableList {    
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(itemFromRdfResourceValues: ${snippets.FromRdfResourceValuesFunction}<ItemT, ItemSchemaT>): ${snippets.FromRdfResourceValuesFunction}<ItemT[], ${snippets.CollectionSchema}<ItemSchemaT>> {
    const immutableListFromRdfResourceValues = ${snippets.List_fromRdfResourceValues}(itemFromRdfResourceValues);
    return (values, options) => 
      immutableListFromRdfResourceValues(values, options).map(values => values.map(value => value.concat()));
  }
}`,
  );
