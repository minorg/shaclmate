import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import type { Maybe } from "purify-ts";
import { AbstractType } from "./AbstractType.js";
import {
  arrayEquals,
  maybeEquals,
  setEquals,
  strictEquals,
  termEquals,
} from "./equals.js";

/**
 * Abstract base class of term types (BlankNodeType, IdentifierType, LiteralType, IriType, TermType).
 *
 * ConstantTermT is the type of sh:hasValue and sh:in.
 * RuntimeTermT is the type of values at runtime.
 *
 * The two are differentiated because identifiers can have BlankNode or NamedNode values at runtime but only NamedNode values for sh:defaultValue et al.
 */
export abstract class AbstractTermType<
  ConstantTermT extends Literal | NamedNode = Literal | NamedNode,
  _RuntimeTermT extends BlankNode | Literal | NamedNode =
    | BlankNode
    | Literal
    | NamedNode,
> extends AbstractType {
  /**
   * If specified, an instance of this type must have this exact value.
   *
   * Corresponds to a single sh:hasValue statement on the shape.
   * Multiple sh:hasValue statements will be specified on SetType and this property will be unspecified.
   */
  readonly hasValue: Maybe<ConstantTermT>;

  /**
   * If non-empty, instances of this type must be members of this array.
   */
  readonly in: readonly ConstantTermT[];

  abstract override readonly kind:
    | "BlankNode"
    | "Identifier"
    | "Iri"
    | "Literal"
    | "Term";
  override readonly recursive = false;

  constructor({
    hasValue,
    ...superParameters
  }: {
    hasValue: Maybe<ConstantTermT>;
    in: readonly ConstantTermT[];
  } & ConstructorParameters<typeof AbstractType>[0]) {
    super(superParameters);
    this.hasValue = hasValue;
    this.in = superParameters["in"];
  }

  override equals(
    other: AbstractTermType<ConstantTermT, _RuntimeTermT>,
  ): boolean {
    if (!super.equals(other)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.hasValue, other.hasValue)) {
      return false;
    }

    if (!arrayEquals(termEquals)(this.in, other.in)) {
      return false;
    }

    if (!setEquals(strictEquals)(this.nodeKinds, other.nodeKinds)) {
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
