import type { Literal } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";
import { PropertyPath } from "@rdfx/resource";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import { mergeAstIdentifierTypes } from "./mergeAstIdentifierTypes.js";
import { mergeAstLabels } from "./mergeAstLabels.js";
import { mergeAstStructTypeRdfFields } from "./mergeAstStructTypeRdfTypeFields.js";

export function mergeAstStructTypes(
  astStructTypes: readonly ast.StructType[],
  { shapeIdentifier }: { shapeIdentifier: ast.AbstractType["shapeIdentifier"] },
): Either<Error, ast.StructType> {
  if (astStructTypes.length === 1) {
    return Either.of(astStructTypes[0]);
  }
  invariant(astStructTypes.length > 0);

  // Loop over the struct types once to collect everything.
  const mergedComments = new TermSet<Literal>();
  let mergedName: string | undefined;
  const unmergedShaclFields: ast.StructType.ShaclField[] = [];
  const unmergedLabels: ast.LabelsByType[] = [];
  const unmergedIdentifierTypes: ast.StructType["identifierType"][] = [];
  const unmergedRdfTypeFields: ast.StructType.RdfTypeField[] = [];
  for (const astStructType of astStructTypes) {
    if (astStructType.extern) {
      return Left(new Error(`${astStructType}: can't merge an extern struct`));
    }

    for (const comment of astStructType.comments) {
      mergedComments.add(comment);
    }

    unmergedIdentifierTypes.push(astStructType.identifierType);

    unmergedLabels.push(astStructType.labels);

    const name = astStructType.name.extract();
    if (name) {
      if (!mergedName) {
        mergedName = name;
      } else if (name !== mergedName) {
        return Left(
          new Error(
            `${astStructType}: conflicting names (${mergedName} vs. ${name})`,
          ),
        );
      }
    }

    for (const field of astStructType.fields) {
      switch (field.kind) {
        case "Identifier":
          continue; // Handled by the identifier type merge
        case "RdfType":
          unmergedRdfTypeFields.push(field);
          break;
        case "Shacl": {
          const shaclField = field;
          if (
            unmergedShaclFields.some((existingShaclField) =>
              PropertyPath.equals(existingShaclField.path, shaclField.path),
            )
          ) {
            return Left(
              new Error(
                `${astStructType}: unable to merge SHACL struct fields with the same path (${PropertyPath.toString(shaclField.path)})`,
              ),
            );
          }
          unmergedShaclFields.push(shaclField);
          break;
        }
        default:
          field satisfies never;
      }
    }
  }

  const mergedIdentifierTypeEither = mergeAstIdentifierTypes(
    unmergedIdentifierTypes,
    {
      shapeIdentifier,
    },
  );
  if (mergedIdentifierTypeEither.isLeft()) {
    return mergedIdentifierTypeEither;
  }
  const mergedIdentifierType =
    mergedIdentifierTypeEither.extract() as ast.StructType.IdentifierField["type"];

  const mergedStructType = new ast.StructType({
    comments: [...mergedComments],
    extern: false,
    identifierType: mergedIdentifierType,
    labels: mergeAstLabels(unmergedLabels),
    name: Maybe.fromNullable(mergedName),
    shapeIdentifier,
    synthetic: true,
    tsImports: astStructTypes.flatMap(
      (astStructType) => astStructType.tsImports,
    ),
  });

  if (mergedIdentifierType.kind !== "BlankNode") {
    mergedStructType.addField(
      new ast.StructType.IdentifierField({
        structType: mergedStructType,
        type: mergedIdentifierType,
      }),
    );
  }

  if (unmergedRdfTypeFields.length > 0) {
    mergedStructType.addField(
      new ast.StructType.RdfTypeField({
        ...mergeAstStructTypeRdfFields(unmergedRdfTypeFields),
        structType: mergedStructType,
      }),
    );
  }

  for (const unmergedShaclField of unmergedShaclFields) {
    // Recreate the field, pointing at the merged struct type
    mergedStructType.addField(
      new ast.StructType.ShaclField({
        ...unmergedShaclField,
        structType: mergedStructType,
      }),
    );
  }

  return Either.of(mergedStructType);
}
