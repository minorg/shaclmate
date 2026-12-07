import type { NamedNode, Variable } from "@rdfjs/types";
import type { Resource } from "@rdfx/resource";
import type {
  $EqualsFunction,
  $FromJsonFunction,
  $FromRdfResourceFunction,
  $HashFunction,
  $ToJsonFunction,
  $ToRdfResourceFunction,
  $ToStringFunction,
} from "../src/index.js";

export class Harness<
  T extends {
    readonly $identifier?: () => Resource.Identifier;
    readonly $type: string;
  },
> {
  readonly shapeName: string;

  constructor(
    readonly instance: T,
    readonly companionObject: Readonly<{
      equals: $EqualsFunction<T>;
      fromJson: $FromJsonFunction<any, T, undefined>;
      fromRdfResource: $FromRdfResourceFunction<T>;
      hash: $HashFunction<T>;
      // Causes compilation issues in toRdf???
      // is: (value: unknown) => value is T;
      sparqlConstructQueryString: (parameters: {
        subject: NamedNode | Variable;
      }) => string;
      toJson: $ToJsonFunction<T, any>;
      toRdfResource: $ToRdfResourceFunction<Resource.Identifier, T>;
      $toString: $ToStringFunction<T>;
    }>,
    shapeName?: string,
  ) {
    this.shapeName = shapeName ?? instance.$type;
  }
}
