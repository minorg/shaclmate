import { Either } from "purify-ts";
import type { BlankNodeType } from "./BlankNodeType.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IriType } from "./IriType.js";
import { mergeIdentifierTypes } from "./mergeIdentifierTypes.js";
import type { StructDiscriminatedUnionType } from "./StructDiscriminatedUnionType.js";
import type { StructIntersectionType } from "./StructIntersectionType.js";
import type { StructType } from "./StructType.js";

export type StructCompoundType =
  | StructIntersectionType
  | StructDiscriminatedUnionType;

export namespace StructCompoundType {
  export function identifierType(
    structCompoundType: StructCompoundType | StructType,
  ): Either<Error, BlankNodeType | IdentifierType | IriType> {
    if (structCompoundType.kind === "Struct") {
      return Either.of(structCompoundType.identifierType);
    }

    return Either.sequence(
      structCompoundType.members.map((member) => identifierType(member.type)),
    ).chain((identifierTypes) =>
      mergeIdentifierTypes(identifierTypes, {
        shapeIdentifier: structCompoundType.shapeIdentifier,
      }),
    );
  }
}
