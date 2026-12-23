import type { ObjectSetsFactory } from "./_testObjectSet/ObjectSetsFactory.js";
import { testObjectSetCount } from "./_testObjectSet/testObjectSetCount.js";
import { testObjectSetFilter } from "./_testObjectSet/testObjectSetFilter.js";
import { testObjectSetGet } from "./_testObjectSet/testObjectSetGet.js";
import { testObjectSetGetMany } from "./_testObjectSet/testObjectSetGetMany.js";
import { testObjectSetListIdentifiers } from "./_testObjectSet/testObjectSetListIdentifiers.js";

export function testObjectSet(createObjectSets: ObjectSetsFactory) {
  testObjectSetCount(createObjectSets);
  testObjectSetFilter(createObjectSets);
  testObjectSetGet(createObjectSets);
  testObjectSetGetMany(createObjectSets);
  testObjectSetListIdentifiers(createObjectSets);
}
