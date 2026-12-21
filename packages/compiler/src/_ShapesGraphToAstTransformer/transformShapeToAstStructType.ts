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

function isShapeStructType(
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): boolean {
  invariant(Object.is(currentValueNodeConstraints.top.extract(), shape));

  if (shape.and.orDefault([]).length > 0) {
    return false;
  }

  if (shape.xone.orDefault([]).length > 0) {
    return false;
  }

  if (currentValueNodeConstraints.classes.isJust()) {
    return true;
  }

  if (isNodeShape(shape)) {
    if (shape.extern.orDefault(false)) {
      // Assume all extern node shapes are structs
      return true;
    }

    if (shape.properties.length > 0) {
      return true;
    }
  }

  return false;
}

export function transformShapeToAstStructType(
  this: ShapesGraphToAstTransformer,
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, Maybe<ast.StructType>> {
  return currentValueNodeConstraints
    .push(shape)
    .chain((currentValueNodeConstraints) => {
      if (!isShapeStructType(currentValueNodeConstraints, shape)) {
        return Either.of(Maybe.empty());
      }

      return shapeNodeKinds
        .call(this, currentValueNodeConstraints, shape, {
          defaultNodeShapeNodeKinds,
        })
        .chain((nodeKinds) => {
          if (nodeKinds.has("Literal")) {
            return Left(
              new Error(`${shape} should not have a nodeKind "Literal"`),
            );
          }

          let identifierType: ast.StructType["identifierType"];
          {
            const identifierTypeProperties = {
              comments: [],
              in: [],
              labels: ast.LabelsByType.empty,
              name: Maybe.empty(),
              shapeIdentifier: shape.$identifier(),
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
          const astStructType = new ast.StructType({
            comments: shape.comments,
            extern: isNodeShape(shape) ? shape.extern.orDefault(false) : false,
            identifierType,
            labels: shapeLabels(shape),
            name: shapeAstTypeName.call(this, shape),
            shaclTypes: currentValueNodeConstraints.classes.extract() ?? [],
            shapeIdentifier: shape.$identifier(),
            synthetic: false,
            tsImports: isNodeShape(shape) ? shape.tsImports : [],
          });

          this.cachedAstTypesByShapeIdentifier.set(
            shape.$identifier(),
            astStructType,
          );

          return (() => {
            if (isNodeShape(shape)) {
              // Populate fields from sh:property shapes
              const fieldNames = new Set<string>();
              const fieldJsonNames = new Set<string>();
              for (const propertyShapeIdentifier of shape.properties) {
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
                    astStructType,
                    propertyShape,
                  })
                  .chain((fieldMaybe) => {
                    const field = fieldMaybe.extract();
                    if (field) {
                      if (fieldNames.has(field.name)) {
                        return Left(
                          new Error(
                            `${shape} has duplicate property name: ${field.name}`,
                          ),
                        );
                      }

                      if (fieldJsonNames.has(field.jsonName)) {
                        return Left(
                          new Error(
                            `${shape} has duplicate property JSON name: ${field.jsonName}`,
                          ),
                        );
                      }

                      astStructType.addField(field);
                    }
                    return Either.of<Error, void>(undefined);
                  });
                if (fieldEither.isLeft()) {
                  return fieldEither;
                }
              }
            }

            astStructType.finalize();

            return Either.of<Error, Maybe<ast.StructType>>(
              Maybe.of(astStructType),
            );
          })().ifLeft(() => {
            this.cachedAstTypesByShapeIdentifier.delete(shape.$identifier());
          });
        });
    });
}
