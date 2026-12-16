import { Memoize } from "typescript-memoize";
import { AbstractObjectSetType } from "./AbstractObjectSetType.js";
import type { ObjectDiscriminatedUnionType } from "./ObjectDiscriminatedUnionType.js";
import type { ObjectIntersectionType } from "./ObjectIntersectionType.js";
import type { ObjectType } from "./ObjectType.js";
import { arrayOf, type Code, code, joinCode } from "./ts-poet-wrapper.js";

export class RdfjsDatasetObjectSetType extends AbstractObjectSetType {
  @Memoize()
  get declaration(): Code {
    const syntheticNamePrefix = this.configuration.syntheticNamePrefix;

    const parameters = {
      query: `query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>`,
    };

    return code`\
export class ${syntheticNamePrefix}RdfjsDatasetObjectSet implements ${syntheticNamePrefix}ObjectSet {
  readonly #dataset: ${this.reusables.imports.DatasetCore} | (() => ${this.reusables.imports.DatasetCore});
  readonly #graph?: Exclude<${this.reusables.imports.Quad_Graph}, ${this.reusables.imports.Variable}>;

  constructor(dataset: ${this.reusables.imports.DatasetCore} | (() => ${this.reusables.imports.DatasetCore}), options?: { graph?: Exclude<${this.reusables.imports.Quad_Graph}, ${this.reusables.imports.Variable}> }) {
    this.#dataset = dataset;
    this.#graph = options?.graph;
  }

  protected ${syntheticNamePrefix}dataset(): DatasetCore {
    if (typeof this.#dataset === "object") {
      return this.#dataset;
    }
    return this.#dataset();
  }

  protected ${syntheticNamePrefix}resourceSet(): ${this.reusables.imports.ResourceSet} {
    return new ${this.reusables.imports.ResourceSet}({ dataFactory: ${this.reusables.imports.dataFactory}, dataset: this.${syntheticNamePrefix}dataset() });
  }

  ${joinCode(
    [
      ...this.namedObjectTypes.flatMap((namedObjectType): readonly Code[] => {
        const methodSignatures = this.methodSignatures(namedObjectType);

        const delegatingMethods: Code[] = [
          // object
          code`\
async ${methodSignatures.object.name}(${methodSignatures.object.parameters}): ${methodSignatures.object.asyncReturnType} {
  return this.${methodSignatures.object.name}Sync(identifier, options);
}`,
          // objectSync
          code`\
${methodSignatures.object.name}Sync(${methodSignatures.object.parameters}): ${methodSignatures.object.syncReturnType} {
  return this.${methodSignatures.objects.name}Sync({ identifiers: [identifier], preferredLanguages: options?.preferredLanguages }).map(objects => objects[0]);
}`,

          // objectCount
          code`\
async ${methodSignatures.objectCount.name}(${methodSignatures.objectCount.parameters}): ${methodSignatures.objectCount.asyncReturnType} {
  return this.${methodSignatures.objectCount.name}Sync(query);
}`,
          // objectCountSync
          code`\
${methodSignatures.objectCount.name}Sync(${methodSignatures.objectCount.parameters}): ${methodSignatures.objectCount.syncReturnType} {
  return this.${methodSignatures.objects.name}Sync(query).map(objects => objects.length);
}`,

          // objectIdentifiers
          code`\
async ${methodSignatures.objectIdentifiers.name}(${methodSignatures.objectIdentifiers.parameters}): ${methodSignatures.objectIdentifiers.asyncReturnType} {
  return this.${methodSignatures.objectIdentifiers.name}Sync(query);
}`,
          // objectIdentifiersSync
          code`\
${methodSignatures.objectIdentifiers.name}Sync(${methodSignatures.objectIdentifiers.parameters}): ${methodSignatures.objectIdentifiers.syncReturnType} {
  return this.${methodSignatures.objects.name}Sync(query).map(objects => objects.map(object => object.${syntheticNamePrefix}identifier()));
}`,

          // objects
          code`\
async ${methodSignatures.objects.name}(${methodSignatures.objects.parameters}): ${methodSignatures.objects.asyncReturnType} {
  return this.${methodSignatures.objects.name}Sync(query);
}`,
          // objectsSync has per-object type logic, not just forwarding
        ];

        switch (namedObjectType.kind) {
          case "Object":
          case "ObjectIntersection": {
            const runtimeObjectType = {
              filter: namedObjectType.filterFunction.annotatedUsage,
              fromRdfResource: code`${namedObjectType.expression}.fromRdfResource`,
              shaclTypes:
                namedObjectType.shaclTypesExpression.orDefault(code`[]`),
            };

            return delegatingMethods.concat(code`\
${methodSignatures.objects.name}Sync(${methodSignatures.objects.parameters}): ${methodSignatures.objects.syncReturnType} {
  return this.#objectsSync<${namedObjectType.discriminatedType.unsafeCoerce().expression}, ${namedObjectType.filterType}, ${namedObjectType.identifierTypeAlias}>(${runtimeObjectType}, query);
}`);
          }

          case "ObjectDiscriminatedUnion": {
            /**
             * Recursively flatten the object discriminated unions members into an array of arrays of SHACL types.
             */
            function shaclTypesExpressions(
              memberObjectType:
                | ObjectDiscriminatedUnionType
                | ObjectIntersectionType
                | ObjectType,
            ): readonly Code[] {
              switch (memberObjectType.kind) {
                case "Object":
                case "ObjectIntersection":
                  return [
                    memberObjectType.shaclTypesExpression.orDefault(code`[]`),
                  ];
                case "ObjectDiscriminatedUnion":
                  return memberObjectType.members.flatMap((member) =>
                    shaclTypesExpressions(member.type),
                  );
              }
            }
            return delegatingMethods.concat(code`\
${methodSignatures.objects.name}Sync(${methodSignatures.objects.parameters}): ${methodSignatures.objects.syncReturnType} {
  return this.#objectDiscriminatedUnionsSync<${namedObjectType.expression}, ${namedObjectType.filterType}, ${namedObjectType.identifierTypeAlias}>(
    ${arrayOf(
      ...namedObjectType.members.map((member) => ({
        filter: namedObjectType.filterFunction.annotatedUsage,
        fromRdfResource: code`${namedObjectType.expression}.fromRdfResource`,
        shaclTypes: code`${arrayOf(...shaclTypesExpressions(member.type))}`,
      })),
    )},
    query
  );
}`);
          }

          default:
            namedObjectType satisfies never;
            return [];
        }
      }),

      ...(this.namedObjectTypes.some(
        (namedObjectType) =>
          namedObjectType.kind === "Object" ||
          namedObjectType.kind === "ObjectIntersection",
      )
        ? [
            code`\
#objectsSync<${this.typeParameters.ObjectT}, ${this.typeParameters.ObjectFilterT}, ${this.typeParameters.ObjectIdentifierT}>(
  namedObjectType: { 
    readonly filter: (filter: ObjectFilterT, value: ObjectT) => boolean;
    readonly fromRdfResource: ${this.reusables.snippets.FromRdfResourceFunction}<ObjectT>;
    readonly shaclTypes: readonly ${this.reusables.imports.NamedNode}[],
  },
  ${parameters.query}
): ${this.reusables.imports.Either}<Error, readonly ObjectT[]> {
  const graph = query?.graph ?? this.#graph;

  const limit = query?.limit ?? Number.MAX_SAFE_INTEGER;
  if (limit <= 0) { return ${this.reusables.imports.Right}([]); }

  let offset = query?.offset ?? 0;
  if (offset < 0) { offset = 0; }

  const fromRdfResourceOptions: Parameters<${this.reusables.snippets.FromRdfResourceFunction}<ObjectT>>[1] = { graph, objectSet: this, preferredLanguages: query?.preferredLanguages };

  let resources: { object?: ObjectT, resource: ${this.reusables.imports.Resource} }[];
  const resourceSet = this.${syntheticNamePrefix}resourceSet(); // Access once, in case it's instantiated lazily
  let sortResources: boolean;
  if (query?.identifiers) {
    resources = query.identifiers.map(identifier => ({ resource: resourceSet.resource(identifier) }));
    sortResources = false;
  } else if (namedObjectType.shaclTypes.length > 0) {
    const identifierSet = new ${this.reusables.snippets.IdentifierSet}();
    resources = [];
    sortResources = true;
    // Use the first SHACL type to find resources, then test whether the resources are instances of the secondary SHACL types.
    // shaclTypes is conjunctive.
    const primaryShaclType = namedObjectType.shaclTypes[0];
    const secondaryShaclTypes = namedObjectType.shaclTypes.slice(1);
    for (const resource of resourceSet.instancesOf(primaryShaclType, { graph })) {
      if (secondaryShaclTypes.every(shaclType => resource.isInstanceOf(shaclType))) {
        if (!identifierSet.has(resource.identifier)) {
          identifierSet.add(resource.identifier);
          resources.push({ resource });
        }
      }
    }
  } else {
    const identifierSet = new ${this.reusables.snippets.IdentifierSet}();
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
      const resource = resourceSet.resource(quad.subject);
      // Eagerly eliminate the majority of resources that won't match the object type
      namedObjectType.fromRdfResource(resource, fromRdfResourceOptions).ifRight(object => {
        resources.push({ object, resource });
      });
    }
  }

  if (sortResources) {
    // Sort resources by identifier so limit and offset are deterministic
    resources.sort((left, right) => left.resource.identifier.value.localeCompare(right.resource.identifier.value));
  }

  let objectI = 0;
  const objects: ObjectT[] = [];
  for (let { object, resource } of resources) {
    if (!object) {
      const objectEither = namedObjectType.fromRdfResource(resource, fromRdfResourceOptions);
      if (objectEither.isLeft()) {
        return objectEither;
      }
      object = objectEither.unsafeCoerce();
    }

    if (query?.filter && !namedObjectType.filter(query.filter, object)) {
      continue;
    }

    if (objectI++ >= offset) {
      objects.push(object);
      if (objects.length === limit) {
        return ${this.reusables.imports.Right}(objects);
      }
    }
  }
  return ${this.reusables.imports.Right}(objects);
}`,
          ]
        : []),

      ...(this.namedObjectTypes.some(
        (namedObjectType) =>
          namedObjectType.kind === "ObjectDiscriminatedUnion",
      )
        ? [
            code`\
#objectDiscriminatedUnionsSync<${this.typeParameters.ObjectT}, ${this.typeParameters.ObjectFilterT}, ${this.typeParameters.ObjectIdentifierT}>(
  namedObjectTypes: readonly {
    readonly filter: (filter: ObjectFilterT, value: ObjectT) => boolean;
    readonly fromRdfResource: ${this.reusables.snippets.FromRdfResourceFunction}<ObjectT>;
    readonly shaclTypes: readonly (readonly ${this.reusables.imports.NamedNode}[])[]
  }[],
  ${parameters.query}
): ${this.reusables.imports.Either}<Error, readonly ObjectT[]> {
  const graph = query?.graph ?? this.#graph;

  const limit = query?.limit ?? Number.MAX_SAFE_INTEGER;
  if (limit <= 0) { return ${this.reusables.imports.Right}([]); }

  let offset = query?.offset ?? 0;
  if (offset < 0) { offset = 0; }

  const fromRdfResourceOptions: Parameters<${this.reusables.snippets.FromRdfResourceFunction}<ObjectT>>[1] = { graph, objectSet: this, preferredLanguages: query?.preferredLanguages };

  let resources: { object?: ObjectT, namedObjectType?: (typeof namedObjectTypes)[number], resource: ${this.reusables.imports.Resource} }[];
  const resourceSet = this.${syntheticNamePrefix}resourceSet(); // Access once, in case it's instantiated lazily
  let sortResources: boolean;
  if (query?.identifiers) {
    resources = query.identifiers.map(identifier => ({ resource: resourceSet.resource(identifier) }));
    sortResources = false;
  } else if (namedObjectTypes.every(namedObjectType => namedObjectType.shaclTypes.length > 0 && namedObjectType.shaclTypes.every(shaclTypes => shaclTypes.length > 0))) {
    const identifierSet = new ${this.reusables.snippets.IdentifierSet}();
    resources = [];
    sortResources = true;
    for (const namedObjectType of namedObjectTypes) {
      for (const shaclTypes of namedObjectType.shaclTypes) {
        // Use the first SHACL type to find resources, then test whether the resources are instances of the secondary SHACL types.
        // shaclTypes is conjunctive.
        const primaryShaclType = shaclTypes[0];
        const secondaryShaclTypes = shaclTypes.slice(1);
        for (const resource of resourceSet.instancesOf(primaryShaclType, { graph })) {
          if (secondaryShaclTypes.every(shaclType => resource.isInstanceOf(shaclType))) {
            if (!identifierSet.has(resource.identifier)) {
              identifierSet.add(resource.identifier);
              resources.push({ namedObjectType, resource });
            }
          }
        }
      }
    }
  } else {
    const identifierSet = new ${this.reusables.snippets.IdentifierSet}();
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
      for (const namedObjectType of namedObjectTypes) {
        if (namedObjectType.fromRdfResource(resource, fromRdfResourceOptions).ifRight(object => {
          resources.push({ object, namedObjectType, resource });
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
  for (let { object, namedObjectType, resource } of resources) {
    if (!object) {
      let objectEither: ${this.reusables.imports.Either}<Error, ObjectT>;
      if (namedObjectType) {
        objectEither = namedObjectType.fromRdfResource(resource, fromRdfResourceOptions);
      } else {
        objectEither = ${this.reusables.imports.Left}(new Error("no object types"));
        for (const tryObjectType of namedObjectTypes) {
          objectEither = tryObjectType.fromRdfResource(resource, fromRdfResourceOptions);
          if (objectEither.isRight()) {
            namedObjectType = tryObjectType;
            break;
          }
        }
      }
      if (objectEither.isLeft()) {
        return objectEither;
      }
      object = objectEither.unsafeCoerce();
    }
    if (!namedObjectType) {
      throw new Error("namedObjectType should be set here");
    }

    if (query?.filter && !namedObjectType.filter(query.filter, object)) {
      continue;
    }

    if (objectI++ >= offset) {
      objects.push(object);
      if (objects.length === limit) {
        return ${this.reusables.imports.Right}(objects);
      }
    }
  }
  return ${this.reusables.imports.Right}(objects);
}`,
          ]
        : []),
    ],
    { on: "\n\n" },
  )}
}`;
  }
}
