import { Either } from "purify-ts";
import { mergeAstIdentifierTypes } from "../_ShapesGraphToAstTransformer/mergeAstIdentifierTypes.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IriType } from "./IriType.js";
import type { StructDiscriminatedUnionType } from "./StructDiscriminatedUnionType.js";
import type { StructIntersectionType } from "./StructIntersectionType.js";
import type { StructType } from "./StructType.js";

export type StructCompoundType =
  | StructIntersectionType
  | StructDiscriminatedUnionType;

export namespace StructCompoundType {
  export function hasIdentifierField(
    structCompoundType: StructCompoundType | StructType,
  ): boolean {
    if (structCompoundType.kind === "Struct") {
      return structCompoundType.identifierField.isJust();
    }
    return structCompoundType.members.every((member) =>
      hasIdentifierField(member.type),
    );
  }

  export function identifierType(
    structCompoundType: StructCompoundType | StructType,
  ): Either<Error, BlankNodeType | IdentifierType | IriType> {
    if (structCompoundType.kind === "Struct") {
      return Either.of(structCompoundType.identifierType);
    }

    return Either.sequence(
      structCompoundType.members.map((member) => identifierType(member.type)),
    ).chain((identifierTypes) =>
      mergeAstIdentifierTypes(identifierTypes, {
        shapeIdentifier: structCompoundType.shapeIdentifier,
      }),
    );
  }
}
