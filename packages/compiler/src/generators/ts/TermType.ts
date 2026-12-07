import type { BlankNode, Literal, NamedNode } from "@rdfjs/types";
import { NodeKind } from "@shaclmate/shacl-ast";

import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";

import { AbstractTermType } from "./AbstractTermType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import { InlineCallable } from "./InlineCallable.js";
import { SchemaObject } from "./SchemaObject.js";
import { arrayOf, type Code, code, joinCode } from "./ts-poet-wrapper.js";

export class TermType<
  ConstantTermT extends Literal | NamedNode = Literal | NamedNode,
  RuntimeTermT extends BlankNode | Literal | NamedNode =
    | BlankNode
    | Literal
    | NamedNode,
> extends AbstractTermType {
  private readonly jsonObjectTypeMembers = {
    "@id": {
      type: this.jsonTypeFactory.createJsonStringType({
        minLength: 1n,
      }),
    },
    "@language": {
      optional: true,
      type: this.jsonTypeFactory.createJsonStringType(),
    },
    "@type": {
      optional: true,
      type: this.jsonTypeFactory.createJsonStringType(),
    },
    "@value": {
      type: this.jsonTypeFactory.createJsonStringType(),
    },
  };

  override readonly fromJsFunction: Maybe<AbstractTermType.FromJsFunction> =
    Maybe.empty();
  override readonly filterFunction = new BuiltinCallable(
    this.reusables.snippets.Term_filter_,
  );
  override readonly jsTypes = [
    { instanceof: "Object", typeof: "object" },
  ] as const;
  override readonly jsonObjectType: AbstractTermType["jsonObjectType"] = // This is a z.union in the snippet but an object here so a discriminant can be added if necessary.
    this.jsonTypeFactory.createJsonObjectType(this.jsonObjectTypeMembers, {
      snippets: {
        expression: code`${this.reusables.snippets.Term_JsonObject}`,
        schema: code`${this.reusables.snippets.Term_JsonObject}.schema`,
      },
    });
  override readonly jsonValueType: AbstractTermType["jsonValueType"] =
    this.jsonTypeFactory.createJsonObjectType(this.jsonObjectTypeMembers, {
      snippets: {
        expression: code`${this.reusables.snippets.Term_JsonObject}`,
        schema: code`${this.reusables.snippets.Term_JsonValue}.schema`,
      },
    });
  override readonly kind = "Term";
  override readonly nodeKinds: ReadonlySet<NodeKind>;
  override readonly toJsonObjectFunction = new BuiltinCallable(
    this.reusables.snippets.Term_toJsonObject,
  );
  override readonly toJsonValueFunction = this.toJsonObjectFunction;
  override readonly valueSparqlWherePatternsFunction = new BuiltinCallable(
    this.reusables.snippets.Term_sparqlWherePatterns,
  );

  constructor({
    nodeKinds,
    ...superParameters
  }: ConstructorParameters<
    typeof AbstractTermType<ConstantTermT, RuntimeTermT>
  >[0] & {
    nodeKinds: ReadonlySet<NodeKind>;
  }) {
    super(superParameters);
    this.nodeKinds = nodeKinds;
    invariant(
      this.nodeKinds.has("Literal") &&
        (this.nodeKinds.has("BlankNode") || this.nodeKinds.has("IRI")),
      "should be IdentifierType or LiteralType",
    );
  }

  @Memoize()
  override get discriminatedType(): Maybe<AbstractTermType.DiscriminatedType> {
    return Maybe.of({
      discriminantProperty: {
        jsonName: "termType",
        name: "termType",
        values: [...this.termTypes],
      },
      expression: this.expression,
    });
  }

  @Memoize()
  get typeGuardFunction(): Callable {
    if (this.nodeKinds.size === 3) {
      return new BuiltinCallable(this.reusables.snippets.Term_isTerm);
    }
    return new InlineCallable(
      code`(value) => ${joinCode(
        [...this.termTypes].map((termType) => {
          switch (termType) {
            case "BlankNode":
              return code`${this.reusables.snippets.BlankNode_isBlankNode}(value)`;
            case "Literal":
              return code`${this.reusables.snippets.Literal_isLiteral}(value)`;
            case "NamedNode":
              return code`${this.reusables.snippets.NamedNode_isNamedNode}(value)`;
            default:
              termType satisfies never;
              throw new RangeError(termType);
          }
        }),
        { on: " || " },
      )}`,
      {
        type: code`${this.reusables.snippets.TypeGuardFunction}<${this.expression}>`,
      },
    );
  }

  @Memoize()
  override get filterType(): Code {
    return code`${this.reusables.snippets.Term_Filter}<${this.expression}>`;
  }

  @Memoize()
  override get fromJsonObjectFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Term_fromJsonObject}<${this.expression}>`,
    );
  }

  get fromJsonValueFunction(): Callable {
    return this.fromJsonObjectFunction;
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return new BuiltinCallable(
      code`${this.reusables.snippets.Term_fromRdfResourceValues}<${this.expression}>`,
    );
  }

  override get graphqlType(): AbstractTermType.GraphqlType {
    throw new Error("not implemented");
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.BuiltinType> {
    return new SchemaObject({
      properties: {
        ...super.schema.properties,
        types: code`types: ${arrayOf(...[...this.nodeKinds].map(NodeKind.toTermType))}`,
      },
      type: new SchemaObject.BuiltinType(
        code`${this.reusables.snippets.Term_Schema}<${this.expression}>`,
      ),
      variable: super.schema.variable,
    });
  }

  @Memoize()
  protected override get inlineExpression(): Code {
    return code`(${joinCode(
      [...this.nodeKinds]
        .map((nodeKind) => {
          switch (nodeKind) {
            case "BlankNode":
              return this.reusables.imports.BlankNode;
            case "IRI":
              return this.reusables.imports.NamedNode;
            case "Literal":
              return this.reusables.imports.Literal;
            default:
              nodeKind satisfies never;
              throw new RangeError(nodeKind);
          }
        })
        .map((import_) => code`${import_}`),
      { on: " | " },
    )})`;
  }

  override graphqlResolveExpression(
    _parameters: Parameters<AbstractTermType["graphqlResolveExpression"]>[0],
  ): Code {
    throw new Error("not implemented");
  }

  override toLoggableExpression({
    variables,
  }: Parameters<AbstractTermType["toLoggableExpression"]>[0]): Code {
    return code`${this.toJsonObjectFunction.annotatedUsage}(${variables.value})`;
  }
}
