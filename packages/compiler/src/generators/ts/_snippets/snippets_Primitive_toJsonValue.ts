import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_Primitive_toJsonValue: SnippetFactory = ({
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}Primitive.toJsonValue`,
    code`\
namespace ${syntheticNamePrefix}Primitive {
  export function toJsonValue<PrimitiveT extends boolean | number | string>(primitive: PrimitiveT): PrimitiveT {
    return primitive;
  }
}`,
  );
