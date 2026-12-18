import { fail } from "node:assert";
import type { NamedNode, Quad } from "@rdfjs/types";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { ResourceSet } from "@rdfx/resource";
import * as oxigraph from "oxigraph";
import { beforeAll, describe, it } from "vitest";
import * as kitchenSink from "../src/index.js";
import { harnesses } from "./harnesses.js";
import { quadsToTurtle } from "./quadsToTurtle.js";

describe("sparql", () => {
  const languageInDataset = new oxigraph.Store();
  const validLanguageInLanguage = ["en", "fr"];

  beforeAll(() => {
    const languageInSubject = oxigraph.blankNode();
    for (const language of ["", "ar", "en", "fr"]) {
      for (const property of Object.values(
        kitchenSink.LanguageInStruct.schema.properties,
      )) {
        if (property.kind !== "Shacl") {
          continue;
        }
        languageInDataset.add(
          oxigraph.quad(
            languageInSubject,
            oxigraph.namedNode(property.path.value),
            language.length > 0
              ? oxigraph.literal(`${language}value`, language)
              : oxigraph.literal("value"),
          ),
        );
      }
    }
  });

  function queryLanguageInDataset(constructQuery: string): oxigraph.Store {
    // console.log(constructQuery);
    const constructResultQuads = languageInDataset.query(
      constructQuery,
    ) as oxigraph.Quad[];
    // console.log(constructResultQuads.length);
    constructResultQuads.sort((left, right) =>
      left.predicate.value.localeCompare(right.predicate.value),
    );
    const constructResultDataset = new oxigraph.Store();
    for (const quad of constructResultQuads) {
      constructResultDataset.add(quad);
      // console.log(quad.toString());
    }
    // console.log();
    // console.log(
    //   constructResultDataset.dump({
    //     format: "application/trig",
    //   }),
    // );
    return constructResultDataset;
  }

  for (const [idString, harness] of Object.entries(harnesses)) {
    const id = idString as keyof typeof harnesses;
    if (harness.instance.$type === "BlankNodeIdentifierStruct") {
      continue;
    }
    if (harness.instance.$identifier().termType !== "NamedNode") {
      continue;
    }

    switch (id) {
      case "classConstraintAndRdfTypePropertyStruct":
        // types is not populated on instantiation but is on fromRdf
        continue;
      case "listSetsStruct":
        // fromRdf won't preserve order on listDiscriminatedUnionSet, so the equals fails.
        continue;
    }

    it(`${id} round trip`, async ({ expect }) => {
      const toRdfDataset = harness.companionObject.toRdfResource(
        harness.instance as any,
      ).dataset;
      const toRdfQuads: Quad[] = [];

      const oxigraphStore = new oxigraph.Store();
      for (const quad of toRdfDataset) {
        oxigraphStore.add(quad as oxigraph.Quad);
        toRdfQuads.push(quad);
      }

      const constructQueryString =
        harness.companionObject.sparqlConstructQueryString({
          subject: dataFactory.variable("subject"),
        });

      // Add to a Dataset to deduplicate the quads
      const constructResultDataset = datasetFactory.dataset(
        oxigraphStore.query(constructQueryString) as Quad[],
      );
      const constructInstanceEither = harness.companionObject.fromRdfResource(
        new ResourceSet({
          dataFactory,
          dataset: constructResultDataset,
        }).resource((harness.instance as any).$identifier() as NamedNode),
        {
          context: {
            extra: 1,
          },
        },
      );
      if (constructInstanceEither.isRight()) {
        const constructInstance = constructInstanceEither.unsafeCoerce();
        const equalsResult = harness.companionObject
          .equals(harness.instance as any, constructInstance as any)
          .extract();
        expect(equalsResult).toStrictEqual(true);
        return;
      }
      const toRdfString = quadsToTurtle(toRdfQuads);
      const constructResultString = quadsToTurtle([...constructResultDataset]);
      console.log(
        "not equal:\nexpected:\n",
        toRdfString,
        "\nactual:\n",
        constructResultString,
      );
      console.log("query:\n", constructQueryString);
      fail();
    });
  }

  it("preferredLanguages: unspecified", ({ expect }) => {
    const actualDataset = queryLanguageInDataset(
      kitchenSink.LanguageInStruct.sparqlConstructQueryString({
        subject: dataFactory.variable("object"),
      }),
    );
    expect(actualDataset.size).toStrictEqual(validLanguageInLanguage.length);
  });

  it("preferredLanguages: []", ({ expect }) => {
    const actualDataset = queryLanguageInDataset(
      kitchenSink.LanguageInStruct.sparqlConstructQueryString({
        preferredLanguages: [],
        subject: dataFactory.variable("object"),
      }),
    );
    expect(actualDataset.size).toStrictEqual(validLanguageInLanguage.length);
  });

  it("preferredLanguages: ['en']", ({ expect }) => {
    const actualDataset = queryLanguageInDataset(
      kitchenSink.LanguageInStruct.sparqlConstructQueryString({
        preferredLanguages: ["en"],
        subject: dataFactory.variable("object"),
      }),
    );
    expect(actualDataset.size).toStrictEqual(1);
    for (const quad of actualDataset.match()) {
      expect((quad.object as oxigraph.Literal).value).toStrictEqual("envalue");
    }
  });
});
