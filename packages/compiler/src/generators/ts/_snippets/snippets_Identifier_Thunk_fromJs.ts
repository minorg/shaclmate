import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Identifier_Thunk_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Identifier.Thunk.fromJs`,
    code`\
namespace ${syntheticNamePrefix}Identifier {
  export type Thunk = () => ${snippets.Identifier};

  export namespace Thunk {
    export function fromJs<DefaultNamespaceT extends ${imports.NamespaceBuilder} = ${imports.NamespaceBuilder}>(identifier: Thunk | ${snippets.Identifier} | (keyof DefaultNamespaceT & string) | undefined, { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined }): ${imports.Either}<Error, Thunk> {
      switch (typeof identifier) {
        case "function":
          return ${imports.Either}.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return ${imports.Either}.of(() => captureIdentifier);
        }
        case "string":
          return ${imports.expandIri}(identifier, { dataFactory: ${imports.dataFactory}, defaultNamespace }).map(iri => (() => iri));
        case "undefined": {
          const captureIdentifier = ${imports.dataFactory}.blankNode();
          return ${imports.Either}.of(() => captureIdentifier);
        }
      }
    }
  }
}`,
  );
