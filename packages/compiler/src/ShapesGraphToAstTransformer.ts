import type { BlankNode, NamedNode } from "@rdfjs/types";
import { TermMap } from "@rdfx/collection";
import type { Logger } from "@rdfx/logger";
import { Either, Left } from "purify-ts";
import { CurrentValueNodeConstraints } from "./_ShapesGraphToAstTransformer/CurrentValueNodeConstraints.js";
import { transformService } from "./_ShapesGraphToAstTransformer/transformService.js";
import { transformShapeToAstType } from "./_ShapesGraphToAstTransformer/transformShapeToAstType.js";
import type * as ast from "./ast/index.js";
import type * as input from "./input/index.js";

export class ShapesGraphToAstTransformer {
  // Members are protected so they're accessible to functions in other files
  protected readonly cachedAstTypesByShapeIdentifier: TermMap<
    BlankNode | NamedNode,
    ast.Type
  > = new TermMap();
  protected readonly syntheticAstStructTypes: ast.StructType[] = [];
  protected readonly logger: Logger;
  protected readonly shapesGraph: input.ShapesGraph;

  constructor({
    logger,
    shapesGraph,
  }: {
    logger: Logger;
    shapesGraph: input.ShapesGraph;
  }) {
    this.logger = logger;
    this.shapesGraph = shapesGraph;
  }

  transform(): Either<Error, ast.Ast> {
    const astNamedTypes = new Map<string, ast.Ast["namedTypes"][number]>();

    for (const nodeShape of this.shapesGraph.nodeShapes) {
      if (nodeShape.$identifier().termType !== "NamedNode") {
        continue;
      }

      if (nodeShape.ignore) {
        continue;
      }

      const nodeShapeAstTypeEither = transformShapeToAstType.call(
        this,
        CurrentValueNodeConstraints.empty, // Start from an empty CurrentValueNodeConstraints per named node shape
        nodeShape,
      );
      if (nodeShapeAstTypeEither.isLeft()) {
        return nodeShapeAstTypeEither;
      }

      const nodeShapeAstType = nodeShapeAstTypeEither.unsafeCoerce();

      const nodeShapeAstTypeName = nodeShapeAstType.name.extract();
      if (nodeShapeAstTypeName) {
        if (astNamedTypes.has(nodeShapeAstTypeName)) {
          return Left(
            new Error(
              `${nodeShape}: duplicate type name: ${nodeShapeAstTypeName}`,
            ),
          );
        }
        astNamedTypes.set(nodeShapeAstTypeName, nodeShapeAstType);
      }
    }

    const astServices: ast.Service[] = [];
    for (const inputService of this.shapesGraph.services) {
      const astServiceEither = transformService.call(this, inputService);
      if (astServiceEither.isLeft()) {
        return astServiceEither;
      }
      astServices.push(astServiceEither.extract() as ast.Service);
    }

    return Either.of({
      lazyTypesCount: [...this.cachedAstTypesByShapeIdentifier.values()].reduce(
        (acc, astType) => {
          switch (astType.kind) {
            case "Lazy":
            case "LazyOption":
            case "LazySet":
              return acc + 1;
            default:
              return acc;
          }
        },
        0,
      ),
      namedTypes: [...astNamedTypes.values()].concat(
        this.syntheticAstStructTypes,
      ),
      services: astServices,
    });
  }
}
