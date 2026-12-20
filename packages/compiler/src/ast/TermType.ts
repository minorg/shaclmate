import type { Literal, NamedNode } from "@rdfjs/types";
import type { NodeKind } from "@shaclmate/shacl-ast";
import type { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { AbstractType } from "./AbstractType.js";
import { arrayEquals, maybeEquals, termEquals } from "./equals.js";

/**
 * Term type that is neither an IdentifierType nor a LiteralType, but one of these combinations:
 *  - BlankNode or Literal
 *  - BlankNode or IRI or Literal
 *  - IRI or Literal
 */
export class TermType extends AbstractType {
  override readonly kind = "Term";
  override readonly nodeKinds: ReadonlySet<NodeKind>;
  override readonly recursive = false;

  /**
   * If specified, an instance of this type must have this exact value.
   *
   * Corresponds to a single sh:hasValue statement on the shape.
   * Multiple sh:hasValue statements will be specified on SetType and this property will be unspecified.
   */
  readonly hasValue: Maybe<Literal | NamedNode>;

  /**
   * If non-empty, instances of this type must be members of this array.
   */
  readonly in: readonly (Literal | NamedNode)[];

  constructor({
    hasValue,
    nodeKinds,
    ...superParameters
  }: ConstructorParameters<typeof AbstractType>[0] & {
    hasValue: Maybe<Literal | NamedNode>;
    in: readonly (Literal | NamedNode)[];
    nodeKinds: ReadonlySet<NodeKind>;
  }) {
    super(superParameters);
    this.hasValue = hasValue;
    this.in = superParameters["in"];
    this.nodeKinds = nodeKinds;
    invariant(
      this.nodeKinds.has("Literal") &&
        (this.nodeKinds.has("BlankNode") || this.nodeKinds.has("IRI")),
      "should be IdentifierType or LiteralType",
    );
  }

  override equals(other: TermType): boolean {
    if (!super.equals(other)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.hasValue, other.hasValue)) {
      return false;
    }

    if (!arrayEquals(termEquals)(this.in, other.in)) {
      return false;
    }

    return true;
  }

  override toJSON() {
    return {
      ...super.toJSON(),
      hasValue: this.hasValue.extract(),
      in: this.in.length > 0 ? this.in : undefined,
      nodeKinds: [...this.nodeKinds],
    };
  }
}
