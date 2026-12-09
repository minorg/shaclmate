import { Maybe } from "purify-ts";
import { AbstractContainerType } from "./AbstractContainerType.js";

/**
 * A type with zero or one values of an item type.
 */
export class OptionType<
  ItemTypeT extends OptionType.ItemType = OptionType.ItemType,
> extends AbstractContainerType<ItemTypeT> {
  override readonly kind = "Option";

  constructor({
    itemType,
  }: Pick<
    ConstructorParameters<typeof AbstractContainerType<ItemTypeT>>[0],
    "itemType"
  >) {
    super({
      comments: itemType.comments,
      itemType,
      labels: itemType.labels,
      name: Maybe.empty(),
      shapeIdentifier: itemType.shapeIdentifier,
    });
  }
}

export namespace OptionType {
  export type ItemType = AbstractContainerType.ItemType;
  export const isItemType = AbstractContainerType.isItemType;
}
