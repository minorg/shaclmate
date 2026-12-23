import dataFactory from "@rdfx/data-factory";
import { describe, it } from "vitest";
import * as kitchenSink from "../../src/index.js";
import { data } from "./data.js";
import type { ObjectSetsFactory } from "./ObjectSetsFactory.js";
import { objectDataset } from "./objectDataset.js";

export function testObjectSetGetMany(createObjectSets: ObjectSetsFactory) {
  describe("getMany", () => {
    const objectSets = createObjectSets(objectDataset(data.termObjects));

    it("empty", async ({ expect }) => {
      const actual = (await objectSets.termsStructs.getMany([])).unsafeCoerce();
      expect(actual).toHaveLength(0);
    });

    it("all", async ({ expect }) => {
      const expected = data.termObjects;
      const actual = (
        await objectSets.termsStructs.getMany(
          expected.map((_) => _.$identifier()),
        )
      ).unsafeCoerce();
      expect(actual).toHaveLength(expected.length);
      for (let i = 0; i < expected.length; i++) {
        expect(
          kitchenSink.TermsStruct.equals(actual[i], expected[i]).isRight(),
        ).toStrictEqual(true);
      }
    });

    it("subset", async ({ expect }) => {
      const expected = data.termObjects.slice(2);
      const actual = (
        await objectSets.termsStructs.getMany(
          expected.map((_) => _.$identifier()),
        )
      ).unsafeCoerce();
      expect(actual).toHaveLength(expected.length);
      for (let i = 0; i < expected.length; i++) {
        expect(
          kitchenSink.TermsStruct.equals(actual[i], expected[i]).isRight(),
        ).toStrictEqual(true);
      }
    });

    it("missing", async ({ expect }) => {
      expect(
        await objectSets.termsStructs.getMany([
          dataFactory.namedNode("http://example.com/nonextant"),
          data.termObjects[0].$identifier(),
        ]),
      ).toBeLeft();
    });
  });
}
