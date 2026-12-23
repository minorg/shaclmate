import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_SparqlObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) => {
  const companionObjectType = code`\
{
  readonly focusSparqlWherePatterns: ${snippets.FocusSparqlWherePatternsFunction}<ObjectFilterT>;
  readonly fromRdfResource: ${snippets.FromRdfResourceFunction}<ObjectT>;
  readonly sparqlConstructQueryString: (parameters: { filter?: ObjectFilterT; subject: ${imports.NamedNode} | ${imports.Variable}; } & Omit<${imports.sparqljs}.ConstructQuery, "prefixes" | "queryType" | "type"> & ${imports.sparqljs}.GeneratorOptions) => string;
}`;
  const graphType = code`Exclude<${imports.Quad_Graph}, ${imports.Variable}>`;
  const objectSetsType = `${syntheticNamePrefix}ObjectSets`;
  const queryType = `${syntheticNamePrefix}SparqlObjectSet.Query<ObjectFilterT>`;

  return conditionalOutput(
    `${syntheticNamePrefix}SparqlObjectSet`,
    code`\
export class ${syntheticNamePrefix}SparqlObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> implements ${snippets.ObjectSet}<ObjectT, ObjectFilterT, ObjectIdentifierT> {
  private static readonly countVariable = ${imports.dataFactory}.variable!("count");
  private static readonly objectVariable = ${imports.dataFactory}.variable!("object");
  private static readonly sparqlGenerator = new ${imports.sparqljs}.Generator();
  private readonly companionObject: ${companionObjectType};
  private readonly graph: ${graphType} | undefined;
  private readonly objectSets: ${objectSetsType} | undefined;
  private readonly sparqlClient: ${snippets.SparqlQueryClient};

  constructor(parameters: {
    companionObject: ${companionObjectType},
    graph: ${graphType} | undefined,
    objectSets: ${objectSetsType} | undefined,
    sparqlClient: ${snippets.SparqlQueryClient}
  }) {
    this.companionObject = parameters.companionObject;
    this.graph = parameters.graph;
    this.objectSets = parameters.objectSets;
    this.sparqlClient = parameters.sparqlClient;
  }

  async count(query?: Pick<${queryType}, "filter">): Promise<${imports.Either}<Error, number>> {
    const wherePatterns = this.wherePatterns(query);
    if (wherePatterns.length === 0) {
      return ${imports.Left}(new Error("no SPARQL WHERE patterns for count"));
    }

    const selectQueryString = \
      ${syntheticNamePrefix}SparqlObjectSet.sparqlGenerator.stringify({
        prefixes: {},
        queryType: "SELECT",
        type: "query",
        variables: [
          {
            expression: {
              aggregation: "COUNT",
              distinct: true,
              expression: ${syntheticNamePrefix}SparqlObjectSet.objectVariable,
              type: "aggregate",
            },
            variable: ${syntheticNamePrefix}SparqlObjectSet.countVariable,
          },
        ],
        where: wherePatterns.concat()
      });

    return ${imports.EitherAsync}(async ({ liftEither }) =>
      liftEither(
        this.mapBindingsToCount(
          await this.sparqlClient.queryBindings(selectQueryString),
          ${syntheticNamePrefix}SparqlObjectSet.countVariable.value,
        ),
      ),
    );
  }

  async get(identifier: ObjectIdentifierT, options?: { preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, ObjectT>> {
    return (await this.getMany([identifier], options)).map(objects => objects[0]);
  }

  async getMany(identifiers: readonly ObjectIdentifierT[], options?: { preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, readonly ObjectT[]>> {
    return ${imports.EitherAsync}(async ({ liftEither }) => {
      const constructQueryString = this.companionObject.sparqlConstructQueryString({
        subject: ${syntheticNamePrefix}SparqlObjectSet.objectVariable,
        where: [{
          type: "values" as const,
          values: identifiers.map((identifier) => {
            const valuePatternRow: ${imports.sparqljs}.ValuePatternRow = {};
            valuePatternRow["?object"] = identifier as ${imports.NamedNode};
            return valuePatternRow;
          }),
        }]
      });

      const quads = await this.sparqlClient.queryQuads(constructQueryString);

      const dataset = ${imports.datasetFactory}.dataset(quads.concat());
      const objects: ObjectT[] = [];
      for (const identifier of identifiers) {
        objects.push(await liftEither(this.companionObject.fromRdfResource(new ${imports.Resource}({ dataFactory: ${imports.dataFactory}, dataset: dataset, identifier: identifier as ${imports.NamedNode} }), { objectSets: this.objectSets, preferredLanguages: options?.preferredLanguages })));
      }
      return objects;
    });
  }

  async list(query?: ${queryType}): Promise<${imports.Either}<Error, readonly ObjectT[]>> {
    return ${imports.EitherAsync}(async ({ liftEither }) =>
      await liftEither(await this.getMany(await liftEither(await this.listIdentifiers(query)), { preferredLanguages: query?.preferredLanguages }))
    );
  }

  async listIdentifiers(query?: ${queryType}): Promise<${imports.Either}<Error, readonly ObjectIdentifierT[]>> {
    const limit = query?.limit ?? Number.MAX_SAFE_INTEGER;
    if (limit <= 0) {
      return ${imports.Right}([]);
    }

    let offset = query?.offset ?? 0;
    if (offset < 0) {
      offset = 0;
    }

    const wherePatterns = this.wherePatterns(query);
    if (wherePatterns.length === 0) {
      return ${imports.Left}(new Error("no SPARQL WHERE patterns for identifiers"));
    }

    const selectQueryString = \
      ${syntheticNamePrefix}SparqlObjectSet.sparqlGenerator.stringify({
        distinct: true,
        limit: limit < Number.MAX_SAFE_INTEGER ? limit : undefined,
        offset,
        order: query?.order ? query.order(${syntheticNamePrefix}SparqlObjectSet.objectVariable).concat() : [{ expression: ${syntheticNamePrefix}SparqlObjectSet.objectVariable }],
        prefixes: {},
        queryType: "SELECT",
        type: "query",
        variables: [${syntheticNamePrefix}SparqlObjectSet.objectVariable],
        where: wherePatterns.concat()
      });
      
    return ${imports.EitherAsync}(async () =>
      this.mapBindingsToIdentifiers(
        await this.sparqlClient.queryBindings(selectQueryString),
        ${syntheticNamePrefix}SparqlObjectSet.objectVariable.value,
      ) as readonly ObjectIdentifierT[],
    );  
  }

  private mapBindingsToCount(bindings: readonly Record<string, ${snippets.Term}>[], variable: string): ${imports.Either}<Error, number> {
    if (bindings.length === 0) {
      return ${imports.Left}(new Error("empty result rows"));
    }
    if (bindings.length > 1) {
      return ${imports.Left}(new Error("more than one result row"));
    }
    const count = bindings[0][variable];
    if (count === undefined) {
      return ${imports.Left}(new Error("no 'count' variable in result row"));
    }
    if (count.termType !== "Literal") {
      return ${imports.Left}(new Error("'count' variable is not a Literal"));
    }
    const parsedCount = Number.parseInt(count.value, 10);
    if (Number.isNaN(parsedCount)) {
      return ${imports.Left}(new Error("'count' variable is NaN"));
    }
    return ${imports.Right}(parsedCount);
  }

  private mapBindingsToIdentifiers(bindings: readonly Record<string, ${snippets.Term}>[], variable: string): readonly ${imports.NamedNode}[] {
    const identifiers: ${imports.NamedNode}[] = [];
    for (const bindings_ of bindings) {
      const identifier = bindings_[variable];
      if (
        identifier !== undefined &&
        identifier.termType === "NamedNode"
      ) {
        identifiers.push(identifier);
      }
    }
    return identifiers;
  }

  private wherePatterns(query?: ${queryType}): readonly ${imports.sparqljs}.Pattern[] {
    // Patterns should be most to least specific.
    let patterns: ${imports.sparqljs}.Pattern[] = [];

    if (query?.where) {
      patterns = patterns.concat(query.where(${syntheticNamePrefix}SparqlObjectSet.objectVariable));
    }

    patterns = patterns.concat(this.companionObject.focusSparqlWherePatterns({ filter: query?.filter, focusIdentifier: ${syntheticNamePrefix}SparqlObjectSet.objectVariable, ignoreRdfType: false, preferredLanguages: query?.preferredLanguages, variablePrefix: ${syntheticNamePrefix}SparqlObjectSet.objectVariable.value }));

    patterns = ${snippets.normalizeSparqlWherePatterns}(patterns).concat();

    const graph = query?.graph ?? this.graph;
    if (graph) {
      switch (graph.termType) {
        case "DefaultGraph":
          return patterns; // Patterns without a GRAPH pattern around them query the default graph
        case "NamedNode":
          return [{ name: graph, patterns, type: "graph" }];
      }
    }
    // Union of all graphs: { ... patterns covering default graph ... } UNION { GRAPH ?g { ... patterns covering named graphs ... } }
    return [{ patterns: [{ patterns, type: "group" }, { name: ${imports.dataFactory}.variable!("g"), patterns, type: "graph" }], type: "union" }];
  }
}
  
export namespace ${syntheticNamePrefix}SparqlObjectSet {
  export type Query<ObjectFilterT> = \
    ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT> & 
      {
        readonly order?: (objectVariable: ${imports.Variable}) => readonly ${imports.sparqljs}.Ordering[];
        readonly where?: (objectVariable: ${imports.Variable}) => readonly ${imports.sparqljs}.Pattern[]
      };
}`,
  );
};
