import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_RdfjsDatasetObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) => {
  const companionObjectType = code`\
{
  readonly filter: (filter: ObjectFilterT, value: ObjectT) => boolean;
  readonly fromRdfResource: ${snippets.FromRdfResourceFunction}<ObjectT>;
  readonly shaclTypes: readonly (readonly ${imports.NamedNode}[])[]
}`;
  const datasetType = code`${imports.DatasetCore} | (() => ${imports.DatasetCore})`;
  const graphType = code`Exclude<${imports.Quad_Graph}, ${imports.Variable}>`;
  const objectSetsType = `${syntheticNamePrefix}ObjectSets`;

  return conditionalOutput(
    `${syntheticNamePrefix}RdfjsDatasetObjectSet`,
    code`\
export class ${syntheticNamePrefix}RdfjsDatasetObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> extends ${snippets.AbstractSyncObjectSet}<ObjectT, ObjectFilterT, ObjectIdentifierT> {
  private readonly companionObjects: readonly ${companionObjectType}[];
  private readonly dataset: ${datasetType};
  private readonly graph: ${graphType} | undefined;
  private readonly objectSets: ${objectSetsType} | undefined;

  constructor(parameters: {
    companionObjects: readonly ${companionObjectType}[],
    dataset: ${datasetType},
    graph: ${graphType} | undefined,
    objectSets: ${objectSetsType} | undefined
  }) {
    super();
    this.companionObjects = parameters.companionObjects;
    this.dataset = parameters.dataset;
    this.graph = parameters.graph;
    this.objectSets = parameters.objectSets;
  }

  countSync(query?: Pick<${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT>, "filter">): ${imports.Either}<Error, number> {
    return this.listSync(query).map(objects => objects.length);
  }

  getSync(identifier: ObjectIdentifierT, options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, ObjectT> {
    return this.getManySync([identifier], options).map(objects => objects[0]);
  }

  getManySync(identifiers: readonly ObjectIdentifierT[], options?: { graph?: ${graphType}, preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, readonly ObjectT[]> {
    const fromRdfResourceOptions: Parameters<${snippets.FromRdfResourceFunction}<ObjectT>>[1] = { graph: options?.graph ?? this.graph, objectSets: this.objectSets, preferredLanguages: options?.preferredLanguages };
    const objects: ObjectT[] = [];
    const resourceSet = this.resourceSet(); // Access once, in case it's instantiated lazily
    for (const identifier of identifiers) {
      let objectEither: ${imports.Either}<Error, ObjectT> | undefined;
      for (const companionObject of this.companionObjects) {
        objectEither = companionObject.fromRdfResource(resourceSet.resource(identifier), fromRdfResourceOptions);
        if (objectEither.isRight()) {
          break;
        }
      }
      if (objectEither!.isLeft()) {
        return objectEither!;
      }
      objects.push(objectEither!.extract() as ObjectT);
    }
    return ${imports.Either}.of(objects);
  }

  listSync(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT>): ${imports.Either}<Error, readonly ObjectT[]> {
    const graph = query?.graph ?? this.graph;

    const limit = query?.limit ?? Number.MAX_SAFE_INTEGER;
    if (limit <= 0) { return ${imports.Right}([]); }

    let offset = query?.offset ?? 0;
    if (offset < 0) { offset = 0; }

    const fromRdfResourceOptions: Parameters<${snippets.FromRdfResourceFunction}<ObjectT>>[1] = { graph, objectSets: this.objectSets, preferredLanguages: query?.preferredLanguages };
    let resources: { companionObject: ${companionObjectType}, object?: ObjectT, resource: ${imports.Resource} }[];
    const resourceSet = this.resourceSet(); // Access once, in case it's instantiated lazily
    if (this.companionObjects.every(companionObject => companionObject.shaclTypes.length > 0 && companionObject.shaclTypes.every(shaclTypes => shaclTypes.length > 0))) {
      const identifierSet = new ${snippets.IdentifierSet}();
      resources = [];
      for (const companionObject of this.companionObjects) {
        for (const shaclTypes of companionObject.shaclTypes) {
          // Use the first SHACL type to find resources, then test whether the resources are instances of the secondary SHACL types.
          // shaclTypes is conjunctive.
          const primaryShaclType = shaclTypes[0];
          const secondaryShaclTypes = shaclTypes.slice(1);
          for (const resource of resourceSet.instancesOf(primaryShaclType, { graph })) {
            if (secondaryShaclTypes.every(shaclType => resource.isInstanceOf(shaclType))) {
              if (!identifierSet.has(resource.identifier)) {
                identifierSet.add(resource.identifier);
                resources.push({ companionObject, resource });
              }
            }
          }
        }
      }
    } else {
      const identifierSet = new ${snippets.IdentifierSet}();
      resources = [];
      for (const quad of resourceSet.dataset) {
        if (graph && !quad.graph.equals(graph)) {
          continue;
        }
      
        switch (quad.subject.termType) {
          case "BlankNode":
          case "NamedNode":
            break;
          default:
            continue;
        }

        if (identifierSet.has(quad.subject)) {
          continue;
        }
        identifierSet.add(quad.subject);
        // Eagerly eliminate the majority of resources that won't match the object types
        const resource = resourceSet.resource(quad.subject);
        for (const companionObject of this.companionObjects) {
          if (companionObject.fromRdfResource(resource, fromRdfResourceOptions).ifRight(object => {
            resources.push({ companionObject, object, resource });
          }).isRight()) {
            break;
          }
        }
      }
    }

    // Sort resources by identifier so limit and offset are deterministic
    resources.sort((left, right) => left.resource.identifier.value.localeCompare(right.resource.identifier.value));

    let objectI = 0;
    const objects: ObjectT[] = [];
    for (let { companionObject, object, resource } of resources) {
      if (!object) {
        const objectEither = companionObject.fromRdfResource(resource, fromRdfResourceOptions);
        if (objectEither.isLeft()) {
          return objectEither;
        }
        object = objectEither.extract() as ObjectT;
      }

      if (query?.filter && !companionObject.filter(query.filter, object)) {
        continue;
      }

      if (objectI++ >= offset) {
        objects.push(object);
        if (objects.length === limit) {
          return ${imports.Right}(objects);
        }
      }
    }
    return ${imports.Right}(objects);    
  }

  listIdentifiersSync(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT>): ${imports.Either}<Error, readonly ObjectIdentifierT[]> {
    return this.listSync(query).map(objects => objects.map(object => object.${syntheticNamePrefix}identifier()));
  }

  private resourceSet(): ${imports.ResourceSet} {
    return new ${imports.ResourceSet}({ dataFactory: ${imports.dataFactory}, dataset: typeof this.dataset === "function" ? this.dataset() : this.dataset });
  }
}`,
  );
};
