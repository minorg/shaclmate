import { sha256 } from "js-sha256";
import { describe, it } from "vitest";
import { harnesses } from "./harnesses.js";

describe("hash", () => {
  it("known hash", ({ expect }) => {
    const hasher = sha256.create();
    harnesses.termsStruct.companionObject.hash(
      hasher,
      harnesses.termsStruct.instance,
    );
    expect(hasher.hex()).toStrictEqual(
      "8d51f1f8306655976bce2efb9e12b2097919336affc08eb62aff396070759217",
    );
  });
});
