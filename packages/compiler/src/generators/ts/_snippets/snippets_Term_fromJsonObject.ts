import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_fromJsonObject: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.fromJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export function fromJsonObject<TermT extends ${snippets.Term}>(jsonObject: ${snippets.Term_JsonObject}, options: Parameters<${snippets.FromJsonFunction}<${snippets.Term_JsonObject}, TermT, ${snippets.Term_Schema}<TermT>>>[1]): ${imports.Either}<Error, TermT> {
    const { schema } = options;

    for (const termType of schema.types) {
      switch (termType) {
        case "BlankNode": {
          if ("@id" in jsonObject && jsonObject["@id"].startsWith("_:")) {
            return ${snippets.BlankNode_fromJsonObject}(jsonObject) as ${imports.Either}<Error, TermT>;
          }
          break;
        }
        case "Literal": {
          if ("@value" in jsonObject) {
            return ${snippets.Literal_fromJsonObject}(jsonObject) as ${imports.Either}<Error, TermT>;
          }
          break;
        }
        case "NamedNode": {
          if ("@id" in jsonObject && !jsonObject["@id"].startsWith("_:")) {
            return ${snippets.NamedNode_fromJsonObject}(jsonObject, { ...options, schema: { kind: "Iri" } }) as ${imports.Either}<Error, TermT>;
          }
          break;
        }
      }
    }

    return ${imports.Left}(new Error("unable to deserialize term from JSON"));
  }
}`,
  );
