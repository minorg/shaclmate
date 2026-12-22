import type { Literal } from "@rdfjs/types";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { Resource, ResourceSet } from "@rdfx/resource";
import { rdf, rdfs } from "@tpluscode/rdf-ns-builders";
import { beforeAll, describe, it } from "vitest";
import * as kitchenSink from "../src/index.js";
import { harnesses } from "./harnesses.js";
import "@rdfx/testing";
import type { Maybe } from "purify-ts";

describe("fromRdf", () => {
  function createResourceSet(): ResourceSet {
    return new ResourceSet({ dataFactory, dataset: datasetFactory.dataset() });
  }

  for (const [idString, harness] of Object.entries(harnesses)) {
    const id = idString as keyof typeof harnesses;

    switch (id) {
      case "listSetsStruct":
        // fromRdf won't preserve order on listDiscriminatedUnionSet, so the equals fails.
        continue;
      case "classConstraintAndRdfTypePropertyStruct":
        // types is not populated on instantiation but is on fromRdf
        continue;
    }

    it(`${id} round trip`, ({ expect }) => {
      const fromRdfInstance = harness.companionObject
        .fromRdfResource(
          harness.companionObject.toRdfResource(harness.instance as any),
          {
            context: {
              extra: 1,
            },
          },
        )
        .unsafeCoerce() as any;
      const equalsResult = harness.companionObject.equals(
        harness.instance as any,
        fromRdfInstance,
      );
      // if (!equalsResult.isRight()) {
      //   console.log("test");
      // }
      expect(equalsResult.extract()).toStrictEqual(true);
    });
  }

  describe("rdf:List", () => {
    it("reject malformed list", ({ expect }) => {
      const instanceResource = createResourceSet().resource(
        dataFactory.blankNode(),
      );
      instanceResource.add(
        kitchenSink.ListsStruct.schema.properties.stringList.path,
        dataFactory.blankNode(),
      );
      const result = kitchenSink.ListsStruct.fromRdfResource(instanceResource);
      expect(result).toBeLeft();
      // expect(result.extract()).toBeInstanceOf(Resource.ListStructureError);
    });

    it("reject mistyped list", ({ expect }) => {
      const resourceSet = createResourceSet();
      const instanceResource = resourceSet.resource(dataFactory.blankNode());
      const listResource = resourceSet.resource(dataFactory.blankNode());
      instanceResource.add(
        kitchenSink.ListsStruct.schema.properties.stringList.path,
        listResource.identifier,
      );
      listResource.add(rdf.first, dataFactory.blankNode());
      listResource.add(rdf.rest, rdf.nil);
      const result = kitchenSink.ListsStruct.fromRdfResource(instanceResource);
      expect(result).toBeLeft();
    });
  });

  describe("shaclTypes", () => {
    it("reject missing single shaclType", ({ expect }) => {
      expect(
        kitchenSink.ClassConstraintStruct.fromRdfResource(
          createResourceSet().resource(dataFactory.blankNode()),
        ),
      ).toBeLeft();
    });

    it("reject wrong single shaclTypes", ({ expect }) => {
      expect(
        kitchenSink.ClassConstraintStruct.fromRdfResource(
          createResourceSet()
            .resource(dataFactory.blankNode())
            .add(
              rdf.type,
              dataFactory.namedNode("http://example.com/WrongClass"),
            ),
        ),
      ).toBeLeft();
    });

    it("reject missing one of two shaclTypes", ({ expect }) => {
      expect(
        kitchenSink.ClassConstraintsStruct.fromRdfResource(
          createResourceSet()
            .resource(dataFactory.blankNode())
            .add(
              rdf.type,
              kitchenSink.ClassConstraintsStruct.schema.shaclTypes[0],
            ),
        ),
      ).toBeLeft();
    });

    it("ignore extraneous rdf:type", ({ expect }) => {
      const expectedInstance = harnesses.classConstraintStruct.instance;
      const resource =
        kitchenSink.ClassConstraintStruct.toRdfResource(expectedInstance);
      resource.add(
        rdf.type,
        dataFactory.namedNode("http://example.com/WrongClass"),
      );
      expect(
        kitchenSink.ClassConstraintStruct.equals(
          kitchenSink.ClassConstraintStruct.fromRdfResource(
            resource,
          ).unsafeCoerce(),
          expectedInstance,
        ).unsafeCoerce(),
      ).toStrictEqual(true);
    });

    it("accept unknown sub-class type", ({ expect }) => {
      const instance = kitchenSink.ClassConstraintStruct.createUnsafe();
      const dataset = datasetFactory.dataset();
      for (const quad of kitchenSink.ClassConstraintStruct.toRdfResource(
        instance,
      ).dataset) {
        if (!quad.predicate.equals(rdf.type)) {
          dataset.add(quad);
        }
      }
      const instanceResource = new ResourceSet({
        dataset,
        dataFactory,
      }).resource(instance.$identifier());
      // Deserialization shouldn't work since there's no rdf:type statement
      expect(
        kitchenSink.ClassConstraintStruct.fromRdfResource(instanceResource),
      ).toBeLeft();
      // Add rdf:type <subclass> statement
      dataset.add(
        dataFactory.quad(
          instance.$identifier(),
          rdf.type,
          dataFactory.namedNode("http://example.com/newSubType"),
        ),
      );
      // And a corresponding rdfs:subClassOf statement so the instance-of check works
      dataset.add(
        dataFactory.quad(
          dataFactory.namedNode("http://example.com/newSubType"),
          rdfs.subClassOf,
          kitchenSink.ClassConstraintStruct.schema.shaclTypes[0],
        ),
      );

      expect(
        kitchenSink.ClassConstraintStruct.equals(
          instance,
          kitchenSink.ClassConstraintStruct.fromRdfResource(
            instanceResource,
          ).unsafeCoerce(),
        ).unsafeCoerce(),
      ).toStrictEqual(true);
    });

    it("sh:class + sh:property with sh:path rdf:type deserialization", ({
      expect,
    }) => {
      const harnessInstance =
        harnesses.classConstraintAndRdfTypePropertyStruct.instance;
      expect(
        kitchenSink.ClassConstraintAndRdfTypePropertyStruct.schema.shaclTypes,
      ).toHaveLength(1);
      expect(harnessInstance.types).toHaveLength(0);
      const fromRdfInstance =
        kitchenSink.ClassConstraintAndRdfTypePropertyStruct.fromRdfResource(
          kitchenSink.ClassConstraintAndRdfTypePropertyStruct.toRdfResource(
            harnessInstance,
          ),
        ).unsafeCoerce();
      expect(fromRdfInstance.types).toEqualRdfTermSet(
        kitchenSink.ClassConstraintAndRdfTypePropertyStruct.schema.shaclTypes.concat(),
      );
    });

    it("sh:class + sh:node (anonymous) on a property shape", ({ expect }) => {
      expect(
        kitchenSink.ClassPropertiesStruct.schema.properties
          .classWithAnonymousNodeShape.type.shaclTypes,
      ).toHaveLength(1);

      const harnessInstance = harnesses.classPropertiesStruct.instance;
      const resource =
        kitchenSink.ClassPropertiesStruct.toRdfResource(harnessInstance);

      expect(
        kitchenSink.ClassPropertiesStruct.fromRdfResource(resource),
      ).toBeRight();

      // If we remove the rdf:type statement corresponding to the sh:class deserialization should still succeed because of ignoreRdfType
      const originalDatasetSize = resource.dataset.size;
      const nestedResource = resource
        .value(
          kitchenSink.ClassPropertiesStruct.schema.properties
            .classWithAnonymousNodeShape.path,
        )
        .chain((value) => value.toResource())
        .unsafeCoerce();
      expect(
        nestedResource
          .value(rdf.type)
          .chain((value) => value.toIri())
          .unsafeCoerce(),
      ).toEqualRdfTerm(
        kitchenSink.ClassPropertiesStruct.schema.properties
          .classWithAnonymousNodeShape.type.shaclTypes[0],
      );
      nestedResource.delete(
        rdf.type,
        kitchenSink.ClassPropertiesStruct.schema.properties
          .classWithAnonymousNodeShape.type.shaclTypes,
      );
      expect(resource.dataset.size).toStrictEqual(originalDatasetSize - 1);
      expect(
        kitchenSink.ClassPropertiesStruct.fromRdfResource(resource),
      ).toBeRight();
    });

    it("sh:class + sh:node (named) on a property shape", ({ expect }) => {
      expect(
        kitchenSink.ClassPropertiesStruct.schema.properties
          .classWithNamedNodeShape.type.shaclTypes,
      ).toHaveLength(1);

      const harnessInstance = harnesses.classPropertiesStruct.instance;
      const resource =
        kitchenSink.ClassPropertiesStruct.toRdfResource(harnessInstance);

      const originalDatasetSize = resource.dataset.size;
      const nestedResource = resource
        .value(
          kitchenSink.ClassPropertiesStruct.schema.properties
            .classWithNamedNodeShape.path,
        )
        .chain((value) => value.toResource())
        .unsafeCoerce();
      expect(
        nestedResource
          .value(rdf.type)
          .chain((value) => value.toIri())
          .unsafeCoerce(),
      ).toEqualRdfTerm(
        kitchenSink.ClassPropertiesStruct.schema.properties
          .classWithNamedNodeShape.type.shaclTypes[0],
      );
      expect(
        kitchenSink.ClassPropertiesStruct.fromRdfResource(resource),
      ).toBeRight();
      // If we remove the rdf:type statement corresponding to the sh:class deserialization should still succeed because of ignoreRdfType
      nestedResource.delete(
        rdf.type,
        kitchenSink.ClassPropertiesStruct.schema.properties
          .classWithNamedNodeShape.type.shaclTypes,
      );
      expect(resource.dataset.size).toStrictEqual(originalDatasetSize - 1);
      expect(
        kitchenSink.ClassPropertiesStruct.fromRdfResource(resource),
      ).toBeRight();
    });
  });

  describe("sh:property with sh:path rdf:type", () => {
    describe("optional", () => {
      it("absent", ({ expect }) => {
        expect(
          kitchenSink.RdfTypePropertyOptionalStruct.fromRdfResource(
            createResourceSet()
              .resource(dataFactory.blankNode())
              .add(
                kitchenSink.RdfTypePropertyOptionalStruct.schema.properties
                  .anchorString.path,
                dataFactory.literal("test"),
              ),
          )
            .unsafeCoerce()
            .type.extract(),
        ).toBeUndefined();
      });

      it("present", ({ expect }) => {
        const rdfType = dataFactory.namedNode("http://example.com/Class");
        expect(
          kitchenSink.RdfTypePropertyOptionalStruct.fromRdfResource(
            createResourceSet()
              .resource(dataFactory.blankNode())
              .add(rdf.type, rdfType)
              .add(
                kitchenSink.RdfTypePropertyOptionalStruct.schema.properties
                  .anchorString.path,
                dataFactory.literal("test"),
              ),
          )
            .unsafeCoerce()
            .type.extract(),
        ).toEqualRdfTerm(rdfType);
      });
    });

    it("required", ({ expect }) => {
      const rdfType = dataFactory.namedNode("http://example.com/Class");
      expect(
        kitchenSink.RdfTypePropertyRequiredStruct.fromRdfResource(
          createResourceSet()
            .resource(dataFactory.blankNode())
            .add(rdf.type, rdfType),
        ).unsafeCoerce().type,
      ).toEqualRdfTerm(rdfType);
    });

    describe("set", () => {
      it("0", ({ expect }) => {
        expect(
          kitchenSink.RdfTypePropertySetStruct.fromRdfResource(
            createResourceSet()
              .resource(dataFactory.blankNode())
              .add(
                kitchenSink.RdfTypePropertySetStruct.schema.properties
                  .anchorString.path,
                dataFactory.literal("test"),
              ),
          ).unsafeCoerce().type,
        ).toEqualRdfTermSet([]);
      });

      it("1", ({ expect }) => {
        const rdfType = dataFactory.namedNode("http://example.com/Class");
        expect(
          kitchenSink.RdfTypePropertySetStruct.fromRdfResource(
            createResourceSet()
              .resource(dataFactory.blankNode())
              .add(rdf.type, rdfType)
              .add(
                kitchenSink.RdfTypePropertySetStruct.schema.properties
                  .anchorString.path,
                dataFactory.literal("test"),
              ),
          ).unsafeCoerce().type,
        ).toEqualRdfTermSet([rdfType]);
      });

      it("2", ({ expect }) => {
        const rdfTypes = [
          dataFactory.namedNode("http://example.com/Class1"),
          dataFactory.namedNode("http://example.com/Class2"),
        ];
        expect(
          kitchenSink.RdfTypePropertySetStruct.fromRdfResource(
            createResourceSet()
              .resource(dataFactory.blankNode())
              .add(rdf.type, rdfTypes)
              .add(
                kitchenSink.RdfTypePropertySetStruct.schema.properties
                  .anchorString.path,
                dataFactory.literal("test"),
              ),
          ).unsafeCoerce().type,
        ).toEqualRdfTermSet(rdfTypes);
      });
    });
  });

  describe("sh:hasValue", () => {
    it("accept valid values", ({ expect }) => {
      const resource = createResourceSet().resource(dataFactory.blankNode());

      const properties = kitchenSink.HasValuesStruct.schema.properties;
      for (const property of Object.keys(
        properties,
      ) as readonly (keyof typeof kitchenSink.HasValuesStruct.schema.properties)[]) {
        switch (property) {
          case "$identifier":
            break;
          case "hasIriValue":
          case "hasLiteralValue":
          case "type":
            resource.add(
              properties[property].path,
              properties[property].type.hasValue,
            );
            break;
          default:
            property satisfies never;
        }
      }

      const fromRdfInstance =
        kitchenSink.HasValuesStruct.fromRdfResource(resource).unsafeCoerce();
      for (const property of Object.keys(
        properties,
      ) as readonly (keyof typeof kitchenSink.HasValuesStruct.schema.properties)[]) {
        switch (property) {
          case "$identifier":
            break;
          case "hasIriValue":
          case "type":
            expect(fromRdfInstance[property]).toEqualRdfTerm(
              properties[property].type.hasValue,
            );
            break;
          case "hasLiteralValue":
            expect(fromRdfInstance[property]).toStrictEqual(
              properties[property].type.hasValue.value,
            );
            break;
          default:
            property satisfies never;
        }
      }
    });

    it("reject invalid values", ({ expect }) => {
      const resource = createResourceSet().resource(dataFactory.blankNode());

      const properties = kitchenSink.HasValuesStruct.schema.properties;
      for (const property of Object.keys(
        properties,
      ) as readonly (keyof typeof kitchenSink.HasValuesStruct.schema.properties)[]) {
        switch (property) {
          case "$identifier":
            break;
          case "hasIriValue":
            resource.add(
              properties[property].path,
              dataFactory.namedNode("http://example.com/WrongIri"),
            );
            break;
          case "hasLiteralValue":
            resource.add(
              properties[property].path,
              dataFactory.literal("nottest"),
            );
            break;
          case "type":
            resource.add(
              properties[property].path,
              dataFactory.namedNode("http://example.com/WrongClass"),
            );
            break;
          default:
            property satisfies never;
        }
      }

      const actualEither =
        kitchenSink.HasValuesStruct.fromRdfResource(resource);
      expect(actualEither).toBeLeft();
      // expect(instance.hasLiteralValueProperty.isNothing()).toStrictEqual(true);
    });

    it("reject missing values", ({ expect }) => {
      expect(
        kitchenSink.HasValuesStruct.fromRdfResource(
          createResourceSet().resource(dataFactory.blankNode()),
        ),
      ).toBeLeft();
    });
  });

  describe("sh:in", () => {
    describe("identifier", () => {
      it("reject invalid identifier values", ({ expect }) => {
        const instance = kitchenSink.InIdentifierStruct.fromRdfResource(
          createResourceSet().resource(
            dataFactory.namedNode("http://example.com/InvalidIdentifier"),
          ),
        ).extract();
        expect(instance).toBeInstanceOf(Error);
      });

      it("accept right identifier type", ({ expect }) => {
        expect(
          kitchenSink.InIdentifierStruct.fromRdfResource(
            createResourceSet()
              .resource(
                dataFactory.namedNode(
                  "http://example.com/InIdentifierStructInstance1",
                ),
              )
              .add(rdf.type, kitchenSink.InIdentifierStruct.schema.shaclTypes),
          ).isRight(),
        ).toBe(true);
      });

      it("reject wrong identifier type (BlankNode)", ({ expect }) => {
        expect(
          kitchenSink.IriIdentifierStruct.fromRdfResource(
            createResourceSet().resource(dataFactory.blankNode()),
          ),
        ).toBeLeft();
      });

      it("reject wrong identifier type (wrong IRI)", ({ expect }) => {
        expect(
          kitchenSink.InIdentifierStruct.fromRdfResource(
            createResourceSet().resource(
              dataFactory.namedNode("http://example.com/InIdentifierInstance3"),
            ),
          ),
        ).toBeLeft();
      });

      it("accept right identifier type (NamedNode)", ({ expect }) => {
        expect(
          kitchenSink.IriIdentifierStruct.fromRdfResource(
            createResourceSet()
              .resource(dataFactory.namedNode("http://example.com/identifier"))
              .add(rdf.type, kitchenSink.IriIdentifierStruct.schema.shaclTypes),
          ).isRight(),
        ).toBe(true);
      });
    });

    describe("properties", () => {
      it("reject invalid IRI property values", ({ expect }) => {
        const result = kitchenSink.InPropertiesStruct.fromRdfResource(
          createResourceSet()
            .resource(dataFactory.blankNode())
            .add(
              kitchenSink.InPropertiesStruct.schema.properties.inIris.path,
              dataFactory.namedNode(
                "http://example.com/WithInPropertiesIriInvalid",
              ),
            ),
        );
        expect(result).toBeLeft();
        // expect(result.extract()).toBeInstanceOf(Resource.MistypedValueError);
      });

      it("reject invalid literal property values", ({ expect }) => {
        const resource = kitchenSink.InPropertiesStruct.toRdfResource(
          harnesses.inPropertiesStruct.instance,
        );
        kitchenSink.InPropertiesStruct.fromRdfResource(resource).unsafeCoerce();
        resource.delete(
          kitchenSink.InPropertiesStruct.schema.properties.inStrings.path,
        );
        resource.add(
          kitchenSink.InPropertiesStruct.schema.properties.inStrings.path,
          dataFactory.literal("somethingelse"),
        );
        const result = kitchenSink.InPropertiesStruct.fromRdfResource(resource);
        expect(result).toBeLeft();
        expect(result.extract()).toBeInstanceOf(Resource.MistypedValueError);
      });

      it("reject wrong rdf:type", ({ expect }) => {
        const resource = kitchenSink.InPropertiesStruct.toRdfResource(
          harnesses.inPropertiesStruct.instance,
        );
        kitchenSink.InPropertiesStruct.fromRdfResource(resource).unsafeCoerce();
        resource.delete(rdf.type);
        resource.add(
          rdf.type,
          dataFactory.namedNode("http://example.com/WrongRdfType"),
        );
        const result = kitchenSink.InPropertiesStruct.fromRdfResource(resource);
        expect(result).toBeLeft();
        expect(result.extract()).toBeInstanceOf(Resource.MistypedValueError);
      });
    });
  });

  describe("languageIn", () => {
    let invalidLanguageInResource: Resource;
    let validLanguageInResource: Resource;
    const validLanguageInLanguage = ["en", "fr"];

    beforeAll(() => {
      const languageInDataset = datasetFactory.dataset();
      const languageInResourceSet = new ResourceSet({
        dataFactory,
        dataset: languageInDataset,
      });
      invalidLanguageInResource = languageInResourceSet.resource(
        dataFactory.blankNode(),
      );
      validLanguageInResource = languageInResourceSet.resource(
        dataFactory.blankNode(),
      );
      for (const language of ["", "ar", "en", "fr"]) {
        const literal =
          language.length > 0
            ? dataFactory.literal(`${language}value`, language)
            : dataFactory.literal("value");

        for (const property of Object.values(
          kitchenSink.LanguageInStruct.schema.properties,
        )) {
          if (property.kind !== "Shacl") {
            continue;
          }

          languageInDataset.add(
            dataFactory.quad(
              invalidLanguageInResource.identifier,
              property.path,
              literal,
            ),
          );

          switch (property.path.value) {
            case "http://example.com/languageIn":
              if (!validLanguageInLanguage.includes(language)) {
                continue;
              }
              break;
          }

          languageInDataset.add(
            dataFactory.quad(
              validLanguageInResource.identifier,
              property.path,
              literal,
            ),
          );
        }
      }
    });

    it("valid", ({ expect }) => {
      const instance = kitchenSink.LanguageInStruct.fromRdfResource(
        validLanguageInResource,
      ).unsafeCoerce();
      expect(instance.languageIn).toHaveLength(validLanguageInLanguage.length);
      for (const language of validLanguageInLanguage) {
        expect(
          instance.languageIn.some((literal) => literal.language === language),
        );
      }
    });

    it("invalid", ({ expect }) => {
      expect(
        kitchenSink.LanguageInStruct.fromRdfResource(invalidLanguageInResource),
      ).toBeLeft();
    });
  });

  describe("preferredLanguages", () => {
    const availableLanguages = ["", "ar", "en", "fr"];
    let resource: Resource;

    beforeAll(() => {
      if (availableLanguages.length === 0) {
        resource = kitchenSink.LangStringStruct.toRdfResource(
          kitchenSink.LangStringStruct.createUnsafe(),
        );
        return;
      }

      resource = createResourceSet().resource(dataFactory.blankNode());
      resource.add(rdf.type, kitchenSink.LangStringStruct.schema.shaclTypes);
      for (const [propertyNameString, propertySchema] of Object.entries(
        kitchenSink.LangStringStruct.schema.properties,
      )) {
        const propertyName =
          propertyNameString as keyof typeof kitchenSink.LangStringStruct.schema.properties;
        switch (propertyName) {
          case "$identifier":
            break;
          case "langString":
          case "langStringOrString":
          case "stringOrLangString":
            if (propertySchema.kind !== "Shacl") {
              throw new RangeError(propertySchema.kind);
            }
            for (const availableLanguage of availableLanguages) {
              if (availableLanguage.length === 0) {
                if (propertyName !== "langString") {
                  resource.add(
                    propertySchema.path,
                    dataFactory.literal("value"),
                  );
                }
              } else {
                resource.add(
                  propertySchema.path,
                  dataFactory.literal(
                    `${availableLanguage}value`,
                    availableLanguage,
                  ),
                );
              }
            }
            break;
          default:
            propertyName satisfies never;
            break;
        }
      }
    });

    function literalLanguage(literalMaybe: Maybe<Literal | string>): string {
      const literal = literalMaybe.extract();
      if (!literal) {
        return "undefined";
      }
      if (typeof literal === "string") {
        return "string";
      }
      if (!literal.datatype.equals(rdf.langString)) {
        return "string";
      }
      return literal.language;
    }

    it("[]/undefined", ({ expect }) => {
      // [] should act the same as undefined -- no filtering
      const instance = kitchenSink.LangStringStruct.fromRdfResource(resource, {
        preferredLanguages: [],
      }).unsafeCoerce();

      expect(availableLanguages).toContain(
        literalLanguage(instance.langString),
      );
      expect(availableLanguages).toContain(
        literalLanguage(instance.langStringOrString),
      );
      expect(literalLanguage(instance.stringOrLangString)).toStrictEqual(
        "string",
      );
    });

    it("['en']", ({ expect }) => {
      const instance = kitchenSink.LangStringStruct.fromRdfResource(resource, {
        preferredLanguages: ["en"],
      }).unsafeCoerce();
      expect(literalLanguage(instance.langString)).toStrictEqual("en");
      expect(literalLanguage(instance.langStringOrString)).toStrictEqual("en");
      expect(literalLanguage(instance.stringOrLangString)).toStrictEqual("en");
    });

    it("preferredLanguages: ['', 'en']", ({ expect }) => {
      const instance = kitchenSink.LangStringStruct.fromRdfResource(resource, {
        preferredLanguages: ["", "en"],
      }).unsafeCoerce();
      expect(literalLanguage(instance.langString)).toStrictEqual("en");
      expect(literalLanguage(instance.langStringOrString)).toStrictEqual("en");
      expect(literalLanguage(instance.stringOrLangString)).toStrictEqual(
        "string",
      );
    });

    it("preferredLanguages: ['en', '']", ({ expect }) => {
      const instance = kitchenSink.LangStringStruct.fromRdfResource(resource, {
        preferredLanguages: ["en", ""],
      }).unsafeCoerce();
      expect(literalLanguage(instance.langString)).toStrictEqual("en");
      expect(literalLanguage(instance.langStringOrString)).toStrictEqual("en");
      expect(literalLanguage(instance.stringOrLangString)).toStrictEqual(
        "string",
      );
    });

    it("preferredLanguages: ['fr', 'en']", ({ expect }) => {
      const instance = kitchenSink.LangStringStruct.fromRdfResource(resource, {
        preferredLanguages: ["fr", "en"],
      }).unsafeCoerce();
      expect(literalLanguage(instance.langString)).toStrictEqual("fr");
      expect(literalLanguage(instance.langStringOrString)).toStrictEqual("fr");
      expect(literalLanguage(instance.stringOrLangString)).toStrictEqual("fr");
    });
  });
});
