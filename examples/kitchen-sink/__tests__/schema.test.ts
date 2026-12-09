import type { Literal } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import { describe, it } from "vitest";
import * as kitchenSink from "../src/index.js";

function langStringOrStringToLiteral(
  langStringOrString: Literal | string,
): Literal {
  return typeof langStringOrString === "string"
    ? dataFactory.literal(langStringOrString)
    : langStringOrString;
}

describe("schema", () => {
  it("labels", ({ expect }) => {
    const labels = kitchenSink.LabelStruct.schema.labels;

    expect(
      labels.alternative.map(langStringOrStringToLiteral),
    ).toEqualRdfTermSet([
      dataFactory.literal("Node shape alt label (no language)"),
      dataFactory.literal("Node shape alt label (en)", "en"),
      dataFactory.literal("Node shape alt label (fr)", "fr"),
    ]);

    expect(labels.hidden.map(langStringOrStringToLiteral)).toEqualRdfTermSet([
      dataFactory.literal("Node shape hidden label (no language)"),
      dataFactory.literal("Node shape hidden label (en)", "en"),
      dataFactory.literal("Node shape hidden label (fr)", "fr"),
    ]);

    expect(labels.preferred.map(langStringOrStringToLiteral)).toEqualRdfTermSet(
      [
        dataFactory.literal("Node shape pref label (no language)"),
        dataFactory.literal("Node shape pref label (en)", "en"),
        dataFactory.literal("Node shape pref label (fr)", "fr"),
      ],
    );

    expect(
      labels.unqualified.map(langStringOrStringToLiteral),
    ).toEqualRdfTermSet([
      dataFactory.literal("Node shape label (en)", "en"),
      dataFactory.literal("Node shape label (fr)", "fr"),
      dataFactory.literal("Node shape label (no language)"),
    ]);
  });

  describe("properties", () => {
    // it("union properties should have a common parent property", ({
    //   expect,
    // }) => {
    //   expect(
    //     kitchenSink.StructDiscriminatedUnion.schema.properties
    //       .structDiscriminatedUnionMemberCommon.path.value,
    //   ).toStrictEqual(
    //     "http://example.com/structDiscriminatedUnionMemberCommon",
    //   );
    // });

    // it("object union common properties", ({ expect }) => {
    //   expect(
    //     kitchenSink.StructDiscriminatedUnion.schema.properties,
    //   ).toHaveProperty("structDiscriminatedUnionMemberCommon");
    // });

    describe("$rdfType", () => {
      describe("fromRdfType", () => {
        it("explicit fromRdfType", ({ expect }) => {
          expect(
            kitchenSink.ExplicitFromToRdfTypesStruct.schema.properties.$rdfType
              .fromRdfType.value,
          ).toStrictEqual("http://example.com/FromRdfType");
        });

        it("explicit rdfType", ({ expect }) => {
          expect(
            kitchenSink.ExplicitRdfTypeStruct.schema.properties.$rdfType
              .fromRdfType.value,
          ).toStrictEqual("http://example.com/RdfType");
        });

        it("implicit class target", ({ expect }) => {
          expect(
            kitchenSink.NumericsStruct.schema.properties.$rdfType.fromRdfType
              .value,
          ).toStrictEqual("http://example.com/NumericsStruct");
        });

        it("targetClass", ({ expect }) => {
          expect(
            kitchenSink.TargetClassStruct.schema.properties.$rdfType.fromRdfType
              .value,
          ).toStrictEqual("http://example.com/RdfType");
        });
      });

      describe("toRdfTypes", () => {
        it("explicit toRdfType", ({ expect }) => {
          expect(
            kitchenSink.ExplicitFromToRdfTypesStruct.schema.properties.$rdfType.toRdfTypes
              .map((_) => _.value)
              .sort(),
          ).toEqual([
            "http://example.com/FromRdfType",
            "http://example.com/ToRdfType",
          ]);
        });

        it("explicit rdfType", ({ expect }) => {
          expect(
            kitchenSink.ExplicitRdfTypeStruct.schema.properties.$rdfType.toRdfTypes.map(
              (_) => _.value,
            ),
          ).toEqual(["http://example.com/RdfType"]);
        });

        it("implicit class target", ({ expect }) => {
          expect(
            kitchenSink.NumericsStruct.schema.properties.$rdfType.toRdfTypes.map(
              (_) => _.value,
            ),
          ).toEqual(["http://example.com/NumericsStruct"]);
        });

        it("targetClass", ({ expect }) => {
          expect(
            kitchenSink.TargetClassStruct.schema.properties.$rdfType.toRdfTypes.map(
              (_) => _.value,
            ),
          ).toStrictEqual(["http://example.com/RdfType"]);
        });
      });
    });

    describe("SHACL property", () => {
      it("label", ({ expect }) => {
        const labels =
          kitchenSink.LabelStruct.schema.properties.labelStructString.labels;

        expect(
          labels.alternative.map(langStringOrStringToLiteral),
        ).toEqualRdfTermSet([
          dataFactory.literal("Property alt label (no language)"),
          dataFactory.literal("Property alt label (en)", "en"),
          dataFactory.literal("Property alt label (fr)", "fr"),
        ]);

        expect(
          labels.hidden.map(langStringOrStringToLiteral),
        ).toEqualRdfTermSet([
          dataFactory.literal("Property hidden label (no language)"),
          dataFactory.literal("Property hidden label (en)", "en"),
          dataFactory.literal("Property hidden label (fr)", "fr"),
        ]);

        expect(labels.name.map(langStringOrStringToLiteral)).toEqualRdfTermSet([
          dataFactory.literal("Property name (no language)"),
          dataFactory.literal("Property name (en)", "en"),
          dataFactory.literal("Property name (fr)", "fr"),
        ]);

        expect(
          labels.preferred.map(langStringOrStringToLiteral),
        ).toEqualRdfTermSet([
          dataFactory.literal("Property pref label (no language)"),
          dataFactory.literal("Property pref label (en)", "en"),
          dataFactory.literal("Property pref label (fr)", "fr"),
        ]);

        expect(
          labels.unqualified.map(langStringOrStringToLiteral),
        ).toEqualRdfTermSet([
          dataFactory.literal("Property label (en)", "en"),
          dataFactory.literal("Property label (fr)", "fr"),
          dataFactory.literal("Property label (no language)"),
        ]);
      });
    });
  });
});
