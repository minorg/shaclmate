import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Mutable: SnippetFactory = ({ syntheticNamePrefix }) =>
  conditionalOutput(
    `${syntheticNamePrefix}Mutable`,
    code`type ${syntheticNamePrefix}Mutable<T> = { -readonly [K in keyof T]: T[K]; };`,
  );
