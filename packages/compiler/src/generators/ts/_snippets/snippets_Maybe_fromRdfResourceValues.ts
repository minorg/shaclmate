import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Maybe_fromRdfResourceValues: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Maybe.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}Maybe {
  export function fromRdfResourceValues<ItemT, ItemSchemaT>(itemFromRdfResourceValues: ${snippets.FromRdfResourceValuesFunction}<ItemT, ItemSchemaT>): ${snippets.FromRdfResourceValuesFunction}<${imports.Maybe}<ItemT>, ${snippets.Maybe_Schema}<ItemSchemaT>> {
    return (values, options) =>
      itemFromRdfResourceValues(values, { ...options, schema: options.schema.itemType })\
        .map(values => values.length > 0
          ? values.map(value => ${imports.Maybe}.of(value))
          : ${imports.Resource}.Values.fromValue<${imports.Maybe}<ItemT>>({ focusResource: options.focusResource, propertyPath: options.propertyPath, value: ${imports.Maybe}.empty() })
        );
  }
}`,
  );
