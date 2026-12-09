import { Maybe } from "purify-ts";
import { AbstractCollectionType } from "./AbstractCollectionType.js";

/**
 * An unordered set of items of a specific type.
 */
export class SetType<
  ItemTypeT extends SetType.ItemType = SetType.ItemType,
> extends AbstractCollectionType<ItemTypeT> {
  override readonly kind = "Set";

  /**
   * Minimum number of items in the set.
   */
  readonly minCount: bigint;

  constructor({
    itemType,
    minCount,
    ...superParameters
  }: { minCount: bigint } & Pick<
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
    this.minCount = minCount;
  }

  override equals(other: SetType<ItemTypeT>): boolean {
    if (!super.equals(other)) {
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
