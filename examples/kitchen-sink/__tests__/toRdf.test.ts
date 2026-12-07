import { fail } from "node:assert";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { RdfFile } from "@rdfx/fs";
import SHACLValidator from "rdf-validate-shacl";
import { describe, it } from "vitest";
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

  it("should produce serializable RDF", ({ expect }) => {
    const resource = kitchenSink.NonClassStruct.toRdfResource(
      harnesses.nonClassStruct.instance,
    );
    const ttl = quadsToTurtle(resource.dataset);
    expect(ttl).not.toHaveLength(0);
  });

  it("explicit shaclmate:rdfType overriding the implicit class target rdf:type", ({
    expect,
  }) => {
    const resource = kitchenSink.ExplicitRdfTypeStruct.toRdfResource(
      harnesses.explicitRdfTypeStruct.instance,
    );
    expect(resource.dataset.size).toStrictEqual(2); // One rdf:type and the property
    expect(
      resource.isInstanceOf(
        dataFactory.namedNode("http://example.com/RdfType"),
      ),
    ).toBe(true);
    expect(
      resource
        .value(
          kitchenSink.ExplicitRdfTypeStruct.schema.properties
            .explicitRdfTypeString.path,
        )
        .chain((value) => value.toString())
        .unsafeCoerce(),
    ).toStrictEqual("test");
  });

  it("explicit shaclmate:fromRdfType overriding the implicit class target rdf:type", ({
    expect,
  }) => {
    const resource = kitchenSink.ExplicitFromRdfTypeStruct.toRdfResource(
      harnesses.explicitFromRdfTypeStruct.instance,
    );
    expect(resource.dataset.size).toStrictEqual(2); // One rdf:type and the property
    expect(
      resource.isInstanceOf(
        dataFactory.namedNode("http://example.com/FromRdfType"),
      ),
    ).toBe(true);
    expect(
      resource
        .value(
          kitchenSink.ExplicitFromRdfTypeStruct.schema.properties
            .explicitFromRdfTypeString.path,
        )
        .chain((value) => value.toString())
        .unsafeCoerce(),
    ).toStrictEqual("test");
  });

  it("explicit shaclmate:fromRdfType and shaclmate:toRdfType overriding the implicit class target rdf:type", ({
    expect,
  }) => {
    const resource = kitchenSink.ExplicitFromToRdfTypesStruct.toRdfResource(
      harnesses.explicitFromToRdfTypesStruct.instance,
    );
    expect(resource.dataset.size).toStrictEqual(3); // Two RDF types and the property
    expect(
      resource.isInstanceOf(
        dataFactory.namedNode("http://example.com/FromRdfType"),
      ),
    ).toBe(true);
    expect(
      resource.isInstanceOf(
        dataFactory.namedNode("http://example.com/ToRdfType"),
      ),
    ).toBe(true);
    expect(
      resource
        .value(
          kitchenSink.ExplicitFromToRdfTypesStruct.schema.properties
            .explicitFromToRdfTypesString.path,
        )
        .chain((value) => value.toString())
        .unsafeCoerce(),
    ).toStrictEqual("test");
  });

  it("explicit shaclmate:toRdfType adding an rdf:type statement to a node shape that's not an implicit class target", ({
    expect,
  }) => {
    const resource = kitchenSink.ExplicitToRdfTypeStruct.toRdfResource(
      harnesses.explicitToRdfTypeStruct.instance,
    );
    expect(resource.dataset.size).toStrictEqual(2); // One rdf:type and the property
    expect(
      resource.isInstanceOf(
        dataFactory.namedNode("http://example.com/ToRdfType"),
      ),
    ).toBe(true);
    expect(
      resource
        .value(
          kitchenSink.ExplicitToRdfTypeStruct.schema.properties
            .explicitToRdfTypeString.path,
        )
        .chain((value) => value.toString())
        .unsafeCoerce(),
    ).toStrictEqual("test");
  });

  it("should not serialize default values", ({ expect }) => {
    const resource = kitchenSink.DefaultValuesStruct.toRdfResource(
      harnesses.defaultValuesStruct.instance,
    );
    expect(resource.dataset.size).toStrictEqual(1); // Only the rdf:type
  });

  it("should serialize non-default values", ({ expect }) => {
    const resource = kitchenSink.DefaultValuesStruct.toRdfResource(
      harnesses.defaultValuesStructOverriddenDifferent.instance,
    );
    expect(resource.dataset.size).toStrictEqual(5); // Properties + the rdf:type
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

  it("should not serialize empty lists", ({ expect }) => {
    const instance = kitchenSink.ListsStruct.createUnsafe();
    expect(instance.iriList.extract()).toBeUndefined();
    expect(instance.stringList.extract()).toBeUndefined();
    expect(instance.structList.extract()).toBeUndefined();

    const resource = kitchenSink.ListsStruct.toRdfResource(instance);
    expect(resource.dataset.size).toStrictEqual(1); // The rdf:type statement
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
