import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_MutableSet_fromRdfResourceValues: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}MutableSet.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}MutableSet {
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(itemFromRdfResourceValues: ${snippets.FromRdfResourceValuesFunction}<ItemT, ItemSchemaT>): ${snippets.FromRdfResourceValuesFunction}<ItemT[], ${snippets.Collection_Schema}<ItemSchemaT>> {
    const immutableSetFromRdfResourceValues = ${snippets.Set_fromRdfResourceValues}(itemFromRdfResourceValues);
    return (values, options) => 
      immutableSetFromRdfResourceValues(values, options).map(values => values.map(value => value.concat()));
  }
}`,
  );
