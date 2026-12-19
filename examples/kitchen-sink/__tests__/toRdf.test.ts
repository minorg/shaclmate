import { fail } from "node:assert";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NamedNode } from "@rdfjs/types";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { RdfFile } from "@rdfx/fs";
import type { Resource } from "@rdfx/resource";
import { rdf } from "@tpluscode/rdf-ns-builders";
import SHACLValidator from "rdf-validate-shacl";
import { describe, expect, it } from "vitest";
import * as kitchenSink from "../src/index.js";
import { harnesses } from "./harnesses.js";
import { quadsToTurtle } from "./quadsToTurtle.js";

describe("toRdf", async () => {
  const shapesGraph = (
    await RdfFile.fromPath(
      path.join(
        path.dirname(fileURLToPath(import.meta.url)),
        "..",
        "src",
        "kitchen-sink.shaclmate.ttl",
      ),
    )
      .unsafeCoerce()
      .parseInto(datasetFactory.dataset())
  ).unsafeCoerce();

  describe("shaclTypes", () => {
    it("single sh:class", ({ expect }) => {
      const resource =
        harnesses.classConstraintStruct.companionObject.toRdfResource(
          harnesses.classConstraintStruct.instance,
        );
      for (const shaclType of kitchenSink.ClassConstraintStruct.schema
        .shaclTypes) {
        expect(resource.isInstanceOf(shaclType)).toStrictEqual(true);
      }
      expect(resource.dataset).toBeRdfDatasetOfSize(
        kitchenSink.ClassConstraintStruct.schema.shaclTypes.length,
      );
    });

    it("multiple sh:class", ({ expect }) => {
      const resource =
        harnesses.classConstraintsStruct.companionObject.toRdfResource(
          harnesses.classConstraintsStruct.instance,
        );
      for (const shaclType of kitchenSink.ClassConstraintsStruct.schema
        .shaclTypes) {
        expect(resource.isInstanceOf(shaclType)).toStrictEqual(true);
      }
      expect(resource.dataset).toBeRdfDatasetOfSize(
        kitchenSink.ClassConstraintsStruct.schema.shaclTypes.length,
      );
    });

    it("sh:class + sh:property [ sh:path rdf:type ]", () => {
      const resource =
        harnesses.classConstraintAndRdfTypePropertyStruct.companionObject.toRdfResource(
          harnesses.classConstraintAndRdfTypePropertyStruct.instance,
        );
      for (const shaclType of kitchenSink
        .ClassConstraintAndRdfTypePropertyStruct.schema.shaclTypes) {
        expect(resource.isInstanceOf(shaclType)).toStrictEqual(true);
      }
      expect(resource.dataset).toBeRdfDatasetOfSize(2); // The rdf:type and required string property
    });
  });

  describe("default values", () => {
    it("should not serialize default value properties when no values are specified", ({
      expect,
    }) => {
      const resource = kitchenSink.DefaultValuesStruct.toRdfResource(
        harnesses.defaultValuesStruct.instance,
      );
      expect(resource.dataset).toBeRdfDatasetOfSize(1); // Only the required property
    });

    it("should not serialize specified values that are the same as the defaults", ({
      expect,
    }) => {
      const resource = kitchenSink.DefaultValuesStruct.toRdfResource(
        harnesses.defaultValuesStructOverriddenSame.instance,
      );
      expect(resource.dataset).toBeRdfDatasetOfSize(2); // Should be 1 (the required property). Dates don't work correctly because they attach the current time at deserialization.
    });

    it("should serialize specified values that are different from the defaults", ({
      expect,
    }) => {
      const resource = kitchenSink.DefaultValuesStruct.toRdfResource(
        harnesses.defaultValuesStructOverriddenDifferent.instance,
      );
      expect(resource.dataset).toBeRdfDatasetOfSize(
        Object.keys(kitchenSink.DefaultValuesStruct.schema.properties).length -
          3, // Exclude $identifier and the date and date-time properties
      );
      expect(
        resource
          .value(
            kitchenSink.DefaultValuesStruct.schema.properties
              .falseBooleanDefaultValue.path,
          )
          .chain((value) => value.toBoolean())
          .unsafeCoerce(),
      ).toStrictEqual(true);
    });
  });

  it("should not serialize empty lists", ({ expect }) => {
    const instance = kitchenSink.ListsStruct.createUnsafe();
    expect(instance.iriList.extract()).toBeUndefined();
    expect(instance.stringList.extract()).toBeUndefined();
    expect(instance.structList.extract()).toBeUndefined();

    const resource = kitchenSink.ListsStruct.toRdfResource(instance);
    expect(resource.dataset).toBeRdfDatasetOfSize(1); // The required property
  });

  describe("sh:path rdf:type", () => {
    function expectRdfTypes(
      resource: Resource,
      ...rdfTypes: readonly NamedNode[]
    ) {
      expect(resource.dataset).toBeRdfDatasetContaining(
        ...rdfTypes.map((rdfType) =>
          dataFactory.quad(resource.identifier, rdf.type, rdfType),
        ),
      );
    }

    describe("optional", () => {
      it("absent", () => {
        expectRdfTypes(
          harnesses.rdfTypePropertyOptionalStructAbsent.companionObject.toRdfResource(
            harnesses.rdfTypePropertyOptionalStructAbsent.instance,
          ),
        );
      });

      it("present", () => {
        expectRdfTypes(
          harnesses.rdfTypePropertyOptionalStructPresent.companionObject.toRdfResource(
            harnesses.rdfTypePropertyOptionalStructPresent.instance,
          ),
          harnesses.rdfTypePropertyOptionalStructPresent.instance.type.unsafeCoerce(),
        );
      });
    });

    it("required", () => {
      expectRdfTypes(
        harnesses.rdfTypePropertyRequiredStruct.companionObject.toRdfResource(
          harnesses.rdfTypePropertyRequiredStruct.instance,
        ),
        harnesses.rdfTypePropertyRequiredStruct.instance.type,
      );
    });

    describe("set", () => {
      it("0", () => {
        expectRdfTypes(
          harnesses.rdfTypePropertySetStruct0.companionObject.toRdfResource(
            harnesses.rdfTypePropertySetStruct0.instance,
          ),
        );
      });

      it("1", () => {
        expectRdfTypes(
          harnesses.rdfTypePropertySetStruct1.companionObject.toRdfResource(
            harnesses.rdfTypePropertySetStruct1.instance,
          ),
          ...harnesses.rdfTypePropertySetStruct1.instance.type,
        );
      });

      it("2", () => {
        expectRdfTypes(
          harnesses.rdfTypePropertySetStruct2.companionObject.toRdfResource(
            harnesses.rdfTypePropertySetStruct2.instance,
          ),
          ...harnesses.rdfTypePropertySetStruct2.instance.type,
        );
      });
    });
  });

  for (const [idString, harness] of Object.entries(harnesses)) {
    const id = idString as keyof typeof harnesses;

    switch (id) {
      case "lazyPropertiesStructEmpty":
      case "lazyPropertiesStructNonEmpty":
      case "ignoredPropertiesStruct":
        continue;
    }

    it(`${id}: $toRdf produces RDF that conforms to the SHACL shape`, async ({
      expect,
    }) => {
      const dataResource = harness.companionObject.toRdfResource(
        harness.instance as any,
      );
      const dataGraph = dataResource.dataset;

      const shapeNode = dataFactory.namedNode(
        `http://example.com/${harness.shapeName}`,
      );
      expect(shapesGraph.match(shapeNode).size).toBeGreaterThan(0);

      const validationReport = await new SHACLValidator(
        shapesGraph,
        {},
      ).validateNode(dataGraph, dataResource.identifier, shapeNode);
      if (validationReport.conforms) {
        return;
      }

      fail(`\
${id}: data graph:
${quadsToTurtle(dataGraph)}

${id}: validation report:
${quadsToTurtle(validationReport.dataset)}
`);
    });
  }
});
