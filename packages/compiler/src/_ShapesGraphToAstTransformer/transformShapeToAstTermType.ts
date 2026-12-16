import type { Literal, NamedNode } from "@rdfjs/types";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import * as ast from "../ast/index.js";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentValueNodeConstraints } from "./CurrentValueNodeConstraints.js";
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
  currentValueNodeConstraints: CurrentValueNodeConstraints,
  shape: input.UndiscriminatedShape,
): Either<Error, AstTermType> {
  // Most constraints on AST term types are per-value and thus "inheritable" from outer shapes.
  return currentValueNodeConstraints
    .push(shape)
    .chain((currentValueNodeConstraints) =>
      shapeNodeKinds
        .call(this, currentValueNodeConstraints, shape)
        .chain((nodeKinds) => {
          const hasValues: readonly (Literal | NamedNode)[] =
            currentValueNodeConstraints.hasValues.extract() ?? [];
          const in_: readonly (Literal | NamedNode)[] =
            currentValueNodeConstraints.in.extract() ?? [];

          if (in_.length > 0) {
            for (const hasValue of hasValues) {
              if (!in_.some((in_) => in_.equals(hasValue))) {
                return Left(new Error(`${shape}: has-value conflicts with in`));
              }
            }
          }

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

          // shapeNodeKinds consults sh:hasValue and sh:in to determine nodeKinds, so they should never be incompatible.
          // The invariants check that assumption.
          if (nodeKinds.size === 1) {
            const nodeKind = [...nodeKinds][0];
            switch (nodeKind) {
              case "BlankNode":
                invariant(hasValues.length === 0);
                invariant(in_.length === 0);
                termType = new ast.BlankNodeType(astAbstractTypeProperties);
                break;
              case "IRI": {
                invariant(
                  hasValues.every(
                    (hasValue) => hasValue.termType === "NamedNode",
                  ),
                );
                invariant(in_.every((in_) => in_.termType === "NamedNode"));
                termType = new ast.IriType({
                  ...astAbstractTypeProperties,
                  hasValue:
                    hasValues.length === 1
                      ? Maybe.of(hasValues[0])
                      : Maybe.empty(),
                  in: in_,
                });
                break;
              }
              case "Literal": {
                invariant(
                  hasValues.every(
                    (hasValue) => hasValue.termType === "Literal",
                  ),
                );
                invariant(in_.every((in_) => in_.termType === "Literal"));
                termType = new ast.LiteralType({
                  ...astAbstractTypeProperties,
                  datatype: currentValueNodeConstraints.datatype,
                  hasValue:
                    hasValues.length === 1
                      ? Maybe.of(hasValues[0])
                      : Maybe.empty(),
                  in: in_,
                  languageIn: currentValueNodeConstraints.languageIn
                    .map((languageIn) => [...new Set(languageIn)])
                    .orDefault([]),
                  maxExclusive: currentValueNodeConstraints.maxExclusive,
                  maxInclusive: currentValueNodeConstraints.maxInclusive,
                  minExclusive: currentValueNodeConstraints.minExclusive,
                  minInclusive: currentValueNodeConstraints.minInclusive,
                });
                break;
              }
            }
          } else if (
            nodeKinds.size === 2 &&
            nodeKinds.has("BlankNode") &&
            nodeKinds.has("IRI")
          ) {
            invariant(hasValues.length === 0);
            invariant(in_.length === 0);
            termType = new ast.IdentifierType(astAbstractTypeProperties);
          } else {
            invariant(nodeKinds.size >= 2 && nodeKinds.has("Literal"));
            termType = new ast.TermType({
              ...astAbstractTypeProperties,
              hasValue:
                hasValues.length === 1 ? Maybe.of(hasValues[0]) : Maybe.empty(),
              in: in_,
              nodeKinds,
            });
          }

          return currentValueNodeConstraints.defaultValue
            .map((defaultValue) => {
              switch (termType.kind) {
                case "BlankNode":
                  return Left(
                    new Error(
                      `${shape}: blank node identifier types cannot have default values`,
                    ),
                  );
              }

              if (
                hasValues.length === 1 &&
                !hasValues[0].equals(defaultValue)
              ) {
                return Left(
                  new Error(`${shape}: default value conflicts with has-value`),
                );
              }

              if (
                in_.length > 0 &&
                !in_.some((in_) => in_.equals(defaultValue))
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
        }),
    );
}
