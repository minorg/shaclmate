import { AbstractType } from "./AbstractType.js";

/**
 * A type corresponding to sh:nodeKind sh:BlankNode.
 */
export class BlankNodeType extends AbstractType {
  override readonly kind = "BlankNode";
  override readonly nodeKinds = nodeKinds;
  override readonly recursive = false;
}

const nodeKinds: ReadonlySet<"BlankNode"> = new Set(["BlankNode"]);
