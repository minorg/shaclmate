import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_NamedNode_Thunk_fromJs: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}NamedNode.Thunk.fromJs`,
    code`\
namespace ${syntheticNamePrefix}NamedNode {
  export type Thunk = () => ${imports.NamedNode};

  export namespace Thunk {
    export function fromJs<DefaultNamespaceT extends ${imports.NamespaceBuilder} = ${imports.NamespaceBuilder}>(identifier: Thunk | ${imports.NamedNode} | (keyof DefaultNamespaceT & string), { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined }): ${imports.Either}<Error, Thunk> {
      switch (typeof identifier) {
        case "function":
          return ${imports.Either}.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return ${imports.Either}.of(() => captureIdentifier);
        }
        case "string": {
          return ${imports.expandIri}(identifier, { dataFactory: ${imports.dataFactory}, defaultNamespace }).map(iri => (() => iri));
        }
      }
    }
  }
}`,
  );
