import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ConstNamedNode_Thunk_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ConstNamedNode.Thunk.fromJs`,
    code`\
namespace ${syntheticNamePrefix}ConstNamedNode {
  export type Thunk<IriT extends string> = () => ${snippets.ConstNamedNode}<IriT>;

  export namespace Thunk {
    export function fromJs<IriT extends string>(identifier: Thunk<IriT> | ${snippets.ConstNamedNode}<IriT> | IriT, _options: { defaultNamespace: ${imports.NamespaceBuilder} | undefined }): ${imports.Either}<Error, Thunk<IriT>> {
      switch (typeof identifier) {
        case "function":
          return ${imports.Either}.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return ${imports.Either}.of(() => captureIdentifier);
        }
        case "string": {
          const captureIdentifier = ${imports.dataFactory}.namedNode<IriT>(identifier) as unknown as ${snippets.ConstNamedNode}<IriT>;
          return ${imports.Either}.of(() => captureIdentifier);
        }
      }
    }
  }
}`,
  );
