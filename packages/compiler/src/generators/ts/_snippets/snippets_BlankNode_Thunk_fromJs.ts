import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BlankNode_Thunk_fromJs: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BlankNode.Thunk.fromJs`,
    code`\
namespace ${syntheticNamePrefix}BlankNode {
  export type Thunk = () => ${imports.BlankNode};

  export namespace Thunk {
    export const fromJs: ${snippets.FromJsFunction}<Thunk | ${imports.BlankNode} | undefined, Thunk> = (identifier) => {
      switch (typeof identifier) {
        case "function":
          return ${imports.Either}.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return ${imports.Either}.of(() => captureIdentifier);
        }
        case "undefined": {
          const captureIdentifier = ${imports.dataFactory}.blankNode();
          return ${imports.Either}.of(() => captureIdentifier);
        }
      }
    }
  }
}`,
  );
