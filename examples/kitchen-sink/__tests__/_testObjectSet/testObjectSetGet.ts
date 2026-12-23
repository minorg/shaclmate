import dataFactory from "@rdfx/data-factory";
import { describe, it } from "vitest";
import * as kitchenSink from "../../src/index.js";
import { data } from "./data.js";
import type { ObjectSetsFactory } from "./ObjectSetsFactory.js";
import { objectDataset } from "./objectDataset.js";

export function testObjectSetGet(createObjectSets: ObjectSetsFactory) {
  describe("get", () => {
    it("missing", async ({ expect }) => {
      const objectSets = createObjectSets(objectDataset(data.termObjects));
      expect(
        await objectSets.termsStructs.get(
          dataFactory.namedNode("http://example.com/nonextant"),
        ),
      ).toBeLeft();
    });

    it("union", async ({ expect }) => {
      const objectSets = createObjectSets(objectDataset(data.unionObjects));
      for (const expectedUnion of data.unionObjects) {
        expect(
          kitchenSink.StructDiscriminatedUnion.equals(
            (
              await objectSets.structDiscriminatedUnions.get(
                expectedUnion.$identifier(),
              )
            ).unsafeCoerce(),
            expectedUnion as any,
          ).unsafeCoerce(),
        ).toBe(true);
      }
    });
  });
}
