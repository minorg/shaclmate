import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_identityFromJsFunction: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}identityFromJsFunction`,
    code`\
function ${syntheticNamePrefix}identityFromJsFunction<T>(value: T, _options: { defaultNamespace: ${imports.NamespaceBuilder} | undefined }): ${imports.Either}<Error, T> {
  return ${imports.Either}.of(value);
}`,
  );
