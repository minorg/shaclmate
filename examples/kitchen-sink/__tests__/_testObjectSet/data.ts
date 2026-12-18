import dataFactory from "@rdfx/data-factory";
import * as kitchenSink from "../../src/index.js";

export const data = {
  blankNodeOrIriIdentifierObjects: [...new Array(4)].map((_, i) =>
    kitchenSink.BlankNodeOrIriIdentifierStruct.createUnsafe({
      $identifier:
        i % 2 === 0
          ? dataFactory.blankNode()
          : dataFactory.namedNode(
              `http://example.com/blankNodeOrIriIdentifier${i}`,
            ),
      blankNodeOrIriIdentifierString: "test",
    }),
  ),

  // directRecursivees: [...new Array(4)].map(
  //   (_, i) =>
  //     kitchenSink.DirectRecursive.createUnsafe({
  //       directRecursive: kitchenSink.DirectRecursive.createUnsafe({
  //         $identifier: dataFactory.namedNode(
  //           `http://example.com/directRecursive${i}/directRecursiveProperty/value`,
  //         ),
  //       }),
  //       $identifier: dataFactory.namedNode(
  //         `http://example.com/directRecursive${i}`,
  //       ),
  //     }),
  // ),

  termObjects: [...new Array(4)].map((_, i) =>
    kitchenSink.TermsStruct.createUnsafe({
      $identifier: dataFactory.namedNode(
        `http://example.com/termProperties${i}`,
      ),
      stringTerm: `string ${i}`,
    }),
  ),

  unionObjects: [...new Array(4)].map((_, i) => {
    switch (i % 2) {
      case 0:
        return kitchenSink.StructDiscriminatedUnionMember1.createUnsafe({
          $identifier: dataFactory.namedNode(`http://example.com/union${i}`),
          structDiscriminatedUnionMemberCommon: `common parent ${i}`,
          structDiscriminatedUnionMember1Distinct: `member ${i}`,
        });
      case 1:
        return kitchenSink.StructDiscriminatedUnionMember2.createUnsafe({
          $identifier: dataFactory.namedNode(`http://example.com/union${i}`),
          structDiscriminatedUnionMemberCommon: `common parent ${i}`,
          structDiscriminatedUnionMember2Distinct: `member ${i}`,
        });
      default:
        throw new RangeError(i.toString());
    }
  }) as readonly kitchenSink.StructDiscriminatedUnion[],
};
