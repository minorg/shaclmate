import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_PrimitiveLiteral: SnippetFactory = ({
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}PrimitiveLiteral`,
    code`\
export type ${syntheticNamePrefix}PrimitiveLiteral<T extends W, W extends ${snippets.Primitive} = ${snippets.Primitive}> = true extends (
  | (bigint extends W ? ([bigint] extends [T] ? true : false) : false)
  | (boolean extends W ? ([boolean] extends [T] ? true : false) : false)
  | (number extends W ? ([number] extends [T] ? true : false) : false)
  | (string extends W ? ([string] extends [T] ? true : false) : false)
) ? never : T;`,
  );
