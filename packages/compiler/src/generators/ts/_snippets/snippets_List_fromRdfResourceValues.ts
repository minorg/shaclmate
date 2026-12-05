import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_List_fromRdfResourceValues: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}List.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}List {    
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(itemFromRdfResourceValues: ${snippets.FromRdfResourceValuesFunction}<ItemT, ItemSchemaT>): ${snippets.FromRdfResourceValuesFunction}<readonly ItemT[], ${snippets.Collection_Schema}<ItemSchemaT>> {
    return (values, options) =>
      values\
        .chainMap(value => value.toList({ graph: options.graph }))\ // Resource.Values<Resource.Value> to Resource.Values<Resource.Values>;
        .chain(valueLists => valueLists.chainMap(valueList =>
          itemFromRdfResourceValues(
            ${imports.Resource}.Values.fromArray({ focusResource: options.focusResource, propertyPath: options.propertyPath, values: valueList.toArray() }),
            { ...options, schema: options.schema.itemType }
          )
        ))\ // Resource.Values<Resource.Values> to Resource.Values<item type arrays>
        .map(valueLists => valueLists.map(valueList => valueList.toArray())); // Convert inner Resource.Values to arrays
  }
}`,
  );
