import type { SnippetFactory } from "../SnippetFactory.js";
import { code, conditionalOutput } from "../ts-poet-wrapper.js";

export const snippets_ObjectSet: SnippetFactory = ({
  configuration,
  imports,
  snippets,
  syntheticNamePrefix,
}) => {
  const graphType = code`Exclude<${imports.Quad_Graph}, ${imports.Variable}>`;
  const queryType = `${syntheticNamePrefix}ObjectSet.Query<ObjectFilterT>`;

  return conditionalOutput(
    `${syntheticNamePrefix}ObjectSet`,
    code`\
export interface ${syntheticNamePrefix}ObjectSet<ObjectT extends { readonly $identifier: () => ObjectIdentifierT; ${configuration.objectDiscriminantProperty.name}: string; }, ObjectFilterT, ObjectIdentifierT extends ${snippets.Identifier}> {
  count(query?: Pick<${queryType}, "filter">): Promise<${imports.Either}<Error, number>>;
  get(identifier: ObjectIdentifierT, options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, ObjectT>>;
  getMany(identifiers: readonly ObjectIdentifierT[], options?: { graph?: ${graphType}; preferredLanguages?: readonly string[]; }): Promise<${imports.Either}<Error, readonly ObjectT[]>>;
  list(query?: ${queryType}): Promise<${imports.Either}<Error, readonly ObjectT[]>>;
  listIdentifiers(query?: ${queryType}): Promise<${imports.Either}<Error, readonly ObjectIdentifierT[]>>;
}
  
export namespace ${syntheticNamePrefix}ObjectSet {
  export interface Query<ObjectFilterT> {
    readonly filter?: ObjectFilterT;
    readonly graph?: ${graphType};
    readonly limit?: number;
    readonly offset?: number;
    readonly preferredLanguages?: readonly string[];
  }
}`,
  );
};
