import dataFactory from "@rdfx/data-factory";
import { Maybe } from "purify-ts";
import * as ast from "../ast/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";

export function synthesizePartialAstStructType(
  this: ShapesGraphToAstTransformer,
  {
    identifierType,
  }: {
    identifierType: ast.IdentifierType | ast.IriType;
  },
): ast.StructType {
  let syntheticName: string;
  switch (identifierType.kind) {
    case "Identifier":
      syntheticName = "DefaultPartial";
      break;
    case "Iri":
      syntheticName = "NamedDefaultPartial";
      break;
  }

  let partialAstStructType = this.syntheticAstStructTypes.find(
    (syntheticAstStructType) =>
      syntheticAstStructType.name.extract() === syntheticName &&
      ast.Type.equals(syntheticAstStructType.identifierType, identifierType),
  );
  if (partialAstStructType) {
    return partialAstStructType;
  }

  partialAstStructType = new ast.StructType({
    comments: [],
    export: true,
    extern: false,
    identifierType,
    labels: ast.LabelsByType.empty,
    name: Maybe.of(syntheticName),
    shaclTypes: [],
    shapeIdentifier: dataFactory.namedNode(
      `urn:shaclmate:synthetic:${syntheticName}`,
    ),
    synthetic: true,
    tsImports: [],
  });
  partialAstStructType.finalize();

  this.syntheticAstStructTypes.push(partialAstStructType);

  return partialAstStructType;
}
