import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_TermLike_fromRdfResourceValues: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}TermLike.fromRdfResourceValues`,
    code`\
namespace ${syntheticNamePrefix}TermLike {
  export const fromRdfResourceValues:
    ${snippets.FromRdfResourceValuesFunction}<${imports.Resource}.Value, {
      readonly hasValues?: readonly (${imports.Literal} | ${imports.NamedNode})[];
      readonly languageIn?: readonly string[];
    }> = (values, { preferredLanguages, schema: { hasValues, languageIn } }) => {
      let chain = ${imports.Either}.of<Error, ${imports.Resource}.Values>(values);

      if (hasValues && hasValues.length > 0) {
        chain = chain.chain(values => {
          for (const hasValue of hasValues) {
            if (!values.find(value => value.term.equals(hasValue))) {
              const error = new ${imports.Resource}.MissingValueError(${{
                focusResource: code`values.focusResource`,
                propertyPath: code`values.propertyPath`,
              }});
              error.message = \`values missing \${hasValue}\`;
              return ${imports.Left}(error);
            }
          }
          return ${imports.Right}(values);
        });
      }

      if (languageIn && languageIn.length > 0) {
        chain = chain.chain(values => values.chainMap(value => value.toLiteral().chain(literal =>
          languageIn.includes(literal.language) ?
            ${imports.Right}(value) :
            ${imports.Left}(new ${imports.Resource}.MistypedValueError(${{
              actualValue: code`literal`,
              expectedValueType: "Literal",
              focusResource: code`value.focusResource`,
              propertyPath: code`value.propertyPath`,
            }}))
        )));
      }

      if (preferredLanguages && preferredLanguages.length > 0) {
        chain = chain.chain(values => {
          const literals: ${imports.Literal}[] = [];
          const literalValues: ${imports.Resource}.Value[] = [];
          const nonLiteralValues: ${imports.Resource}.Value[] = [];

          for (const value of values) {
            const term = value.toTerm().unsafeCoerce();
            if (term.termType === "Literal") {
              literals.push(term);
              literalValues.push(value);
            } else {
              nonLiteralValues.push(value);
            }
          }

          // Return all literals for the first preferredLanguage, then all literals for the second preferredLanguage, etc.
          // Within a preferredLanguage the literals may be in any order.
          const preferredLanguageLiteralValues: ${imports.Resource}.Value[] = [];
          for (const preferredLanguage of preferredLanguages) {
            for (let literalI = 0; literalI < literals.length; literalI++) {
              if (literals[literalI].language === preferredLanguage) {
                preferredLanguageLiteralValues.push(literalValues[literalI]);
              }
            }
          }

          return ${imports.Right}(${imports.Resource}.Values.fromArray({ focusResource: values.focusResource, propertyPath: values.propertyPath, values: nonLiteralValues.concat(preferredLanguageLiteralValues) }));
        });
      }

      return chain;
    };
}`,
  );
