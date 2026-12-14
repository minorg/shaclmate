import type { BlankNode, NamedNode } from "@rdfjs/types";
import { TermSet } from "@rdfx/collection";
import type { IdentifierNodeKind } from "@shaclmate/shacl-ast";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import { AbstractIdentifierType } from "./AbstractIdentifierType.js";

/**
 * A type corresponding to sh:nodeKind sh:BlankNodeOrIRI, and not corresponding to a node shape.
 */
export class IdentifierType extends AbstractIdentifierType<
  BlankNode | NamedNode
> {
  override readonly kind = "Identifier";
  override readonly nodeKinds = nodeKinds;

  constructor(
    superParameters: Omit<
      ConstructorParameters<
        typeof AbstractIdentifierType<BlankNode | NamedNode>
      >[0],
      "hasValue" | "in"
    >,
  ) {
    super({
      ...superParameters,
      hasValue: Maybe.empty(),
      in: [],
    });
  }
}

const nodeKinds: ReadonlySet<IdentifierNodeKind> = new Set([
  "BlankNode",
  "IRI",
]);

export namespace IdentifierType {
  type AstIdentifierType = ast.BlankNodeType | ast.IdentifierType | ast.IriType;

  export function merge(
    astIdentifierTypes: readonly AstIdentifierType[],
    { shapeIdentifier }: { shapeIdentifier: BlankNode | NamedNode },
  ): Either<Error, AstIdentifierType> {
    const astIdentifierTypeNodeKinds = new Set<IdentifierNodeKind>();
    const astIdentifierTypesIn = new TermSet<NamedNode>();

    for (const astIdentifierType of astIdentifierTypes) {
      for (const nodeKind of astIdentifierType.nodeKinds) {
        astIdentifierTypeNodeKinds.add(nodeKind);
      }
      for (const in_ of astIdentifierType.in) {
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
            classes: [],
            comments: [],
            labels: ast.LabelsByType.empty,
            name: Maybe.empty(),
            shapeIdentifier,
          }),
        );
      case "IRI":
        return Either.of(
          new ast.IriType({
            classes: [],
            comments: [],
            hasValue: Maybe.empty(),
            in: [...astIdentifierTypesIn],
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
}
