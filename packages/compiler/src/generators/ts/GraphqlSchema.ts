import type { Logger } from "@rdfx/logger";
import { camelCase, trainCase } from "change-case";
import plur from "plur";
import type { ObjectDiscriminatedUnionType } from "./ObjectDiscriminatedUnionType.js";
import type { ObjectType } from "./ObjectType.js";
import type { Reusables } from "./Reusables.js";
import type { TsGenerator } from "./TsGenerator.js";
import { type Code, code } from "./ts-poet-wrapper.js";

export class GraphqlSchema {
  private readonly configuration: TsGenerator.Configuration;
  private readonly reusables: Reusables;
  private readonly namedObjectTypes: readonly ObjectType[];
  private readonly namedObjectDiscriminatedUnionTypes: readonly ObjectDiscriminatedUnionType[];

  constructor({
    configuration,
    namedObjectTypes,
    namedObjectDiscriminatedUnionTypes,
    reusables,
  }: {
    configuration: TsGenerator.Configuration;
    logger: Logger;
    namedObjectTypes: readonly ObjectType[];
    namedObjectDiscriminatedUnionTypes: readonly ObjectDiscriminatedUnionType[];
    reusables: Reusables;
  }) {
    this.configuration = configuration;
    this.namedObjectTypes = namedObjectTypes;
    this.namedObjectDiscriminatedUnionTypes =
      namedObjectDiscriminatedUnionTypes;
    this.reusables = reusables;
  }

  get declaration(): Code {
    return code`\
export const graphqlSchema = new ${this.reusables.imports.GraphQLSchema}({ query: ${this.graphqlQueryObjectType} });
`;
  }

  private get graphqlQueryObjectType(): Code {
    const syntheticNamePrefix = this.configuration.syntheticNamePrefix;

    return code`new ${this.reusables.imports.GraphQLObjectType}<null, { objectSets: ${syntheticNamePrefix}ObjectSets }>({ name: "Query", fields: ${[
      ...this.namedObjectTypes,
      ...this.namedObjectDiscriminatedUnionTypes,
    ].reduce(
      (fields, namedObjectType) => {
        const namedObjectTypeName = namedObjectType.name.unsafeCoerce();
        const singularNoun = camelCase(namedObjectTypeName);
        const namedObjectTypeNameParts =
          trainCase(namedObjectTypeName).split("-");
        let pluralNoun = camelCase(
          `${namedObjectTypeNameParts.slice(0, namedObjectTypeNameParts.length - 1).join("")}${plur(namedObjectTypeNameParts[namedObjectTypeNameParts.length - 1])}`,
          { prefixCharacters: syntheticNamePrefix },
        );
        if (pluralNoun === singularNoun) {
          // Happens with singular-s nouns like "series"
          pluralNoun = `${pluralNoun}s`;
        }

        fields[singularNoun] = {
          args: {
            identifier: {
              type: code`new ${this.reusables.imports.GraphQLNonNull}(${this.reusables.imports.GraphQLID})`,
            },
          },
          resolve: code`\
  async (_source, args: { identifier: string }, { objectSets }): Promise<${namedObjectType.expression}> => 
    (await ${this.reusables.imports.EitherAsync}<Error, ${namedObjectType.expression}>(async ({ liftEither }) => 
      liftEither(await objectSets.${namedObjectType.objectSetsPropertyName}.get(await liftEither(${namedObjectType.identifierTypeAlias}.parse(args.identifier))))
    )).unsafeCoerce()`,
          type: namedObjectType.graphqlType.expression,
        };

        fields[`${singularNoun}Identifiers`] = {
          args: {
            limit: {
              type: code`${this.reusables.imports.GraphQLInt}`,
            },
            offset: {
              type: code`${this.reusables.imports.GraphQLInt}`,
            },
          },
          resolve: code`\
   async (_source, args: { limit: number | null; offset: number | null; }, { objectSets }): Promise<readonly string[]> =>
    (await objectSets.${namedObjectType.objectSetsPropertyName}.listIdentifiers({ limit: args.limit !== null ? args.limit : undefined, offset: args.offset !== null ? args.offset : undefined })).unsafeCoerce().map(${this.reusables.imports.NTriplesIdentifier}.stringify)`,
          type: code`new ${this.reusables.imports.GraphQLNonNull}(new ${this.reusables.imports.GraphQLList}(${this.reusables.imports.GraphQLString}))`,
        };

        fields[pluralNoun] = {
          args: {
            identifiers: {
              type: code`new ${this.reusables.imports.GraphQLList}(new ${this.reusables.imports.GraphQLNonNull}(${this.reusables.imports.GraphQLID}))`,
            },
            limit: {
              type: code`${this.reusables.imports.GraphQLInt}`,
            },
            offset: {
              type: code`${this.reusables.imports.GraphQLInt}`,
            },
          },
          resolve: code`\
  async (_source, args: { identifiers: readonly string[] | null; limit: number | null; offset: number | null; }, { objectSets }): Promise<readonly ${namedObjectType.expression}[]> =>
  (await ${this.reusables.imports.EitherAsync}<Error, readonly ${namedObjectType.expression}[]>(async ({ liftEither }) => {
    let filter: ${namedObjectType.filterType} | undefined;
    if (args.identifiers) {
      const identifiers: ${namedObjectType.identifierTypeAlias}[] = [];
      for (const identifierArg of args.identifiers) {
        identifiers.push(await liftEither(${namedObjectType.identifierTypeAlias}.parse(identifierArg)));
      }
      filter = { ${syntheticNamePrefix}identifier: { in: identifiers } };
    }
    return await liftEither(await objectSets.${namedObjectType.objectSetsPropertyName}.list({ filter, limit: args.limit !== null ? args.limit : undefined, offset: args.offset !== null ? args.offset : undefined }));
  })).unsafeCoerce()`,
          type: code`new ${this.reusables.imports.GraphQLNonNull}(new ${this.reusables.imports.GraphQLList}(${namedObjectType.graphqlType.expression}))`,
        };

        fields[`${singularNoun}Count`] = {
          resolve: code`\
  async (_source, _args, { objectSets }): Promise<number> => (await objectSets.${namedObjectType.objectSetsPropertyName}.count()).unsafeCoerce()`,
          type: code`new ${this.reusables.imports.GraphQLNonNull}(${this.reusables.imports.GraphQLInt})`,
        };

        return fields;
      },
      {} as Record<string, object>,
    )} })`;
  }
}
