import type { BlankNode } from "@rdfjs/types";
import { Maybe } from "purify-ts";
import { AbstractIdentifierType } from "./AbstractIdentifierType.js";

/**
 * A type corresponding to sh:nodeKind sh:BlankNode.
 */
export class BlankNodeType extends AbstractIdentifierType<BlankNode> {
  override readonly kind = "BlankNode";
  override readonly nodeKinds = nodeKinds;

  constructor(
    superParameters: Omit<
      ConstructorParameters<typeof AbstractIdentifierType<BlankNode>>[0],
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

const nodeKinds: ReadonlySet<"BlankNode"> = new Set(["BlankNode"]);
