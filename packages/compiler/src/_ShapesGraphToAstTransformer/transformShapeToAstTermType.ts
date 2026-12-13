import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { ShapeStack } from "./ShapeStack.js";
import { shapeAstTypeName } from "./shapeAstTypeName.js";
import { shapeNodeKinds } from "./shapeNodeKinds.js";

type AstTermType =
  | ast.BlankNodeType
  | ast.DefaultValueType<
      ast.IdentifierType | ast.LiteralType | ast.IriType | ast.TermType
    >
  | ast.IdentifierType
  | ast.IriType
  | ast.LiteralType
  | ast.TermType;

/**
 * Try to transform a shape to an AST TermType using some heuristics.
 */
export function transformShapeToAstTermType(
  this: ShapesGraphToAstTransformer,
  shape: input.UndiscriminatedShape,
  shapeStack: ShapeStack,
): Either<Error, AstTermType> {
  shapeStack.push(shape);
  try {
    return shapeNodeKinds.call(this, shape).chain((nodeKinds) => {
      const hasValues = shapeStack.constraints.hasValues;
      const in_ = shapeStack.constraints.in_;

      const astAbstractTypeProperties: Pick<
        ConstructorParameters<typeof ast.AbstractType>[0],
        "comments" | "name" | "labels" | "shapeIdentifier"
      > = {
        comments: [],
        name: shapeAstTypeName.call(this, shape),
        labels: ast.LabelsByType.empty,
        shapeIdentifier: shape.$identifier(),
      };

      let termType:
        | ast.BlankNodeType
        | ast.IdentifierType
        | ast.IriType
        | ast.LiteralType
        | ast.TermType;

      if (nodeKinds.size === 1) {
        const nodeKind = [...nodeKinds][0];
        switch (nodeKind) {
          case "BlankNode":
            invariant(in_.length === 0);
            termType = new ast.BlankNodeType({
              ...astAbstractTypeProperties,
              classes: shape.classes,
            });
            break;
          case "IRI": {
            const hasNamedNodeValues = hasValues.filter(
              (_) => _.termType === "NamedNode",
            );
            termType = new ast.IriType({
              ...astAbstractTypeProperties,
              classes: shape.classes,
              hasValue:
                hasNamedNodeValues.length === 1
                  ? Maybe.of(hasNamedNodeValues[0])
                  : Maybe.empty(),
              in_: in_.filter((_) => _.termType === "NamedNode"),
            });
            break;
          }
          case "Literal": {
            const hasLiteralValues = hasValues.filter(
              (_) => _.termType === "Literal",
            );
            termType = new ast.LiteralType({
              ...astAbstractTypeProperties,
              datatype: shape.datatype,
              hasValue:
                hasLiteralValues.length === 1
                  ? Maybe.of(hasLiteralValues[0])
                  : Maybe.empty(),
              in_: in_.filter((_) => _.termType === "Literal"),
              languageIn: shape.languageIn
                .map((languageIn) => [...new Set(languageIn)])
                .orDefault([]),
              maxExclusive: shape.maxExclusive,
              maxInclusive: shape.maxInclusive,
              minExclusive: shape.minExclusive,
              minInclusive: shape.minInclusive,
            });
            break;
          }
        }
      } else if (
        nodeKinds.size === 2 &&
        nodeKinds.has("BlankNode") &&
        nodeKinds.has("IRI")
      ) {
        invariant(in_.length === 0);
        termType = new ast.IdentifierType({
          ...astAbstractTypeProperties,
          classes: shape.classes,
        });
      } else {
        invariant(nodeKinds.size >= 2 && nodeKinds.has("Literal"));
        termType = new ast.TermType({
          ...astAbstractTypeProperties,
          hasValue:
            hasValues.length === 1 ? Maybe.of(hasValues[0]) : Maybe.empty(),
          in_,
          nodeKinds,
        });
      }

      const termTypeHasValue = termType.hasValue.extract();
      if (
        termTypeHasValue &&
        termType.in.length > 0 &&
        !termType.in.some((in_) => in_.equals(termTypeHasValue))
      ) {
        return Left(new Error(`${shape}: has-value conflicts with in`));
      }

      return shapeStack.defaultValue
        .map((defaultValue) => {
          switch (termType.kind) {
            case "BlankNode":
              return Left(
                new Error(
                  `${shape}: blank node identifier types cannot have default values`,
                ),
              );
          }

          switch (termType.hasValues.length) {
            case 0:
              break;
            case 1:
              if (!termType.hasValues[0].equals(defaultValue)) {
                return Left(
                  new Error(`${shape}: default value conflicts with has-value`),
                );
              }
              break;
            default:
              return Left(
                new Error(
                  `${shape}: has a default value and multiple has-values`,
                ),
              );
          }

          if (
            termType.in.length > 0 &&
            !termType.in.some((in_) => in_.equals(defaultValue))
          ) {
            return Left(
              new Error(`${shape}: default value conflicts with in value`),
            );
          }

          return Either.of<Error, AstTermType>(
            new ast.DefaultValueType({
              defaultValue,
              itemType: termType,
            }) as AstTermType,
          );
        })
        .orDefault(Either.of<Error, AstTermType>(termType));
    });
  } finally {
    shapeStack.pop(shape);
  }
}
