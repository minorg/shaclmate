import type { BlankNode, NamedNode } from "@rdfjs/types";
import type { IdentifierNodeKind } from "@shaclmate/shacl-ast";
import { Maybe } from "purify-ts";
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
      "hasValue" | "in_"
    >,
  ) {
    super({
      ...superParameters,
      hasValue: Maybe.empty(),
      in_: [],
    });
  }
}

const nodeKinds: ReadonlySet<IdentifierNodeKind> = new Set([
  "BlankNode",
  "IRI",
]);
