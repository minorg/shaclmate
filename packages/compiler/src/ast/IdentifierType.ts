import type { IdentifierNodeKind } from "@shaclmate/shacl-ast";
import { AbstractType } from "./AbstractType.js";

/**
 * A type corresponding to sh:nodeKind sh:BlankNodeOrIRI, and not corresponding to a node shape.
 *
 * IdentifierType can't have hasValue or in because would imply the values of the type can only
 * be IRIs, in which case this would be IriType.
 */
export class IdentifierType extends AbstractType {
  override readonly kind = "Identifier";
  override readonly nodeKinds = nodeKinds;
  override readonly recursive = false;
}

const nodeKinds: ReadonlySet<IdentifierNodeKind> = new Set([
  "BlankNode",
  "IRI",
]);
