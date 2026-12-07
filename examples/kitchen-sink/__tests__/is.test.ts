import { invariant } from "ts-invariant";
import { describe, it } from "vitest";
import { harnesses } from "./harnesses.js";

describe("is", () => {
  for (const [id, harness] of Object.entries(harnesses)) {
    it(`${id} round trip`, ({ expect }) => {
      // Adding the type guard function to Harness causes issues elsewhere, just do this.
      invariant(
        "is" in harness.companionObject &&
          typeof harness.companionObject["is"] === "function",
      );
      expect(harness.companionObject.is(harness.instance)).toStrictEqual(true);
    });
  }
});
