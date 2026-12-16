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

    describe("property path property", () => {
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

  it("shaclTypes", ({ expect }) => {
    expect(
      kitchenSink.ClassConstraintStruct.schema.shaclTypes,
    ).toEqualRdfTermSet([dataFactory.namedNode("http://example.com/Class1")]);
    expect(
      kitchenSink.ClassConstraintsStruct.schema.shaclTypes,
    ).toEqualRdfTermSet([
      dataFactory.namedNode("http://example.com/Class1"),
      dataFactory.namedNode("http://example.com/Class2"),
    ]);
  });
});
