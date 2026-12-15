import type { Literal, NamedNode } from "@rdfjs/types";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentValueNodeConstraints } from "./CurrentValueNodeConstraints.js";
import { defaultNodeShapeNodeKinds } from "./defaultNodeShapeNodeKinds.js";
import { isNodeShape } from "./isNodeShape.js";
import { shapeAstTypeName } from "./shapeAstTypeName.js";
import { shapeLabels } from "./shapeLabels.js";
import { shapeNodeKinds } from "./shapeNodeKinds.js";
import { transformPropertyShapeToAstStructTypeField } from "./transformPropertyShapeToAstStructTypeField.js";

export function transformShapeToAstStructType(
  this: ShapesGraphToAstTransformer,
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.StructType>> {
  if (!isNodeShape(shape)) {
    return Either.of(Maybe.empty());
  }

  const nodeShape = shape;

  if (
    nodeShape.and.orDefault([]).length > 0 ||
    nodeShape.xone.orDefault([]).length > 0
  ) {
    return Either.of(Maybe.empty());
  }

  if (!nodeShape.extern.orDefault(false)) {
    if (nodeShape.classes.length === 0 && nodeShape.properties.length === 0) {
      // A node shape must have sh:class or sh:property to be considered a StructType
      return Either.of(Maybe.empty());
    }
  } // else assume all extern node shapes are structs

  return shapeNodeKinds
    .call(this, currentValueNodeConstraints, nodeShape, {
      defaultNodeShapeNodeKinds,
    })
    .chain((nodeKinds) => {
      if (nodeKinds.has("Literal")) {
        return Left(
          new Error(`${nodeShape} should not have a nodeKind "Literal"`),
        );
      }

      return currentValueNodeConstraints
        .push(nodeShape) // To pick up constraints from outer shapes on the same value node.
        .chain((currentValueNodeConstraints) => {
          let identifierType: ast.StructType["identifierType"];
          {
            const identifierTypeProperties = {
              comments: [],
              in: [],
              labels: ast.LabelsByType.empty,
              name: Maybe.empty(),
              shapeIdentifier: nodeShape.$identifier(),
            };
            if (nodeKinds.size === 2) {
              invariant(currentValueNodeConstraints.in.isNothing());
              identifierType = new ast.IdentifierType(identifierTypeProperties);
            } else {
              const nodeKind = [...nodeKinds][0];
              switch (nodeKind) {
                case "BlankNode":
                  invariant(currentValueNodeConstraints.in.isNothing());
                  identifierType = new ast.BlankNodeType(
                    identifierTypeProperties,
                  );
                  break;
                case "IRI":
                  identifierType = new ast.IriType({
                    ...identifierTypeProperties,
                    hasValue: Maybe.empty(),
                    in: (
                      currentValueNodeConstraints.in.extract() ??
                      ([] as readonly (Literal | NamedNode)[])
                    ).filter((_) => _.termType === "NamedNode"),
                  });
                  break;
                default:
                  throw new Error("should never happen");
              }
            }
          }

          // Put a placeholder in the cache to deal with cyclic references
          // Remove the placeholder if the transformation fails.
          // If this node shape's properties (directly or indirectly) refer to the node shape itself,
          // we'll return this placeholder.
          const structType = new ast.StructType({
            comments: nodeShape.comments,
            extern: nodeShape.extern.orDefault(false),
            identifierType,
            labels: shapeLabels(nodeShape),
            name: shapeAstTypeName.call(this, nodeShape),
            shaclTypes: currentValueNodeConstraints.classes.extract() ?? [],
            shapeIdentifier: nodeShape.$identifier(),
            synthetic: false,
            tsImports: nodeShape.tsImports,
          });

          this.cachedAstTypesByShapeIdentifier.set(
            nodeShape.$identifier(),
            structType,
          );

          return (() => {
            // Populate fields from sh:property shapes
            const fieldNames = new Set<string>();
            for (const propertyShapeIdentifier of nodeShape.properties) {
              const propertyShapeEither = this.shapesGraph.propertyShape(
                propertyShapeIdentifier,
              );
              if (propertyShapeEither.isLeft()) {
                return propertyShapeEither;
              }
              const propertyShape =
                propertyShapeEither.extract() as input.PropertyShape;

              const fieldEither = transformPropertyShapeToAstStructTypeField
                .call(this, {
                  propertyShape,
                  structType,
                })
                .chain((fieldMaybe) => {
                  const field = fieldMaybe.extract();
                  if (field) {
                    if (fieldNames.has(field.name)) {
                      return Left(
                        new Error(
                          `${nodeShape} has duplicate property name: ${field.name}`,
                        ),
                      );
                    }
                    structType.addField(field);
                  }
                  return Either.of<Error, void>(undefined);
                });
              if (fieldEither.isLeft()) {
                return fieldEither;
              }
            }

            structType.finalize();

            return Either.of<Error, Maybe<ast.StructType>>(
              Maybe.of(structType),
            );
          })().ifLeft(() => {
            this.cachedAstTypesByShapeIdentifier.delete(
              nodeShape.$identifier(),
            );
          });
        });
    });
}
