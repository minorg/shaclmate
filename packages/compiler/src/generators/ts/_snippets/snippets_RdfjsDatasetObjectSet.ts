import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_RdfjsDatasetObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}RdfjsDatasetObjectSet`,
    code`\
class ${syntheticNamePrefix}RdfjsDatasetObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> extends ${snippets.SyncObjectSet}<ObjectT, ObjectFilterT, ObjectIdentifierT> {
  private readonly graph: Exclude<${imports.Quad_Graph}, ${imports.Variable}> | undefined;

  constructor(
    private readonly companionObjects: readonly {
      readonly filter: (filter: ObjectFilterT, value: ObjectT) => boolean;
      readonly fromRdfResource: ${snippets.FromRdfResourceFunction}<ObjectT>;
      readonly shaclTypes: readonly (readonly ${imports.NamedNode}[])[]
    }[],
    private readonly dataset: ${imports.DatasetCore} | (() => ${imports.DatasetCore}),
    options?: { graph?: Exclude<${imports.Quad_Graph}, ${imports.Variable}> }
  ) {
    this.graph = options?.graph;
  }

  countSync(query?: Pick<${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>, "filter">): ${imports.Either}<Error, number> {
    return this.listSync(query).map(objects => objects.length);
  }

  getSync(identifier: ObjectIdentifierT, options?: { preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, ObjectT> {
    return this.listSync({ identifiers: [identifier], preferredLanguages: options?.preferredLanguages }).map(objects => objects[0]);
  }

  listSync(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): ${imports.Either}<Error, readonly ObjectT[]> {
    const graph = query?.graph ?? this.#graph;

    const limit = query?.limit ?? Number.MAX_SAFE_INTEGER;
    if (limit <= 0) { return ${imports.Right}([]); }

    let offset = query?.offset ?? 0;
    if (offset < 0) { offset = 0; }

    const fromRdfResourceOptions: Parameters<${snippets.FromRdfResourceFunction}<ObjectT>>[1] = { graph, objectSet: this, preferredLanguages: query?.preferredLanguages };

    let resources: { companionObject?: (typeof companionObjects)[number], object?: ObjectT, resource: ${imports.Resource} }[];
    const resourceSet = this.${syntheticNamePrefix}resourceSet(); // Access once, in case it's instantiated lazily
    let sortResources: boolean;
    if (query?.identifiers) {
      resources = query.identifiers.map(identifier => ({ resource: resourceSet.resource(identifier) }));
      sortResources = false;
    } else if (companionObjects.every(companionObject => companionObject.shaclTypes.length > 0 && companionObject.shaclTypes.every(shaclTypes => shaclTypes.length > 0))) {
      const identifierSet = new ${snippets.IdentifierSet}();
      resources = [];
      sortResources = true;
      for (const companionObject of companionObjects) {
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
      sortResources = true;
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
        for (const companionObject of companionObjects) {
          if (companionObject.fromRdfResource(resource, fromRdfResourceOptions).ifRight(object => {
            resources.push({ companionObject, object, resource });
          }).isRight()) {
            break;
          }
        }
      }
    }

    if (sortResources) {
      // Sort resources by identifier so limit and offset are deterministic
      resources.sort((left, right) => left.resource.identifier.value.localeCompare(right.resource.identifier.value));
    }

    let objectI = 0;
    const objects: ObjectT[] = [];
    for (let { companionObject, object, resource } of resources) {
      if (!object) {
        let objectEither: ${imports.Either}<Error, ObjectT>;
        if (companionObject) {
          objectEither = companionObject.fromRdfResource(resource, fromRdfResourceOptions);
        } else {
          objectEither = ${imports.Left}(new Error("no object types"));
          for (const tryCompanionObject of companionObjects) {
            objectEither = tryCompanionObject.fromRdfResource(resource, fromRdfResourceOptions);
            if (objectEither.isRight()) {
              companionObject = tryCompanionObject;
              break;
            }
          }
        }
        if (objectEither.isLeft()) {
          return objectEither;
        }
        object = objectEither.unsafeCoerce();
      }
      if (!companionObject) {
        throw new Error("companionObject should be set here");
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

  listIdentifiersSync(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): ${imports.Either}<Error, readonly ObjectIdentifierT[]> {
    return this.listSync(query).map(objects => objects.map(object => object.${syntheticNamePrefix}identifier()));
  }
}`,
  );
