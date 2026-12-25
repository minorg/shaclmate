import fs from "node:fs/promises";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { RdfFile } from "@rdfx/fs";
import { PrefixMap } from "@rdfx/iri";
import { type Either, EitherAsync } from "purify-ts";
import { ShapesGraph } from "../src/input/ShapesGraph.js";

export async function parseTestShapesGraph(testShapesGraph: {
  filePaths: readonly string[];
}): Promise<Either<Error, ShapesGraph>> {
  return EitherAsync(async ({ liftEither }) => {
    const dataset = datasetFactory.dataset();
    const prefixMap = new PrefixMap(undefined, { factory: dataFactory });
    for (const filePath of testShapesGraph.filePaths) {
      await fs.access(filePath);
      await RdfFile.fromPath(filePath)
        .unsafeCoerce()
        .parseInto(dataset, { prefixMap });
    }

    return await liftEither(ShapesGraph.fromDataset(dataset, { prefixMap }));
  });
}
