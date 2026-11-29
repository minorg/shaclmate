import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ConversionFunction: SnippetFactory = ({
  imports,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}FromJsFunction`,
    code`\
type ${syntheticNamePrefix}FromJsFunction<SourceT, TargetT, DefaultNamespaceT extends ${imports.NamespaceBuilder} = ${imports.NamespaceBuilder}> = (source: SourceT, options: { defaultNamespace: DefaultNamespaceT | undefined }) => ${imports.Either}<Error, TargetT>;`,
  );
