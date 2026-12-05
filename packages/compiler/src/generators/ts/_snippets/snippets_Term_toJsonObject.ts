import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Term_toJsonObject: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Term.toJsonObject`,
    code`\
namespace ${syntheticNamePrefix}Term {    
  export const toJsonObject: ${snippets.ToJsonFunction}<${snippets.Term}, ${snippets.Term_JsonObject}> =
    (term) => {
      switch (term.termType) {
        case "BlankNode":
          return ${snippets.BlankNode_toJsonObject}(term);
        case "NamedNode":
          return ${snippets.NamedNode_toJsonObject}(term);
        case "Literal":
          return ${snippets.Literal_toJsonObject}(term);
      }
    };
}`,
  );
