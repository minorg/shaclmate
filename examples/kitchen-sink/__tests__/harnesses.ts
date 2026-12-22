import dataFactory from "@rdfx/data-factory";
import { LiteralFactory } from "@rdfx/literal";
import { xsd } from "@tpluscode/rdf-ns-builders";
import { Decimal } from "decimal.js";
import { Maybe } from "purify-ts";
import * as kitchenSink from "../src/index.js";
import { Harness } from "./Harness.js";

const $identifier = dataFactory.namedNode("http://example.com/instance");
const literalFactory = new LiteralFactory({ dataFactory });

export const harnesses = {
  anonymousTypesStruct: new Harness(
    kitchenSink.AnonymousTypesStruct.createUnsafe({
      $identifier,
      anonymousStruct: {
        $identifier: "http://example.com/anonymousStructInstance",
        anonymousStructString: "test",
      },
    }),
    kitchenSink.AnonymousTypesStruct,
  ),
  blankNodeOrIriIdentifierStructWithExplicitBlankNodeIdentifier: new Harness(
    kitchenSink.BlankNodeOrIriIdentifierStruct.createUnsafe({
      $identifier: dataFactory.blankNode(),
    }),
    kitchenSink.BlankNodeOrIriIdentifierStruct,
  ),
  blankNodeOrIriIdentifierStructWithExplicitIriIdentifier: new Harness(
    kitchenSink.BlankNodeOrIriIdentifierStruct.createUnsafe({
      $identifier,
    }),
    kitchenSink.BlankNodeOrIriIdentifierStruct,
  ),
  blankNodeIdentifierStruct: new Harness(
    kitchenSink.BlankNodeIdentifierStruct.createUnsafe(),
    kitchenSink.BlankNodeIdentifierStruct,
  ),
  blankNodeOrIriIdentifierStructWithoutExplicitIdentifier: new Harness(
    kitchenSink.BlankNodeOrIriIdentifierStruct.createUnsafe(),
    kitchenSink.BlankNodeOrIriIdentifierStruct,
  ),
  classAndNodeConstraintsStruct: new Harness(
    kitchenSink.ClassAndNodeConstraintsStruct.createUnsafe({
      partialString: "test",
    }),
    kitchenSink.ClassAndNodeConstraintsStruct,
  ),
  classConstraintStruct: new Harness(
    kitchenSink.ClassConstraintStruct.createUnsafe({
      $identifier,
    }),
    kitchenSink.ClassConstraintStruct,
  ),
  classConstraintAndRdfTypePropertyStruct: new Harness(
    kitchenSink.ClassConstraintAndRdfTypePropertyStruct.createUnsafe({
      $identifier,
      anchorString: "test",
    }),
    kitchenSink.ClassConstraintAndRdfTypePropertyStruct,
  ),
  classConstraintsStruct: new Harness(
    kitchenSink.ClassConstraintsStruct.createUnsafe({
      $identifier,
    }),
    kitchenSink.ClassConstraintsStruct,
  ),
  classPropertiesStruct: new Harness(
    kitchenSink.ClassPropertiesStruct.createUnsafe({
      $identifier,
      classWithAnonymousNodeShape: {
        $identifier: () =>
          dataFactory.namedNode(
            "http://example.com/classWithAnonymousNodeShape",
          ),
        anonymousStructString: "test",
      },
      classWithIdentifierNodeKind: {
        $identifier: dataFactory.namedNode(
          "http://example.com/classWithIdentifierNodeKind",
        ),
      },
      classWithIriNodeKind: {
        $identifier: dataFactory.namedNode(
          "http://example.com/classWithIriNodeKind",
        ),
      },
      classWithNamedNodeShape: kitchenSink.PartialStruct.createUnsafe({
        partialString: "test",
      }),
      multiClassWithIdentifierNodeKind: {
        $identifier: dataFactory.namedNode(
          "http://example.com/multiClassWithIdentifierNodeKind",
        ),
      },
    }),
    kitchenSink.ClassPropertiesStruct,
  ),
  convertibleTypesStruct: new Harness(
    kitchenSink.ConvertibleTypesStruct.createUnsafe({
      convertibleIriNonEmptySet: [dataFactory.namedNode("http://example.com")],
      convertibleIriOption: "http://example.com",
      convertibleIri: "http://example.com",
      convertibleIriSet: ["http://example.com"],
      convertibleLiteralNonEmptySet: [dataFactory.literal("test")],
      convertibleLiteral: 1,
      convertibleLiteralOption: true,
      convertibleLiteralSet: ["test"],
      convertibleTermOption: literalFactory.number(1),
      convertibleTerm: literalFactory.date(new Date(1523268000000)),
      convertibleTermNonEmptySet: [dataFactory.blankNode()],
      convertibleTermSet: [literalFactory.boolean(true)],
    }),
    kitchenSink.ConvertibleTypesStruct,
  ),
  datatypeDiscriminatedUnionsStruct1: new Harness(
    kitchenSink.DatatypeDiscriminatedUnionsStruct.createUnsafe({
      $identifier,
      dateOrDateTime: { $type: "date", value: new Date("2025-12-08") },
      dateTimeOrDate: {
        $type: "dateTime",
        value: new Date("2025-12-08T21:17:27+00:00"),
      },
      dateOrString: new Date("2025-12-08"),
      decimalOrString: new Decimal("1.0"),
      jsPrimitive: true,
      integerOrString: 1n,
      langStringOrString: dataFactory.literal("test", "en"),
      namedDatatypeDiscriminatedUnion1: "test",
      namedDatatypeDiscriminatedUnion2: {
        $type: "date",
        value: new Date("2025-12-08"),
      },
      stringOrDate: "2025-12-08", // Shouldn't parse as a Date
      stringOrDecimal: "test",
      stringOrInteger: "test",
      stringOrLangString: "test",
    }),
    kitchenSink.DatatypeDiscriminatedUnionsStruct,
  ),
  datatypeDiscriminatedUnionsStruct2: new Harness(
    kitchenSink.DatatypeDiscriminatedUnionsStruct.createUnsafe({
      $identifier,
      dateOrDateTime: {
        $type: "dateTime",
        value: new Date("2025-12-08T21:17:27+00:00"),
      },
      dateTimeOrDate: { $type: "date", value: new Date("2025-12-08") },
      dateOrString: "2025-12-08", // Shouldn't parse as a Date
      decimalOrString: "test",
      jsPrimitive: "test",
      integerOrString: "test",
      langStringOrString: "test",
      namedDatatypeDiscriminatedUnion1:
        dataFactory.namedNode("http://example.com"),
      namedDatatypeDiscriminatedUnion2: {
        $type: "dateTime",
        value: new Date("2025-12-08T21:17:27+00:00"),
      },
      stringOrDate: new Date("2025-12-08"),
      stringOrDecimal: new Decimal("1.0"),
      stringOrInteger: 1n,
      stringOrLangString: dataFactory.literal("test", "en"),
    }),
    kitchenSink.DatatypeDiscriminatedUnionsStruct,
  ),
  datesStruct: new Harness(
    kitchenSink.DatesStruct.createUnsafe({
      $identifier,
      date: new Date("2025-12-08"),
      dateTime: new Date("2025-12-08T21:17:27+00:00"),
      dateTimeStamp: new Date("2025-12-08T21:17:27+00:00"),
    }),
    kitchenSink.DatesStruct,
  ),
  defaultValuesStruct: new Harness(
    kitchenSink.DefaultValuesStruct.createUnsafe({
      $identifier,
      anchorString: "test",
    }),
    kitchenSink.DefaultValuesStruct,
  ),
  defaultValuesStructOverriddenDifferent: new Harness(
    kitchenSink.DefaultValuesStruct.createUnsafe({
      $identifier,
      anchorString: "test",
      falseBooleanDefaultValue: true,
      numberDefaultValue: 1,
      stringDefaultValue: "test",
      trueBooleanDefaultValue: false,
      type: dataFactory.namedNode("http://example.com/OtherClass"),
    }),
    kitchenSink.DefaultValuesStruct,
  ),
  defaultValuesStructOverriddenSame: new Harness(
    kitchenSink.DefaultValuesStruct.createUnsafe({
      anchorString: "test",
      falseBooleanDefaultValue: false,
      dateDefaultValue: new Date("2025-03-06"),
      dateTimeDefaultValue: new Date(1523268000000),
      $identifier,
      numberDefaultValue: 0,
      stringDefaultValue: "",
      trueBooleanDefaultValue: true,
      type: dataFactory.namedNode("http://example.com/Class"),
    }),
    kitchenSink.DefaultValuesStruct,
  ),
  directRecursiveStruct: new Harness(
    kitchenSink.DirectRecursiveStruct.createUnsafe({
      directRecursive: kitchenSink.DirectRecursiveStruct.createUnsafe({}),
    }),
    kitchenSink.DirectRecursiveStruct,
  ),
  displaysStruct: new Harness(
    kitchenSink.DisplayStruct.createUnsafe({
      $identifier,
      explicitFalseDisplay: "explicitFalseDisplayValue",
      explicitTrueDisplay: "explicitTrueDisplayValue",
      implicitFalseDisplay: "implicitFalseDisplayValue",
    }),
    kitchenSink.DisplayStruct,
  ),
  indirectRecursiveStruct: new Harness(
    kitchenSink.IndirectRecursiveStruct.createUnsafe({
      indirectRecursiveHelper:
        kitchenSink.IndirectRecursiveStructHelper.createUnsafe({
          indirectRecursive: kitchenSink.IndirectRecursiveStruct.createUnsafe(
            {},
          ),
        }),
    }),
    kitchenSink.IndirectRecursiveStruct,
  ),
  hasValuesStruct: new Harness(
    kitchenSink.HasValuesStruct.createUnsafe({
      $identifier,
      hasIriValue: dataFactory.namedNode(
        "http://example.com/HasValuesStructIri1",
      ),
      hasLiteralValue: "test",
      type: dataFactory.namedNode("http://example.com/Class"),
    }),
    kitchenSink.HasValuesStruct,
  ),
  ignoredPropertiesStruct: new Harness(
    kitchenSink.IgnoredPropertiesStruct.createUnsafe({
      $identifier,
      severityDefaultProperty: "severity default",
      severityViolationProperty: "severity violation",
      shaclmateIgnoreFalseProperty: "shaclmate:ignore false",
    }),
    kitchenSink.IgnoredPropertiesStruct,
  ),
  inIdentifierStruct: new Harness(
    kitchenSink.InIdentifierStruct.createUnsafe({
      $identifier: dataFactory.namedNode(
        "http://example.com/InIdentifierStructInstance1",
      ),
    }),
    kitchenSink.InIdentifierStruct,
  ),
  inPropertiesStruct: new Harness(
    kitchenSink.InPropertiesStruct.createUnsafe({
      $identifier,
      inBooleans: true,
      inDateTimes: new Date("2018-04-09T10:00:00.000Z"),
      inDoubles: 1,
      inIntegers: 1n,
      inIris: dataFactory.namedNode("http://example.com/InIri1"),
      inStrings: "text",
      type: "http://example.com/Class1",
    }),
    kitchenSink.InPropertiesStruct,
  ),
  iriIdentifierStruct: new Harness(
    kitchenSink.IriIdentifierStruct.createUnsafe({
      $identifier,
    }),
    kitchenSink.IriIdentifierStruct,
  ),
  labelStruct: new Harness(
    kitchenSink.LabelStruct.createUnsafe({
      $identifier,
      labelStructString: "test",
    }),
    kitchenSink.LabelStruct,
  ),
  langStringStruct1: new Harness(
    kitchenSink.LangStringStruct.createUnsafe({
      $identifier,
      langString: dataFactory.literal("testen", "en"),
      langStringOrString: dataFactory.literal("testen", "en"),
      stringOrLangString: "test",
    }),
    kitchenSink.LangStringStruct,
  ),
  langStringStruct2: new Harness(
    kitchenSink.LangStringStruct.createUnsafe({
      $identifier,
      langString: dataFactory.literal("testen", "en"),
      langStringOrString: "test",
      stringOrLangString: dataFactory.literal("testen", "en"),
    }),
    kitchenSink.LangStringStruct,
  ),
  languageInsStruct: new Harness(
    kitchenSink.LanguageInStruct.createUnsafe({
      $identifier,
      languageIn: [
        dataFactory.literal("frvalue", "fr"),
        dataFactory.literal("envalue", "en"),
      ],
    }),
    kitchenSink.LanguageInStruct,
  ),
  lazyPropertiesStructEmpty: new Harness(
    kitchenSink.LazyPropertiesStruct.createUnsafe({
      $identifier,
      // These nested objects won't be resolvable since they're not serialized with $toRdf.
      // This harness is just intended to test the deserialization/deserialization of the identifiers.
      requiredLazyToResolvedBlankNodeOrIriIdentifier:
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode(
            "http://example.com/lazilyResolvedBlankNodeOrIriIdentifierInstance1",
          ),
          partialString: "partial required empty",
          resolvedString: "resolved required empty",
        }),
      requiredPartialToResolvedBlankNodeOrIriIdentifier:
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode(
            "http://example.com/lazilyResolvedBlankNodeOrIriIdentifierInstance2",
          ),
          partialString: "partial required empty",
          resolvedString: "resolved required empty",
        }),
    }),
    kitchenSink.LazyPropertiesStruct,
  ),
  lazyPropertiesStructNonEmpty: new Harness(
    kitchenSink.LazyPropertiesStruct.createUnsafe({
      $identifier,
      // These nested objects won't be resolvable since they're not serialized with $toRdf.
      // This harness is just intended to test the deserialization/deserialization of the identifiers.
      optionalLazyToResolvedBlankNodeOrIriIdentifier:
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance1"),
          partialString:
            "partial optionalLazyToResolvedBlankNodeOrIriIdentifier",
          resolvedString:
            "resolved optionalLazyToResolvedBlankNodeOrIriIdentifier",
        }),
      optionalLazyToResolvedDiscriminatedUnion:
        kitchenSink.LazilyResolvedDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance2"),
          partialString: "partial optionalLazyToResolvedDiscriminatedUnion",
          resolvedString: "resolved optionalLazyToResolvedDiscriminatedUnion",
        }),
      optionalLazyToResolvedIriIdentifier:
        kitchenSink.LazilyResolvedIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance3"),
          partialString: "partial optionalLazyToResolvedIriIdentifier",
          resolvedString: "resolved optionalLazyToResolvedIriIdentifier",
        }),
      optionalPartialToResolvedBlankNodeOrIriIdentifier:
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance4"),
          partialString:
            "partial optionalPartialToResolvedBlankNodeOrIriIdentifier",
          resolvedString:
            "resolved optionalPartialToResolvedBlankNodeOrIriIdentifier",
        }),
      optionalPartialToResolvedDiscriminatedUnion:
        kitchenSink.LazilyResolvedDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance5"),
          partialString: "partial optionalPartialToResolvedDiscriminatedUnion",
          resolvedString:
            "resolved optionalPartialToResolvedDiscriminatedUnion",
        }),
      optionalPartialDiscriminatedUnionToResolvedDiscriminatedUnion:
        kitchenSink.LazilyResolvedDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance6"),
          partialString:
            "partial optionalPartialDiscriminatedUnionToResolvedDiscriminatedUnion",
          resolvedString:
            "partial optionalPartialDiscriminatedUnionToResolvedDiscriminatedUnion",
        }),
      requiredLazyToResolvedBlankNodeOrIriIdentifier:
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance7"),
          partialString:
            "partial requiredLazyToResolvedBlankNodeOrIriIdentifier",
          resolvedString:
            "resolved requiredLazyToResolvedBlankNodeOrIriIdentifier",
        }),
      requiredPartialToResolvedBlankNodeOrIriIdentifier:
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance8"),
          partialString:
            "partial requiredPartialToResolvedBlankNodeOrIriIdentifier",
          resolvedString:
            "resolved requiredPartialToResolvedBlankNodeOrIriIdentifier",
        }),
      setLazyToResolvedBlankNodeOrIriIdentifier: [
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance9"),
          partialString: "partial setLazyToResolvedBlankNodeOrIriIdentifier",
          resolvedString: "resolved setLazyToResolvedBlankNodeOrIriIdentifier",
        }),
      ],
      setPartialToResolvedBlankNodeOrIriIdentifier: [
        kitchenSink.LazilyResolvedBlankNodeOrIriIdentifierStruct.createUnsafe({
          $identifier: dataFactory.namedNode("http://example.com/instance10"),
          partialString: "partial setPartialToResolvedBlankNodeOrIriIdentifier",
          resolvedString:
            "resolved setPartialToResolvedBlankNodeOrIriIdentifier",
        }),
      ],
    }),
    kitchenSink.LazyPropertiesStruct,
  ),
  listsStructDefault: new Harness(
    kitchenSink.ListsStruct.createUnsafe({
      $identifier,
    }),
    kitchenSink.ListsStruct,
  ),
  listProperiesStructFromArrays: new Harness(
    kitchenSink.ListsStruct.createUnsafe({
      $identifier,
      iriList: [
        // The constructor will convert these to NamedNode's
        "http://example.com/example1",
        "http://example.com/example2",
      ],
      stringList: ["test1", "test2"],
      stringListList: [
        ["test1", "test2"],
        ["test3", "test4"],
      ],
      structList: [
        kitchenSink.StructListStruct.createUnsafe(),
        kitchenSink.StructListStruct.createUnsafe(),
      ],
    }),
    kitchenSink.ListsStruct,
  ),
  listSetsStruct: new Harness(
    kitchenSink.ListSetsStruct.createUnsafe({
      $identifier,
      listDiscriminatedUnionSet: [
        "test1",
        ["test2", "test3"],
        "test4",
        ["test5", "test6"],
      ],
      listSet: [
        ["test1", "test2"],
        ["test3", "test4"],
      ],
      listListSet: [
        [
          ["test1", "test2"],
          ["test3", "test4"],
        ],
        [
          ["test5", "test6"],
          ["test7", "test8"],
        ],
      ],
    }),
    kitchenSink.ListSetsStruct,
  ),
  mutablePropertiesStruct: new Harness(
    kitchenSink.MutablePropertiesStruct.createUnsafe({
      $identifier,
      mutableList: ["test1", "test2"],
      mutableString: "test",
      mutableSet: ["test1", "test2"],
    }),
    kitchenSink.MutablePropertiesStruct,
  ),
  namedTypesStruct1: new Harness(
    kitchenSink.NamedTypesStruct.createUnsafe({
      $identifier,
      namedDatatype: "test",
      inIri: "http://example.com/InIri1",
      inLiteral: "test1",
    }),
    kitchenSink.NamedTypesStruct,
  ),
  namedTypesStruct2: new Harness(
    kitchenSink.NamedTypesStruct.createUnsafe({
      $identifier,
      namedDatatype: "test",
      inIri: "http://example.com/InIri2",
      inLiteral: "test2",
    }),
    kitchenSink.NamedTypesStruct,
  ),
  // nodeKindsStruct1 = use the first of the node kinds when there are two (e.g., sh:nodeKind sh:BlankNodeOrIRI)
  nodeKindsStruct1: new Harness(
    kitchenSink.NodeKindsStruct.createUnsafe({
      $identifier,
      blankNodeKind: dataFactory.blankNode(),
      blankNodeOrIriNodeKind: dataFactory.blankNode(),
      blankNodeOrLiteralNodeKind: dataFactory.blankNode(),
      iriNodeKind: dataFactory.namedNode(
        "http://example.com/iriNodeKindPropertyValue",
      ),
      iriOrLiteralNodeKind: dataFactory.namedNode(
        "http://example.com/iriOrLiteralNodeKindPropertyValue",
      ),
      literalNodeKind: dataFactory.literal("literalNodeKindValue"),
    }),
    kitchenSink.NodeKindsStruct,
  ),
  nodeKindsStruct2: new Harness(
    kitchenSink.NodeKindsStruct.createUnsafe({
      $identifier,
      blankNodeKind: dataFactory.blankNode(),
      blankNodeOrIriNodeKind: dataFactory.namedNode(
        "http://example.com/blankNodeOrIriNodeKindPropertyValue",
      ),
      blankNodeOrLiteralNodeKind: dataFactory.literal(
        "blankNodeOrLiteralNodeKindPropertyValue",
      ),
      iriNodeKind: dataFactory.namedNode(
        "http://example.com/iriNodeKindPropertyValue",
      ),
      iriOrLiteralNodeKind: dataFactory.literal(
        "iriOrLiteralNodeKindPropertyValue",
      ),
      literalNodeKind: dataFactory.literal("literalNodeKindPropertyValue"),
    }),
    kitchenSink.NodeKindsStruct,
  ),
  numericsStruct: new Harness(
    kitchenSink.NumericsStruct.createUnsafe({
      $identifier,
      byteNumeric: -1,
      decimalNumeric: new Decimal(1.0),
      doubleNumeric: 1.1,
      floatNumeric: 1.1,
      intNumeric: -1,
      integerNumeric: 1n,
      longNumeric: -1n,
      negativeIntegerNumeric: -1n,
      nonNegativeIntegerNumeric: 0n,
      nonPositiveIntegerNumeric: 0n,
      positiveIntegerNumeric: 1n,
      shortNumeric: 1,
      unsignedByteNumeric: 1,
      unsignedIntNumeric: 1,
      unsignedLongNumeric: 1n,
      unsignedShortNumeric: 1,
    }),
    kitchenSink.NumericsStruct,
  ),
  orderedStruct: new Harness(
    kitchenSink.OrderedStruct.createUnsafe({
      $identifier,
      orderedA: "testA",
      orderedB: "testB",
      orderedC: "testC",
    }),
    kitchenSink.OrderedStruct,
  ),
  overrideName: new Harness(
    kitchenSink.NewName.createUnsafe({
      $identifier,
      anchorString: "test",
    }),
    kitchenSink.NewName,
    "OverrideNameStruct",
  ),
  // Undefineds
  propertyCardinalitiesStruct1: new Harness(
    kitchenSink.PropertyCardinalitiesStruct.createUnsafe({
      $identifier,
      emptySet: undefined,
      nonEmptySet: ["test"],
      optional: undefined,
      required: "test",
    }),
    kitchenSink.PropertyCardinalitiesStruct,
  ),
  // Arrays and Maybes
  propertyCardinalitiesStruct2: new Harness(
    kitchenSink.PropertyCardinalitiesStruct.createUnsafe({
      $identifier,
      emptySet: [],
      nonEmptySet: ["test"],
      optional: Maybe.of("test"),
      required: "test",
    }),
    kitchenSink.PropertyCardinalitiesStruct,
  ),
  // Convert scalar to set
  propertyCardinalitiesStruct3: new Harness(
    kitchenSink.PropertyCardinalitiesStruct.createUnsafe({
      $identifier,
      emptySet: "test",
      nonEmptySet: "test",
      optional: "test",
      required: "test",
    }),
    kitchenSink.PropertyCardinalitiesStruct,
  ),
  propertyNamesStruct: new Harness(
    kitchenSink.PropertyNamesStruct.createUnsafe({
      $identifier,
      // Should all be actualName*
      actualName1: "actualValue1",
      actualName2: "actualValue2",
      actualName3: "actualValue3",
      actualName4: "actualValue4",
      actualName5: "actualValue5",
    }),
    kitchenSink.PropertyNamesStruct,
  ),
  propertyPathsStruct: new Harness(
    kitchenSink.PropertyPathsStruct.createUnsafe({
      $identifier,
      inversePath: "http://example.com/inversePathValue",
      predicatePath: "predicatePathPropertyValue",
    }),
    kitchenSink.PropertyPathsStruct,
  ),
  rdfTypePropertyOptionalStructAbsent: new Harness(
    kitchenSink.RdfTypePropertyOptionalStruct.createUnsafe({
      $identifier,
      anchorString: "test",
    }),
    kitchenSink.RdfTypePropertyOptionalStruct,
  ),
  rdfTypePropertyOptionalStructPresent: new Harness(
    kitchenSink.RdfTypePropertyOptionalStruct.createUnsafe({
      $identifier,
      anchorString: "test",
      type: dataFactory.namedNode("http://example.com/Class"),
    }),
    kitchenSink.RdfTypePropertyOptionalStruct,
  ),
  rdfTypePropertyRequiredStruct: new Harness(
    kitchenSink.RdfTypePropertyRequiredStruct.createUnsafe({
      $identifier,
      type: dataFactory.namedNode("http://example.com/Class"),
    }),
    kitchenSink.RdfTypePropertyRequiredStruct,
  ),
  rdfTypePropertySetStruct0: new Harness(
    kitchenSink.RdfTypePropertySetStruct.createUnsafe({
      $identifier,
      anchorString: "test",
    }),
    kitchenSink.RdfTypePropertySetStruct,
  ),
  rdfTypePropertySetStruct1: new Harness(
    kitchenSink.RdfTypePropertySetStruct.createUnsafe({
      $identifier,
      anchorString: "test",
      type: dataFactory.namedNode("http://example.com/Class"),
    }),
    kitchenSink.RdfTypePropertySetStruct,
  ),
  rdfTypePropertySetStruct2: new Harness(
    kitchenSink.RdfTypePropertySetStruct.createUnsafe({
      $identifier,
      anchorString: "test",
      type: [
        dataFactory.namedNode("http://example.com/Class1"),
        dataFactory.namedNode("http://example.com/Class2"),
      ],
    }),
    kitchenSink.RdfTypePropertySetStruct,
  ),
  structDiscriminatedUnionMember1: new Harness(
    kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
      $identifier,
      structDiscriminatedUnionMemberCommon: "test common parent",
      structDiscriminatedUnionMember1Distinct: "test",
    }),
    kitchenSink.StructDiscriminatedUnion,
    "StructDiscriminatedUnion",
  ),
  structDiscriminatedUnionMember2: new Harness(
    kitchenSink.StructDiscriminatedUnionMember2.createUnsafe({
      $identifier,
      structDiscriminatedUnionMemberCommon: "test common parent",
      structDiscriminatedUnionMember2Distinct: "test",
    }),
    kitchenSink.StructDiscriminatedUnion,
    "StructDiscriminatedUnion",
  ),
  structInheritance1: new Harness(
    kitchenSink.StructInheritance1.createUnsafe({
      $identifier,
      structInheritance1: "test1",
    }),
    kitchenSink.StructInheritance1,
  ),
  structInheritance2: new Harness(
    kitchenSink.StructInheritance2.createUnsafe({
      $identifier,
      structInheritance1: "test1",
      structInheritance2: "test2",
    }),
    kitchenSink.StructInheritance2,
  ),
  structInheritance3: new Harness(
    kitchenSink.StructInheritance3.createUnsafe({
      $identifier,
      structInheritance1: "test1",
      structInheritance2: "test2",
      structInheritance3: "test3",
    }),
    kitchenSink.StructInheritance3,
  ),
  structIntersection: new Harness(
    kitchenSink.StructIntersection.createUnsafe({
      $identifier,
      structIntersectionMemberCommon: "test common",
      structIntersectionMember1Distinct: "test1",
      structIntersectionMember2Distinct: "test2",
    }),
    kitchenSink.StructIntersection,
  ),
  structIntersectionDiscriminatedUnion1: new Harness(
    kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
      $identifier,
      structDiscriminatedUnionMemberCommon: "test common parent",
      structDiscriminatedUnionMember1Distinct: "test",
    }),
    kitchenSink.StructIntersectionDiscriminatedUnion,
    "StructIntersectionDiscriminatedUnion",
  ),
  structIntersectionDiscriminatedUnion2: new Harness(
    kitchenSink.StructDiscriminatedUnionMember2.createUnsafe({
      $identifier,
      structDiscriminatedUnionMemberCommon: "test common parent",
      structDiscriminatedUnionMember2Distinct: "test",
    }),
    kitchenSink.StructIntersectionDiscriminatedUnion,
    "StructIntersectionDiscriminatedUnion",
  ),
  structIntersectionDiscriminatedUnion3: new Harness(
    kitchenSink.StructIntersection.createUnsafe({
      $identifier,
      structIntersectionMemberCommon: "test common",
      structIntersectionMember1Distinct: "test1",
      structIntersectionMember2Distinct: "test2",
    }),
    kitchenSink.StructIntersectionDiscriminatedUnion,
    "StructIntersectionDiscriminatedUnion",
  ),
  termsStruct: new Harness(
    kitchenSink.TermsStruct.createUnsafe({
      $identifier,
      blankNodeTerm: dataFactory.blankNode("fixedBlankNode"),
      booleanTerm: true,
      dateTerm: new Date("2025-03-06"),
      dateTimeTerm: new Date(1523268000000),
      doubleTerm: 1.0,
      identifierTerm: dataFactory.blankNode("fixedIdentifier"),
      iriTerm: dataFactory.namedNode("http://example.com"),
      langStringTerm: dataFactory.literal("test", "en"),
      literalTerm: dataFactory.literal("test"),
      stringTerm: "test",
      term: dataFactory.literal("1", xsd.decimal), // Use a literal instead of a number to avoid an issue with Oxigraph literal normalization (https://github.com/oxigraph/oxigraph/issues/526)
    }),
    kitchenSink.TermsStruct,
  ),
  unionDiscriminantsStruct1: new Harness(
    kitchenSink.UnionDiscriminantsStruct.createUnsafe({
      $identifier,
      optionalNodeOrNodeOrString: {
        $type: "StructDiscriminatedUnionMember1",
        value: kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode(
            "http://example.com/discriminatedUnionMember1a",
          ),
          structDiscriminatedUnionMember1Distinct: "test",
          structDiscriminatedUnionMemberCommon: "test",
        }),
      },
      optionalIriOrString: dataFactory.namedNode("http://example.com"),
      optionalTerm: dataFactory.namedNode("http://example.com"),
      requiredNodeOrNodeOrString: {
        $type: "StructDiscriminatedUnionMember1",
        value: kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode(
            "http://example.com/discriminatedUnionMember1b",
          ),
          structDiscriminatedUnionMember1Distinct: "test",
          structDiscriminatedUnionMemberCommon: "test",
        }),
      },
      requiredNodeOrLiteral: {
        termType: "StructDiscriminatedUnionMember1",
        value: kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode(
            "http://example.com/discriminatedUnionMember1c",
          ),
          structDiscriminatedUnionMember1Distinct: "test",
          structDiscriminatedUnionMemberCommon: "test",
        }),
      },
      requiredIriOrString: dataFactory.namedNode("http://example.com"),
      requiredTerm: dataFactory.namedNode("http://example.com"),
      // Don't specify the set properties to test undefined
    }),
    kitchenSink.UnionDiscriminantsStruct,
  ),
  unionDiscriminantsStruct2: new Harness(
    kitchenSink.UnionDiscriminantsStruct.createUnsafe({
      $identifier,
      optionalNodeOrNodeOrString: {
        $type: "StructDiscriminatedUnionMember2",
        value: kitchenSink.StructDiscriminatedUnionMember2.createUnsafe({
          $identifier: dataFactory.namedNode(
            "http://example.com/discriminatedUnionMember2a",
          ),
          structDiscriminatedUnionMember2Distinct: "test",
          structDiscriminatedUnionMemberCommon: "test",
        }),
      },
      optionalNodeOrLiteral: dataFactory.literal("test"),
      optionalIriOrString: "test",
      optionalTerm: dataFactory.literal("test"),
      requiredNodeOrNodeOrString: {
        $type: "string",
        value: "test",
      },
      requiredNodeOrLiteral: dataFactory.literal("test"),
      requiredIriOrString: "test",
      requiredTerm: dataFactory.literal("test"),
      setNodeOrNodeOrString: [
        // Opposite order
        {
          $type: "string",
          value: "test",
        },
        {
          $type: "StructDiscriminatedUnionMember2",
          value: kitchenSink.StructDiscriminatedUnionMember2.createUnsafe({
            $identifier: dataFactory.namedNode(
              "http://example.com/discriminatedUnionMember2b",
            ),
            structDiscriminatedUnionMember2Distinct: "test",
            structDiscriminatedUnionMemberCommon: "test",
          }),
        },
        {
          $type: "StructDiscriminatedUnionMember1",
          value: kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
            $identifier: dataFactory.namedNode(
              "http://example.com/discriminatedUnionMember1b",
            ),
            structDiscriminatedUnionMember1Distinct: "test",
            structDiscriminatedUnionMemberCommon: "test",
          }),
        },
      ],
      setNodeOrLiteral: [
        // Opposite order
        dataFactory.literal("test"),
        {
          termType: "StructDiscriminatedUnionMember1",
          value: kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
            $identifier: dataFactory.namedNode(
              "http://example.com/discriminatedUnionMember1c",
            ),
            structDiscriminatedUnionMember1Distinct: "test",
            structDiscriminatedUnionMemberCommon: "test",
          }),
        },
      ],
      setIriOrString: ["test", dataFactory.namedNode("http://example.com")],
      setTerm: [
        dataFactory.literal("test"),
        dataFactory.namedNode("http://example.com"),
      ],
    }),
    kitchenSink.UnionDiscriminantsStruct,
  ),
};
