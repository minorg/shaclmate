import { describe, it } from "vitest";
import { data } from "./data.js";
import type { ObjectSetsFactory } from "./ObjectSetsFactory.js";
import { objectDataset } from "./objectDataset.js";

export function testObjectSetCount(createObjectSets: ObjectSetsFactory) {
  describe("count", () => {
    it("class", async ({ expect }) => {
      const objectSets = createObjectSets(objectDataset(data.termObjects));
      expect(
        (await objectSets.termsStructs.count()).unsafeCoerce(),
      ).toStrictEqual(data.termObjects.length);
    });

    it("union", async ({ expect }) => {
      const objectSets = createObjectSets(objectDataset(data.unionObjects));
      expect(
        (await objectSets.structDiscriminatedUnions.count()).unsafeCoerce(),
      ).toStrictEqual(data.unionObjects.length);
    });
  });
}
