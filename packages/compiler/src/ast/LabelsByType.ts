import type { Literal } from "@rdfjs/types";
import { invariant } from "ts-invariant";
import { arrayEquals, termEquals } from "./equals.js";
import type { LabelType } from "./LabelType.js";
import { labelTypes } from "./labelTypes.js";
import { literalToJson } from "./literalToJson.js";

export class LabelsByType implements Record<LabelType, readonly Literal[]> {
  static readonly empty = new LabelsByType();

  /**
   * Alternative labels, from skos:altLabel.
   */
  readonly alternative: readonly Literal[];

  /**
   * Hidden labels, from skos:hiddenLabel.
   */
  readonly hidden: readonly Literal[];

  /**
   * Names, from sh:name or shaclmate:name.
   */
  readonly name: readonly Literal[];

  /**
   * Preferred labels, from skos:prefLabel.
   *
   * There should only be one preferred label per language.
   */
  readonly preferred: readonly Literal[];

  /**
   * Unqualified labels, from rdfs:label.
   */
  readonly unqualified: readonly Literal[];

  constructor(options?: {
    alternative?: readonly Literal[];
    hidden?: readonly Literal[];
    name?: readonly Literal[];
    preferred?: readonly Literal[];
    unqualified?: readonly Literal[];
  }) {
    this.alternative = options?.alternative ?? [];
    this.hidden = options?.hidden ?? [];
    this.name = options?.name ?? [];
    this.preferred = options?.preferred ?? [];
    this.unqualified = options?.unqualified ?? [];
  }

  *entries(): Generator<[LabelType, readonly Literal[]]> {
    for (const labelType of labelTypes) {
      const labels = this[labelType];
      if (labels.length > 0) {
        yield [labelType, labels];
      }
    }
  }

  get isEmpty(): boolean {
    return (
      this.alternative.length === 0 &&
      this.hidden.length === 0 &&
      this.preferred.length === 0 &&
      this.unqualified.length === 0
    );
  }

  equals(other: LabelsByType): boolean {
    const literalArrayEquals = arrayEquals(termEquals);

    if (!literalArrayEquals(this.alternative, other.alternative)) {
      return false;
    }

    if (!literalArrayEquals(this.hidden, other.hidden)) {
      return false;
    }

    if (!literalArrayEquals(this.preferred, other.preferred)) {
      return false;
    }

    if (!literalArrayEquals(this.unqualified, other.unqualified)) {
      return false;
    }

    return true;
  }

  toJSON() {
    const json: Record<string, ReturnType<typeof literalToJson>[]> = {};
    for (const labelType of labelTypes) {
      if (this[labelType].length > 0) {
        json[labelType] = this[labelType].map(literalToJson);
      }
    }
    return json;
  }
}

export namespace LabelsByType {
  export function merge(labelsByTypes: LabelsByType[]): LabelsByType {
    if (labelsByTypes.length === 1) {
      return labelsByTypes[0];
    }
    invariant(labelsByTypes.length > 0);

    const merged: Record<LabelType, Literal[]> = {
      alternative: [],
      hidden: [],
      name: [],
      preferred: [],
      unqualified: [],
    };

    for (const astLabels_ of labelsByTypes) {
      for (const labelType of labelTypes) {
        for (const label of astLabels_[labelType]) {
          if (
            !merged[labelType].some((existingLabel) =>
              existingLabel.equals(label),
            )
          ) {
            merged[labelType].push(label);
          }
        }
      }
    }

    return new LabelsByType(merged);
  }
}
