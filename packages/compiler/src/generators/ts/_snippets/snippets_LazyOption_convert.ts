import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_LazyOption_convert: SnippetFactory = ({
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}LazyOption.convert`,
    code`\
export namespace ${syntheticNamePrefix}LazyOption {
  export function convert<PartialT, ResolvedT>(
    resolvedToPartial: (resolved: ResolvedT) => PartialT
  ): ${snippets.ConversionFunction}<${snippets.LazyOption}<PartialT, ResolvedT> | ${imports.Maybe}<ResolvedT> | ResolvedT | undefined, ${snippets.LazyOption}<PartialT, ResolvedT>> {
    return (value) => {
      if (value instanceof ${snippets.LazyOption}) {
        return ${imports.Either}.of(value);
      }

      let extractedValue: PartialT | ResolvedT | undefined;
      if (typeof value === "undefined") {
        extractedValue = value;
      } else if (${imports.Maybe}.isMaybe(value)) {
        extractedValue = value.extract();
      } else {
        extractedValue = value;
      }

      if (typeof extractedValue === "undefined") {
        return ${imports.Either}.of(new ${snippets.LazyOption}<PartialT, ResolvedT>({
          partial: ${imports.Maybe}.empty(),
          resolver: async () => { throw new Error("should never be called"); }
        }));
      }

      const resolved = extractedValue as ResolvedT;
      return ${imports.Either}.of(
        new ${snippets.LazyOption}({
          partial: ${imports.Maybe}.of(resolvedToPartial(resolved)),
          resolver: async () => ${imports.Right}(resolved)
        })
      );
    };
  }
}`,
  );
