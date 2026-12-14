import type { BlankNode, NamedNode } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";
import type { IdentifierNodeKind } from "@shaclmate/shacl-ast";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { BlankNodeType } from "./BlankNodeType.js";
import { IdentifierType } from "./IdentifierType.js";
import { IriType } from "./IriType.js";
import { LabelsByType } from "./LabelsByType.js";

type AstIdentifierType = BlankNodeType | IdentifierType | IriType;

export function mergeIdentifierTypes(
  identifierTypes: readonly AstIdentifierType[],
  { shapeIdentifier }: { shapeIdentifier: BlankNode | NamedNode },
): Either<Error, AstIdentifierType> {
  const classSet = new TermSet<NamedNode>();
  const nodeKinds = new Set<IdentifierNodeKind>();
  const in_ = new TermSet<NamedNode>();

  for (const identifierType of identifierTypes) {
    for (const class_ of identifierType.classes) {
      classSet.add(class_);
    }
    for (const nodeKind of identifierType.nodeKinds) {
      nodeKinds.add(nodeKind);
    }
    for (const inElement of identifierType.in) {
      in_.add(inElement);
    }
  }
  const classes = [...classSet];
  invariant(nodeKinds.size > 0);

  if (nodeKinds.size === 2) {
    if (in_.size > 0) {
      return Left(
        new Error(
          `${shapeIdentifier}: unable to merge blank node and IRI identifier types when one of the input IRI types has an in constraint`,
        ),
      );
    }

    return Either.of(
      new IdentifierType({
        classes,
        comments: [],
        labels: LabelsByType.empty,
        name: Maybe.empty(),
        shapeIdentifier,
      }),
    );
  }

  const identifierTypeNodeKind = [...nodeKinds][0];
  switch (identifierTypeNodeKind) {
    case "BlankNode":
      return Either.of(
        new BlankNodeType({
          classes,
          comments: [],
          labels: LabelsByType.empty,
          name: Maybe.empty(),
          shapeIdentifier,
        }),
      );
    case "IRI":
      return Either.of(
        new IriType({
          classes,
          comments: [],
          hasValue: Maybe.empty(),
          in: [...in_],
          labels: LabelsByType.empty,
          name: Maybe.empty(),
          shapeIdentifier,
        }),
      );
    default:
      identifierTypeNodeKind satisfies never;
      throw new Error("should never reach here");
  }
}
