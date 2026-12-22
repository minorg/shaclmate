import type { Literal, NamedNode } from "@rdfjs/types";
import { NodeKind } from "@shaclmate/shacl-ast";
import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import type * as input from "../input/index.js";
import type { ShapesGraphToAstTransformer } from "../ShapesGraphToAstTransformer.js";
import type { CurrentConstraints } from "./CurrentConstraints.js";
import { defaultNodeShapeNodeKinds } from "./defaultNodeShapeNodeKinds.js";
import { isNodeShape } from "./isNodeShape.js";
import { isPropertyShape } from "./isPropertyShape.js";

const defaultPropertyShapeNodeKinds: ReadonlySet<NodeKind> = new Set([
  "BlankNode",
  "IRI",
  "Literal",
]);

export function shapeNodeKinds(
  this: ShapesGraphToAstTransformer,
  currentConstraints: CurrentConstraints,
  shape: input.UndiscriminatedShape,
  options?: {
    defaultNodeShapeNodeKinds: ReadonlySet<NodeKind>;
    defaultPropertyShapeNodeKinds?: ReadonlySet<NodeKind>;
  },
): Either<Error, ReadonlySet<NodeKind>> {
  currentConstraints.ensureTopShape(shape);

  const explicitNodeKinds = currentConstraints.nodeKinds.orDefault(new Set());

  // Consider constraints that dictate certain node kinds, like sh:datatype dictates a Literal nodeKind.
  const constraintExcludeNodeKinds = new Set<NodeKind>();
  const constraintIncludeNodeKinds = new Set<NodeKind>();

  const constraintRules: Record<
    string,
    {
      excludeNodeKinds?: readonly NodeKind[];
      includeNodeKinds?: readonly NodeKind[];
    }
  > = {
    "sh:class": currentConstraints.classes.isJust()
      ? { excludeNodeKinds: ["Literal"] } // sh:class values must be an IRI, but a shape with sh:class can have sh:nodeKind sh:BlankNodeOrIRI.
      : {},
    "sh:defaultValue": {
      includeNodeKinds: currentConstraints.defaultValue
        .map((value) => NodeKind.fromTermType(value.termType))
        .toList(),
    },
    "sh:hasValue": {
      includeNodeKinds: (currentConstraints.hasValues.extract() ?? []).flatMap(
        (value) => NodeKind.fromTermType(value.termType),
      ),
    },
    "sh:in": {
      includeNodeKinds: (
        currentConstraints.in.extract() ??
        ([] as readonly (Literal | NamedNode)[])
      ).map((in_) => NodeKind.fromTermType(in_.termType)),
    },
    "sh:node": {
      includeNodeKinds: shape.node
        .flatMap((node) => this.shapesGraph.nodeShape(node).toMaybe().toList())
        .flatMap((nodeShape) =>
          currentConstraints
            .push(nodeShape)
            .chain((currentConstraints) =>
              shapeNodeKinds.call(this, currentConstraints, nodeShape),
            )
            .toMaybe()
            .toList(),
        )
        .flatMap((nodeKinds) => [...nodeKinds]),
    },
    "shaclmate:resolve": {
      includeNodeKinds: (isPropertyShape(shape) ? shape.resolve : Maybe.empty())
        .chain((resolve) => this.shapesGraph.nodeShape(resolve).toMaybe())
        .chain((nodeShape) =>
          currentConstraints
            .push(nodeShape)
            .chain((currentConstraints) =>
              shapeNodeKinds.call(this, currentConstraints, nodeShape),
            )
            .toMaybe(),
        )
        .map((nodeKinds) => [...nodeKinds])
        .orDefault([]),
    },
  };

  for (const constraint of [
    "datatype",
    "languageIn",
    "maxExclusive",
    "maxInclusive",
    "maxLength",
    "minExclusive",
    "minInclusive",
    "minLength",
    "patterns",
    "uniqueLang",
  ] as const) {
    if (currentConstraints[constraint].isJust()) {
      constraintRules[constraint] = {
        includeNodeKinds: ["Literal"],
      };
    }
  }

  for (const [
    constraint,
    { excludeNodeKinds, includeNodeKinds },
  ] of Object.entries(constraintRules)) {
    for (const excludeNodeKind of excludeNodeKinds ?? []) {
      if (
        explicitNodeKinds.size > 0 &&
        explicitNodeKinds.has(excludeNodeKind)
      ) {
        return Left(
          new Error(
            `${shape} has ${constraint} that conflicts with sh:nodeKind`,
          ),
        );
      }

      constraintExcludeNodeKinds.add(excludeNodeKind);
    }

    for (const includeNodeKind of includeNodeKinds ?? []) {
      if (
        explicitNodeKinds.size > 0 &&
        !explicitNodeKinds.has(includeNodeKind)
      ) {
        return Left(
          new Error(
            `${shape} has ${constraint} that conflicts with sh:nodeKind`,
          ),
        );
      }

      constraintIncludeNodeKinds.add(includeNodeKind);
    }
  }

  if (explicitNodeKinds.size > 0) {
    return Either.of(explicitNodeKinds);
  }

  // There were no explicit sh:nodeKind, try to infer the shape's node kind from the node kinds excluded and included by constraints
  const constraintNodeKinds = new Set<NodeKind>();
  if (constraintIncludeNodeKinds.size > 0) {
    // If constraints dictated/included certain node kinds be included. Add those to the set.
    for (const constraintIncludeNodeKind of constraintIncludeNodeKinds) {
      constraintNodeKinds.add(constraintIncludeNodeKind);
    }
    // Check whether other constraints' excluded node kinds conflict.
    if (constraintExcludeNodeKinds.size > 0) {
      for (const constraintExcludeNodeKind of constraintExcludeNodeKinds) {
        if (constraintIncludeNodeKinds.has(constraintExcludeNodeKind)) {
          return Left(
            new Error(
              `${shape} has constraints with conflicting exclude/include node kinds`,
            ),
          );
        }
      }
    }
  } else if (constraintExcludeNodeKinds.size > 0) {
    // No constraint dictated that certain node kinds be included, but some constraint dictated that certain node kinds be excluded.
    // Start with all node kinds and exclude.
    constraintNodeKinds.add("BlankNode");
    constraintNodeKinds.add("IRI");
    constraintNodeKinds.add("Literal");
    for (const constraintExcludeNodeKind of constraintExcludeNodeKinds) {
      constraintNodeKinds.delete(constraintExcludeNodeKind);
    }
  }
  if (constraintNodeKinds.size > 0) {
    return Either.of(constraintNodeKinds);
  }

  if (isNodeShape(shape)) {
    return Either.of(
      options?.defaultNodeShapeNodeKinds ?? defaultNodeShapeNodeKinds,
    );
  }

  invariant(isPropertyShape(shape));
  if (shape.path.termType === "InversePath") {
    // Inverse paths can only have blank nodes and IRIs as values, because the value is the subject of a triple.
    return Either.of(new Set(["BlankNode", "IRI"]));
  }

  return Either.of(defaultPropertyShapeNodeKinds);
}
