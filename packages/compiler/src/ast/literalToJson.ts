import type { Literal } from "@rdfjs/types";
import { LiteralDecoder, literalDatatypeDefinitions } from "@rdfx/literal";
import { rdf } from "@tpluscode/rdf-ns-builders";

export function literalToJson(
  literal: Literal,
):
  | boolean
  | number
  | string
  | { "@datatype": string; "@value": string }
  | { "@language": string; "@value": string } {
  if (literal.datatype.equals(rdf.langString)) {
    return {
      "@language": literal.language,
      "@value": literal.value,
    };
  }

  const literalDatatypeDefinition =
    literalDatatypeDefinitions[literal.datatype.value];
  if (literalDatatypeDefinition) {
    switch (literalDatatypeDefinition.kind) {
      case "boolean":
        return LiteralDecoder.decodeBooleanLiteral(literal).unsafeCoerce();
      case "float":
      case "int":
        return LiteralDecoder.decodeNumberLiteral(literal).unsafeCoerce();
      case "string":
        return literal.value;
      case "bigdecimal":
      case "bigint":
      case "date":
      case "datetime":
        break; // Drop down
      default:
        literalDatatypeDefinition satisfies never;
        throw new RangeError();
    }
  }

  return {
    "@datatype": literal.datatype.value,
    "@value": literal.value,
  };
}
