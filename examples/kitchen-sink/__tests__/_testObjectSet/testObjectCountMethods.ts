import { describe, it } from "vitest";
import { data } from "./data.js";
import type { ObjectSetFactory } from "./ObjectSetFactory.js";
import { objectDataset } from "./objectDataset.js";

export function testObjectCountMethods(createObjectSet: ObjectSetFactory) {
  describe("object count methods", () => {
    it("class", async ({ expect }) => {
      const objectSet = createObjectSet(objectDataset(data.termObjects));
      expect((await objectSet.termsStructCount()).unsafeCoerce()).toStrictEqual(
        data.termObjects.length,
      );
    });

    it("union", async ({ expect }) => {
      const objectSet = createObjectSet(objectDataset(data.unionObjects));
      expect(
        (await objectSet.structDiscriminatedUnionCount()).unsafeCoerce(),
      ).toStrictEqual(data.unionObjects.length);
    });
  });
}
