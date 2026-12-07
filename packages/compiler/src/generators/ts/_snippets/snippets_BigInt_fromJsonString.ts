import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_BigInt_fromJsonString: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}BigInt.fromJsonString`,
    code`\
namespace ${syntheticNamePrefix}BigInt {
  export function fromJsonString<JsonValueT extends string, BigIntT extends bigint>(jsonValue: JsonValueT, options: Parameters<${snippets.FromJsonFunction}<string, BigIntT, ${snippets.Numeric_Schema}<BigIntT>>>[1]): ${imports.Either}<Error, BigIntT> {
    const { schema } = options;
    return ${imports.Either}.encase(() => BigInt(jsonValue) as BigIntT)
      .chain(value => ${snippets.constrainPrimitive}<BigIntT, bigint>(value, schema.in)) as ${imports.Either}<Error, BigIntT>;
  }
}`,
  );
