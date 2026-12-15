import type { Literal, NamedNode } from "@rdfjs/types";
import { Maybe } from "purify-ts";
import { InvariantError, invariant } from "ts-invariant";
import { AbstractCollectionType } from "./AbstractCollectionType.js";
import { arrayEquals, termEquals } from "./equals.js";

/**
 * An unordered set of items of a specific type.
 */
export class SetType<
  ItemTypeT extends SetType.ItemType = SetType.ItemType,
> extends AbstractCollectionType<ItemTypeT> {
  override readonly kind = "Set";

  /**
   * If specified, an instance of this type must include these values.
   *
   * Corresponds to multiple sh:hasValue statements on the shape.
   * hasValues must be >= minCount but can be < maxCount.
   *
   * ItemType.hasValue should be unspecified.
   */
  readonly hasValues: readonly (Literal | NamedNode)[];

  /**
   * Minimum number of items in the set.
   */
  readonly minCount: bigint;

  constructor({
    hasValues,
    itemType,
    minCount,
    ...superParameters
  }: { hasValues: readonly (Literal | NamedNode)[]; minCount: bigint } & Pick<
    ConstructorParameters<typeof AbstractCollectionType<ItemTypeT>>[0],
    "itemType" | "mutable"
  >) {
    super({
      ...superParameters,
      comments: itemType.comments,
      itemType,
      labels: itemType.labels,
      name: Maybe.empty(),
      shapeIdentifier: itemType.shapeIdentifier,
    });
    invariant(minCount >= 0n, "set minCount must be >= 0");
    if (minCount < hasValues.length) {
      throw new InvariantError(
        `set hasValues length (${hasValues.length}) must be >= minCount (${minCount})`,
      );
    }
    this.hasValues = hasValues;
    this.minCount = minCount;
  }

  override equals(other: SetType<ItemTypeT>): boolean {
    if (!super.equals(other)) {
      return false;
    }

    if (!arrayEquals(termEquals)(this.hasValues, other.hasValues)) {
      return false;
    }

    if (this.minCount !== other.minCount) {
      return false;
    }

    return true;
  }

  override toJSON() {
    return {
      ...super.toJSON(),
      minCount: Number(this.minCount),
    };
  }
}

export namespace SetType {
  export type ItemType = AbstractCollectionType.ItemType;
  export const isItemType = AbstractCollectionType.isItemType;
}
