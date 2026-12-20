import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "vitest";
import * as kitchenSink from "../src/index.js";
import { harnesses } from "./harnesses.js";

const snapshotsDirectoryPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "__snapshots__",
);

describe("toJson", () => {
  describe("@id", () => {
    it("no @id JSON object member when identifier is a blank node", ({
      expect,
    }) => {
      expect(
        kitchenSink.BlankNodeIdentifierStruct.toJson(
          harnesses.blankNodeIdentifierStruct.instance,
        ),
      ).toEqual({
        "@type":
          kitchenSink.BlankNodeIdentifierStruct.schema.shaclTypes[0].value,
      });

      // Test cases for #697, uncomment when that's implemented.
      // expect(
      //   kitchenSink.BlankNodeOrIriIdentifierStruct.toJson(
      //     harnesses
      //       .blankNodeOrIriIdentifierStructWithExplicitBlankNodeIdentifier
      //       .instance,
      //   ),
      // ).toEqual({
      //   "@type":
      //     kitchenSink.BlankNodeOrIriIdentifierStruct.schema.shaclTypes[0].value,
      // });

      // expect(
      //   kitchenSink.BlankNodeOrIriIdentifierStruct.toJson(
      //     harnesses.blankNodeOrIriIdentifierStructWithoutExplicitIdentifier
      //       .instance,
      //   ),
      // ).toEqual({
      //   "@type":
      //     kitchenSink.BlankNodeOrIriIdentifierStruct.schema.shaclTypes[0].value,
      // });
    });
  });

  describe("@type", () => {
    it("@type string from single sh:class", ({ expect }) => {
      expect(
        kitchenSink.ClassConstraintStruct.toJson(
          harnesses.classConstraintStruct.instance,
        ),
      ).toEqual({
        "@id": harnesses.classConstraintStruct.instance.$identifier().value,
        "@type": kitchenSink.ClassConstraintStruct.schema.shaclTypes[0].value,
      });
    });

    it("@type string from single sh:class when there's also an rdf:type property shape", ({
      expect,
    }) => {
      expect(
        kitchenSink.ClassConstraintAndRdfTypePropertyStruct.toJson(
          harnesses.classConstraintAndRdfTypePropertyStruct.instance,
        ),
      ).toEqual({
        "@id":
          harnesses.classConstraintAndRdfTypePropertyStruct.instance.$identifier()
            .value,
        "@type":
          kitchenSink.ClassConstraintAndRdfTypePropertyStruct.schema
            .shaclTypes[0].value,
        anchorString: "test",
        types: [], // Not populated on construction, so not serialized
      });
    });

    it("@type array from multiple sh:class", ({ expect }) => {
      expect(
        kitchenSink.ClassConstraintsStruct.toJson(
          harnesses.classConstraintsStruct.instance,
        ),
      ).toEqual({
        "@id": harnesses.classConstraintsStruct.instance.$identifier().value,
        "@type": kitchenSink.ClassConstraintsStruct.schema.shaclTypes.map(
          (_) => _.value,
        ),
      });
    });

    it("no @type string when optional rdf:type property unspecified ", ({
      expect,
    }) => {
      expect(
        kitchenSink.RdfTypePropertyOptionalStruct.toJson(
          harnesses.rdfTypePropertyOptionalStructAbsent.instance,
        ),
      ).toEqual({
        "@id":
          harnesses.rdfTypePropertyOptionalStructAbsent.instance.$identifier()
            .value,
        anchorString: "test",
      });
    });

    it("@type string from optional rdf:type property ", ({ expect }) => {
      expect(
        kitchenSink.RdfTypePropertyOptionalStruct.toJson(
          harnesses.rdfTypePropertyOptionalStructPresent.instance,
        ),
      ).toEqual({
        "@id":
          harnesses.rdfTypePropertyOptionalStructPresent.instance.$identifier()
            .value,
        "@type":
          harnesses.rdfTypePropertyOptionalStructPresent.instance.type.unsafeCoerce()
            .value,
        anchorString: "test",
      });
    });

    it("@type string from required rdf:type property ", ({ expect }) => {
      expect(
        kitchenSink.RdfTypePropertyRequiredStruct.toJson(
          harnesses.rdfTypePropertyRequiredStruct.instance,
        ),
      ).toEqual({
        "@id":
          harnesses.rdfTypePropertyRequiredStruct.instance.$identifier().value,
        "@type": harnesses.rdfTypePropertyRequiredStruct.instance.type.value,
        anchorString: "test",
      });
    });

    it("no @type from empty set-cardinality rdf:type property ", ({
      expect,
    }) => {
      expect(
        kitchenSink.RdfTypePropertySetStruct.toJson(
          harnesses.rdfTypePropertySetStruct0.instance,
        ),
      ).toEqual({
        "@id": harnesses.rdfTypePropertySetStruct0.instance.$identifier().value,
        anchorString: "test",
      });
    });

    it("singleton @type array from singleton set rdf:type property ", ({
      expect,
    }) => {
      expect(
        kitchenSink.RdfTypePropertySetStruct.toJson(
          harnesses.rdfTypePropertySetStruct1.instance,
        ),
      ).toEqual({
        "@id": harnesses.rdfTypePropertySetStruct1.instance.$identifier().value,
        "@type": harnesses.rdfTypePropertySetStruct1.instance.type.map(
          (_) => _.value,
        ),
        anchorString: "test",
      });
    });

    it("multi-element @type array from multi-element set rdf:type property ", ({
      expect,
    }) => {
      expect(
        kitchenSink.RdfTypePropertySetStruct.toJson(
          harnesses.rdfTypePropertySetStruct2.instance,
        ),
      ).toEqual({
        "@id": harnesses.rdfTypePropertySetStruct2.instance.$identifier().value,
        "@type": harnesses.rdfTypePropertySetStruct2.instance.type.map(
          (_) => _.value,
        ),
        anchorString: "test",
      });
    });
  });

  it("union properties", async ({ expect }) => {
    await expect(
      kitchenSink.UnionDiscriminantsStruct.toJson(
        harnesses.unionDiscriminantsStruct1.instance,
      ),
    ).toMatchFileSnapshot(
      path.join(
        snapshotsDirectoryPath,
        "toJson",
        "unionDiscriminantsStruct1.snap.json",
      ),
    );

    await expect(
      kitchenSink.UnionDiscriminantsStruct.toJson(
        harnesses.unionDiscriminantsStruct2.instance,
      ),
    ).toMatchFileSnapshot(
      path.join(
        snapshotsDirectoryPath,
        "toJson",
        "unionDiscriminantsStruct2.snap.json",
      ),
    );
  });

  it("toJSON", async ({ expect }) => {
    await expect(
      JSON.stringify(harnesses.termsStruct.instance),
    ).toMatchFileSnapshot(
      path.join(snapshotsDirectoryPath, "toJson", "toJSON.snap.json"),
    );
  });
});
