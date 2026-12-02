import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_fromRdfResourceValues: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export function fromRdfResourceValues<TermT extends ${snippets.Term}>(values: ${imports.Resource}.Values, options: Parameters<${snippets.FromRdfResourceValuesFunction}<TermT, ${snippets.Term_Schema}<TermT>>>[1]): ${imports.Either}<Error, ${imports.Resource}.Values<TermT>> {
    const { focusResource, propertyPath, schema } = options;
    return ${snippets.TermLike_fromRdfResourceValues}(values, options).chain(values => values.chainMap(value => value.toTerm().chain(term => {
      if (schema.in && schema.in.length > 0 && !schema.in.some(in_ => in_.equals(term))) {
        return ${imports.Left}(new ${imports.Resource}.MistypedValueError({ actualValue: term, expectedValueType: "Term in", focusResource, propertyPath }));
      }

      if (!schema.types.some(type => term.termType === type)) {
        return ${imports.Left}(new ${imports.Resource}.MistypedValueError({ actualValue: term, expectedValueType: "BlankNode | Literal | NamedNode", focusResource, propertyPath }));
      }

      return ${imports.Right}(term as TermT);
    })));
  }
}`,
  );
