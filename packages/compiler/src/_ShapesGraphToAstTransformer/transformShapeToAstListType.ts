import dataFactory from "@rdfx/data-factory";
import { rdf } from "@tpluscode/rdf-ns-builders";
import { Either, Left, Maybe } from "purify-ts";
import * as ast from "../ast/index.js";
import { Eithers } from "../Eithers.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentValueNodeConstraints } from "./CurrentValueNodeConstraints.js";
import { defaultNodeShapeNodeKinds } from "./defaultNodeShapeNodeKinds.js";
import { isNodeShape } from "./isNodeShape.js";
import { shapeLabels } from "./shapeLabels.js";
import { shapeNodeKinds } from "./shapeNodeKinds.js";
import { transformPropertyShapeToAstStructTypeField } from "./transformPropertyShapeToAstStructTypeField.js";

const listPropertiesStructType = new ast.StructType({
  extern: false,
  comments: [],
  labels: ast.LabelsByType.empty,
  identifierType: new ast.IdentifierType({
    comments: [],
    labels: ast.LabelsByType.empty,
    name: Maybe.empty(),
    shapeIdentifier: dataFactory.blankNode(),
  }),
  name: Maybe.empty(),
  shaclTypes: [],
  shapeIdentifier: dataFactory.blankNode(),
  synthetic: true,
  tsImports: [],
});

const astListTypePlaceholderItemType = new ast.BlankNodeType({
  comments: [],
  labels: ast.LabelsByType.empty,
  name: Maybe.empty(),
  shapeIdentifier: dataFactory.blankNode(),
});

const empty = Either.of<Error, Maybe<ast.ListType>>(Maybe.empty());

/**
 * Is an ast.StructType actually the shape of an RDF list?
 * If so, return the type of its rdf:first.
 */
export function transformShapeToAstListType(
  this: ShapesGraphToAstTransformer,
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.ListType>> {
  if (!isNodeShape(shape)) {
    return empty;
  }
  const nodeShape = shape;

  return currentValueNodeConstraints
    .push(shape)
    .chain((currentValueNodeConstraints) =>
      Eithers.chain2(
        shapeNodeKinds.call(this, currentValueNodeConstraints, nodeShape, {
          defaultNodeShapeNodeKinds,
        }),
        Either.sequence(
          nodeShape.xone
            .orDefault([])
            .map((shapeIdentifier) => this.shapesGraph.shape(shapeIdentifier)),
        ),
      ).chain(([nodeKinds, xone]) => {
        // Put a placeholder in the cache to deal with cyclic references
        // Remove the placeholder if the transformation fails.
        const listType = new ast.ListType<ast.ListType.ItemType>({
          comments: nodeShape.comments,
          identifierNodeKind: nodeKinds.has("BlankNode") ? "BlankNode" : "IRI",
          itemType: astListTypePlaceholderItemType,
          labels: shapeLabels(nodeShape),
          mutable: nodeShape.mutable.orDefault(false),
          // name: shapeAstTypeName(nodeShape),
          // List types don't need names currently
          name: Maybe.empty(),
          shapeIdentifier: nodeShape.$identifier(),
        });

        this.cachedAstTypesByShapeIdentifier.set(
          nodeShape.$identifier(),
          listType,
        );

        return (() => {
          let emptyListShape: input.UndiscriminatedShape | undefined;
          let nonEmptyListShape: input.NodeShape | undefined;
          for (const xoneMemberShape of xone) {
            if (
              xoneMemberShape.hasValues.length === 1 &&
              xoneMemberShape.hasValues[0].equals(rdf.nil)
            ) {
              emptyListShape = xoneMemberShape;
            } else if (
              isNodeShape(xoneMemberShape) &&
              xoneMemberShape.properties.length >= 2
            ) {
              nonEmptyListShape = xoneMemberShape;
            }
          }

          if (!emptyListShape || !nonEmptyListShape) {
            return empty;
          }

          return Either.sequence(
            nonEmptyListShape.properties.map((propertyShapeIdentifier) =>
              this.shapesGraph.propertyShape(propertyShapeIdentifier),
            ),
          ).chain((nonEmptyListShapePropertyShapes) => {
            let firstPropertyShape: input.PropertyShape | undefined;
            let restPropertyShape: input.PropertyShape | undefined;
            for (const propertyShape of nonEmptyListShapePropertyShapes) {
              if (propertyShape.path.termType !== "NamedNode") {
                continue;
              }
              if (propertyShape.path.equals(rdf.first)) {
                firstPropertyShape = propertyShape;
              } else if (propertyShape.path.equals(rdf.rest)) {
                restPropertyShape = propertyShape;
              }
            }

            if (!firstPropertyShape) {
              return empty;
            }
            if (
              firstPropertyShape.maxCount.extract() !== 1n ||
              firstPropertyShape.minCount.extract() !== 1n
            ) {
              return Left(
                new Error(
                  `${nodeShape} non-empty list shape rdf:first property shape does not have sh:maxCount=1 and/or sh:minCount=1`,
                ),
              );
            }

            if (!restPropertyShape) {
              return empty;
            }
            if (
              restPropertyShape.maxCount.extract() !== 1n ||
              restPropertyShape.minCount.extract() !== 1n
            ) {
              return Left(
                new Error(
                  `${nodeShape} non-empty list shape rdf:rest property shape does not have sh:maxCount=1 and/or sh:minCount=1`,
                ),
              );
            }

            return transformPropertyShapeToAstStructTypeField
              .call(this, {
                // Just need a dummy ast.StructType here to get the properties transformed.
                astStructType: listPropertiesStructType,
                propertyShape: firstPropertyShape,
              })
              .chain((firstFieldMaybe) => {
                const firstField = firstFieldMaybe.extract();

                if (!firstField) {
                  return Left(
                    new Error(`${nodeShape}: rdf:first field is ignored`),
                  );
                }

                if (!ast.ListType.isItemType(firstField.type)) {
                  return Left(
                    new Error(
                      `${nodeShape}: ${firstField.type.kind} is not a valid list item type`,
                    ),
                  );
                }

                listType.itemType = firstField.type;

                return transformPropertyShapeToAstStructTypeField
                  .call(this, {
                    // Just need a dummy ast.StructType here to get the properties transformed.
                    astStructType: listPropertiesStructType,
                    propertyShape: restPropertyShape,
                  })
                  .chain((restFieldMaybe) => {
                    const restField = restFieldMaybe.extract();

                    if (!restField) {
                      return Left(
                        new Error(`${nodeShape}: rdf:rest field is ignored`),
                      );
                    }

                    if (
                      restField.type.kind !== "List" ||
                      !restField.type.shapeIdentifier.equals(
                        nodeShape.$identifier(),
                      )
                    ) {
                      return Left(
                        new Error(
                          `${nodeShape} rdf:rest property is not recursive into the node shape`,
                        ),
                      );
                    }

                    return Either.of<Error, Maybe<ast.ListType>>(
                      Maybe.of(listType),
                    );
                  });
              });
          });
        })().ifLeft(() => {
          this.cachedAstTypesByShapeIdentifier.delete(nodeShape.$identifier());
        });
      }),
    );
}
