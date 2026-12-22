import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_SyncObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}SyncObjectSet`,
    code`\
abstract class ${syntheticNamePrefix}SyncObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> implements ${snippets.ObjectSet}<ObjectT, ObjectFilterT, ObjectIdentifierT> {
  async count(query?: Pick<${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>, "filter">): Promise<${imports.Either}<Error, number>> {
    return this.countSync(query);
  }

  abstract countSync(query?: Pick<${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>, "filter">): ${imports.Either}<Error, number>;

  async get(identifier: ObjectIdentifierT, options?: { preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, ObjectT>> {
    return this.getSync(identifier, options);
  }

  abstract getSync(identifier: ObjectIdentifierT, options?: { preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, ObjectT>;

  async getMany(identifiers: readonly ObjectIdentifierT[], options?: { preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, readonly ObjectT[]>> {
    return this.getManySync(identifiers, options);
  }

  abstract getManySync(identifiers: readonly ObjectIdentifierT[], options?: { preferredLanguages?: readonly string[]; }): ${imports.Either}<Error, readonly ObjectT[]>;

  async list(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): Promise<${imports.Either}<Error, readonly ObjectT[]>> {
    return this.listSync(query);
  }

  abstract listSync(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): ${imports.Either}<Error, readonly ObjectT[]>;

  async listIdentifiers(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): Promise<${imports.Either}<Error, readonly ObjectIdentifierT[]>> {
    return this.listIdentifiersSync(query);
  }

  abstract listIdentifiersSync(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): ${imports.Either}<Error, readonly ObjectIdentifierT[]>;
}`,
  );
