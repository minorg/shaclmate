import type { NamedNode } from "@rdfjs/types";

import type { Maybe } from "purify-ts";

import { AbstractType } from "./AbstractType.js";
import { arrayEquals, maybeEquals, termEquals } from "./equals.js";

/**
 * A type corresponding to sh:nodeKind sh:IRI.
 */
export class IriType extends AbstractType {
  /**
   * If specified, an instance of this type must have this exact value.
   *
   * Corresponds to a single sh:hasValue statement on the shape.
   * Multiple sh:hasValue statements will be specified on SetType and this property will be unspecified.
   */
  readonly hasValue: Maybe<NamedNode>;

  /**
   * If non-empty, instances of this type must be members of this array.
   */
  readonly in: readonly NamedNode[];

  override readonly kind = "Iri";
  override readonly nodeKinds = nodeKinds;
  override readonly recursive = false;

  constructor({
    hasValue,
    ...superParameters
  }: {
    hasValue: Maybe<NamedNode>;
    in: readonly NamedNode[];
  } & ConstructorParameters<typeof AbstractType>[0]) {
    super(superParameters);
    this.hasValue = hasValue;
    this.in = superParameters["in"];
  }

  override equals(other: IriType): boolean {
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
    };
  }
}

const nodeKinds: ReadonlySet<"IRI"> = new Set(["IRI"]);
