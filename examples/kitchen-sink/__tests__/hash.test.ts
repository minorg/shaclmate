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
      "7054acedd197f1c75e43936c663f68ce355da6be8dfcf2bea78c5ead036573fb",
    );
  });
});
