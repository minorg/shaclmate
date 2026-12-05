import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_TypeGuardFunction: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}TypeGuardFunction`,
    code`\
type ${syntheticNamePrefix}TypeGuardFunction<T> = (value: unknown) => value is T;`,
  );
