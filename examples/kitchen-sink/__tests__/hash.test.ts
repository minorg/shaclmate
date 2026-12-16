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
      "04b9547ad25090f79ae59c897e25b9f140962dbd12e0c6da31d99217fc2ffe53",
    );
  });
});
