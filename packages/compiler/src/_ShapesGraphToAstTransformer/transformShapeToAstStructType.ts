import type { NodeKind } from "@shaclmate/shacl-ast";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import { Eithers } from "../Eithers.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import { defaultNodeShapeNodeKinds } from "./defaultNodeShapeNodeKinds.js";
import { isNodeShape } from "./isNodeShape.js";
import type { ShapeStack } from "./ShapeStack.js";
import { shapeAstTypeName } from "./shapeAstTypeName.js";
import { shapeLabels } from "./shapeLabels.js";
import { shapeNodeKinds } from "./shapeNodeKinds.js";
import { transformPropertyShapeToAstStructTypeField } from "./transformPropertyShapeToAstStructTypeField.js";

function transformNodeShapeNodeKindsToAstIdentifierType(
  this: ShapesGraphToAstTransformer,
  nodeKinds: ReadonlySet<NodeKind>,
  nodeShape: input.NodeShape,
): ast.BlankNodeType | ast.IdentifierType | ast.IriType {
  const identifierTypeProperties = {
    classes: nodeShape.classes,
    comments: [],
    labels: ast.LabelsByType.empty,
    name: Maybe.empty(),
    shapeIdentifier: nodeShape.$identifier(),
  };
  if (nodeKinds.size === 2) {
    invariant(nodeShape.in_.isNothing());
    return new ast.IdentifierType(identifierTypeProperties);
  }

  const nodeKind = [...nodeKinds][0];
  switch (nodeKind) {
    case "BlankNode":
      invariant(nodeShape.in_.isNothing());
      return new ast.BlankNodeType(identifierTypeProperties);
    case "IRI":
      return new ast.IriType({
        ...identifierTypeProperties,
        hasValue: Maybe.empty(),
        in_: nodeShape.in_
          .orDefault([])
          .filter((_) => _.termType === "NamedNode"),
      });
    default:
      throw new Error("should never happen");
  }
}

export function transformShapeToAstStructType(
  this: ShapesGraphToAstTransformer,
  shape: input.UndiscriminatedShape,
  shapeStack: ShapeStack,
): Either<Error, Maybe<ast.StructType>> {
  shapeStack.push(shape);
  try {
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
      if (nodeShape.properties.length === 0) {
        // A node shape must have sh:property to be considered a StructType
        return Either.of(Maybe.empty());
      }
    } // else assume all extern node shapes are structs

    return Eithers.chain2(
      shapeNodeKinds.call(this, nodeShape, { defaultNodeShapeNodeKinds }),
      Either.sequence(
        nodeShape.properties.map((propertyShapeIdentifier) =>
          this.shapesGraph.propertyShape(propertyShapeIdentifier),
        ),
      ),
    ).chain<Error, Maybe<ast.StructType>>(([nodeKinds, propertyShapes]) => {
      if (nodeKinds.has("Literal")) {
        return Left(
          new Error(`${nodeShape} should not have a nodeKind "Literal"`),
        );
      }

      const identifierType =
        transformNodeShapeNodeKindsToAstIdentifierType.call(
          this,
          nodeKinds,
          nodeShape,
        );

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
        shapeIdentifier: nodeShape.$identifier(),
        synthetic: false,
        tsImports: nodeShape.tsImports,
      });

      if (identifierType.kind !== "BlankNode") {
        structType.addField(
          new ast.StructType.IdentifierField({
            structType,
            type: identifierType,
          }),
        );
      }

      this.cachedAstTypesByShapeIdentifier.set(
        nodeShape.$identifier(),
        structType,
      );

      return (() => {
        const rdfTypeFields: ast.StructType.RdfTypeField[] = [];

        if (nodeShape.classes.length > 0) {
          // Synthesize an rdf:type field from sh:classes
          const rdfTypeFieldIriType = new ast.IriType({
            comments: [],
            hasValues: [],
            in_: [],
            labels: ast.LabelsByType.empty,
            name: Maybe.empty(),
            shapeIdentifier: nodeShape.$identifier(),
          });
          rdfTypeFields.push(
            new ast.StructType.RdfTypeField({
              classes: nodeShape.classes,
              structType,
              type:
                nodeShape.classes.length === 1
                  ? rdfTypeFieldIriType
                  : new ast.SetType({
                      itemType: rdfTypeFieldIriType,
                      minCount: BigInt(nodeShape.classes.length),
                      mutable: false,
                    }),
            }),
          );
        }

        // Populate fields
        const fieldNames = new Set<string>();
        for (const propertyShape of propertyShapes) {
          const fieldEither = transformPropertyShapeToAstStructTypeField
            .call(this, {
              propertyShape,
              structType,
            })
            .chain((fieldMaybe) => {
              const field = fieldMaybe.extract();
              if (field) {
                if (field.kind === "Shacl" && fieldNames.has(field.name)) {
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

        return Either.of<Error, Maybe<ast.StructType>>(Maybe.of(structType));
      })().ifLeft(() => {
        this.cachedAstTypesByShapeIdentifier.delete(nodeShape.$identifier());
      });
    });
  } finally {
    shapeStack.pop(shape);
  }
}
