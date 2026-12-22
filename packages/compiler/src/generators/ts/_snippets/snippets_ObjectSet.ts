import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) =>
  conditionalOutput(
    `${syntheticNamePrefix}ObjectSet`,
    code`\
export type ${syntheticNamePrefix}ObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> {
  count(query?: Pick<${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>, "filter">): Promise<${imports.Either}<Error, number>>;
  get(identifier: ObjectIdentifierT, options?: { preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, ObjectT>>;
  getMany(identifiers: readonly ObjectIdentifierT[], options?: { preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, readonly ObjectT[]>>;
  list(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): Promise<${imports.Either}<Error, readonly ObjectT[]>>;
  listIdentifiers(query?: ${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT, ObjectIdentifierT>): Promise<${imports.Either}<Error, readonly ObjectIdentifierT[]>>;
}
  
export namespace ${syntheticNamePrefix}ObjectSet {
  export interface Query<ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> {
    readonly filter?: ObjectFilterT;
    readonly graph?: Exclude<${imports.Quad_Graph}, ${imports.Variable}>;
    readonly limit?: number;
    readonly offset?: number;
    readonly preferredLanguages?: readonly string[];
  }
}`,
  );
