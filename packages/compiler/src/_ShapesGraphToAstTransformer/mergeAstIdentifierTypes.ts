import type { BlankNode, NamedNode } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";
import type { IdentifierNodeKind } from "@shaclmate/shacl-ast";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";

type AstIdentifierType = ast.BlankNodeType | ast.IdentifierType | ast.IriType;

export function mergeAstIdentifierTypes(
  astIdentifierTypes: readonly AstIdentifierType[],
  { shapeIdentifier }: { shapeIdentifier: BlankNode | NamedNode },
): Either<Error, AstIdentifierType> {
  const astIdentifierTypeNodeKinds = new Set<IdentifierNodeKind>();
  const astIdentifierTypesIn = new TermSet<NamedNode>();

  for (const astIdentifierType of astIdentifierTypes) {
    for (const nodeKind of astIdentifierType.nodeKinds) {
      astIdentifierTypeNodeKinds.add(nodeKind);
    }
    for (const in_ of astIdentifierType.in_) {
      astIdentifierTypesIn.add(in_);
    }
  }
  invariant(astIdentifierTypeNodeKinds.size > 0);

  if (astIdentifierTypeNodeKinds.size === 2) {
    if (astIdentifierTypesIn.size > 0) {
      return Left(
        new Error(
          `${shapeIdentifier}: unable to merge blank node and IRI identifier types when one of the input IRI types has an in constraint`,
        ),
      );
    }

    return Either.of(
      new ast.IdentifierType({
        comments: [],
        labels: ast.LabelsByType.empty,
        name: Maybe.empty(),
        shapeIdentifier,
      }),
    );
  }

  const astIdentifierTypeNodeKind = [...astIdentifierTypeNodeKinds][0];
  switch (astIdentifierTypeNodeKind) {
    case "BlankNode":
      return Either.of(
        new ast.BlankNodeType({
          comments: [],
          labels: ast.LabelsByType.empty,
          name: Maybe.empty(),
          shapeIdentifier,
        }),
      );
    case "IRI":
      return Either.of(
        new ast.IriType({
          comments: [],
          hasValues: [],
          in_: [...astIdentifierTypesIn],
          labels: ast.LabelsByType.empty,
          name: Maybe.empty(),
          shapeIdentifier,
        }),
      );
    default:
      astIdentifierTypeNodeKind satisfies never;
      throw new Error("should never reach here");
  }
}
