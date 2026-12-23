import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_AbstractSyncObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) => {
  const graphType = code`Exclude<${imports.Quad_Graph}, ${imports.Variable}>`;
  const queryType = `${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT>`;

  return conditionalOutput(
    `${syntheticNamePrefix}AbstractSyncObjectSet`,
    code`\
abstract class ${syntheticNamePrefix}AbstractSyncObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> implements ${snippets.ObjectSet}<ObjectT, ObjectFilterT, ObjectIdentifierT> {
  async count(query?: Pick<${queryType}, "filter">): Promise<${imports.Either}<Error, number>> {
    return this.countSync(query);
  }

  abstract countSync(query?: Pick<${queryType}, "filter">): ${imports.Either}<Error, number>;

  async get(identifier: ObjectIdentifierT, options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, ObjectT>> {
    return this.getSync(identifier, options);
  }

  abstract getSync(identifier: ObjectIdentifierT, options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, ObjectT>;

  async getMany(identifiers: readonly ObjectIdentifierT[], options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, readonly ObjectT[]>> {
    return this.getManySync(identifiers, options);
  }

  abstract getManySync(identifiers: readonly ObjectIdentifierT[], options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, readonly ObjectT[]>;

  async list(query?: ${queryType}): Promise<${imports.Either}<Error, readonly ObjectT[]>> {
    return this.listSync(query);
  }

  abstract listSync(query?: ${queryType}): ${imports.Either}<Error, readonly ObjectT[]>;

  async listIdentifiers(query?: ${queryType}): Promise<${imports.Either}<Error, readonly ObjectIdentifierT[]>> {
    return this.listIdentifiersSync(query);
  }

  abstract listIdentifiersSync(query?: ${queryType}): ${imports.Either}<Error, readonly ObjectIdentifierT[]>;
}`,
  );
};
