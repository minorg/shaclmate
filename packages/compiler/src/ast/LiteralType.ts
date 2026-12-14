import type { Literal, NamedNode } from "@rdfjs/types";
import type { Maybe } from "purify-ts";
import type { AbstractTermType } from "./AbstractTermType.js";
import { AbstractType } from "./AbstractType.js";
import {
  arrayEquals,
  maybeEquals,
  strictEquals,
  termEquals,
} from "./equals.js";

export class LiteralType extends AbstractType {
  readonly datatype: Maybe<NamedNode>;

  /**
   * If specified, an instance of this type must have this exact value.
   *
   * Corresponds to a single sh:hasValue statement on the shape.
   * Multiple sh:hasValue statements will be specified on SetType and this property will be unspecified.
   */
  readonly hasValue: Maybe<Literal>;

  /**
   * If non-empty, instances of this type must be members of this array.
   */
  readonly in: readonly Literal[];

  override readonly kind = "Literal";
  override readonly nodeKinds = nodeKinds;
  readonly languageIn: readonly string[];
  readonly maxExclusive: Maybe<Literal>;
  readonly maxInclusive: Maybe<Literal>;
  readonly minExclusive: Maybe<Literal>;
  readonly minInclusive: Maybe<Literal>;

  constructor({
    datatype,
    hasValue,
    languageIn,
    maxExclusive,
    maxInclusive,
    minExclusive,
    minInclusive,
    ...superParameters
  }: {
    datatype: Maybe<NamedNode>;
    hasValue: Maybe<Literal>;
    in: readonly Literal[];
    languageIn: readonly string[];
    maxExclusive: Maybe<Literal>;
    maxInclusive: Maybe<Literal>;
    minExclusive: Maybe<Literal>;
    minInclusive: Maybe<Literal>;
  } & Omit<
    ConstructorParameters<typeof AbstractTermType<Literal, Literal>>[0],
    "nodeKinds"
  >) {
    super(superParameters);
    this.datatype = datatype;
    this.hasValue = hasValue;
    this.in = superParameters["in"];
    this.languageIn = languageIn;
    this.maxExclusive = maxExclusive;
    this.maxInclusive = maxInclusive;
    this.minExclusive = minExclusive;
    this.minInclusive = minInclusive;
  }

  override equals(other: LiteralType): boolean {
    if (!super.equals(other)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.datatype, other.datatype)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.hasValue, other.hasValue)) {
      return false;
    }

    if (!arrayEquals(termEquals)(this.in, other.in)) {
      return false;
    }

    if (!arrayEquals(strictEquals)(this.languageIn, other.languageIn)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.maxExclusive, other.maxExclusive)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.maxInclusive, other.maxInclusive)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.minExclusive, other.minExclusive)) {
      return false;
    }

    if (!maybeEquals(termEquals)(this.minInclusive, other.minInclusive)) {
      return false;
    }

    return true;
  }

  override toJSON() {
    return {
      ...super.toJSON(),
      datatype: this.datatype.extract(),
      hasValue: this.hasValue.extract(),
      in: this.in.length > 0 ? this.in : undefined,
      languageIn: this.languageIn.length > 0 ? this.languageIn : undefined,
      maxExclusive: this.maxExclusive.extract(),
      maxInclusive: this.maxInclusive.extract(),
      minExclusive: this.minExclusive.extract(),
      minInclusive: this.minInclusive.extract(),
    };
  }
}

const nodeKinds: ReadonlySet<"Literal"> = new Set(["Literal"]);
