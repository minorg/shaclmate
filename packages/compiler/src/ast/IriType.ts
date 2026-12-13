import type { NamedNode } from "@rdfjs/types";

import { AbstractIdentifierType } from "./AbstractIdentifierType.js";

/**
 * A type corresponding to sh:nodeKind sh:IRI.
 */
export class IriType extends AbstractIdentifierType<NamedNode> {
  override readonly kind = "Iri";
  override readonly nodeKinds = nodeKinds;
}

const nodeKinds: ReadonlySet<"IRI"> = new Set(["IRI"]);
