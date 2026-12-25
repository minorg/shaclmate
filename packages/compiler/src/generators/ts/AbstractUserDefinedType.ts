import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { AbstractUserDefinedType_ObjectSetType } from "./_AbstractUserDefinedType/AbstractUserDefinedType_ObjectSetType.js";
import { AbstractType } from "./AbstractType.js";
import type { Callable } from "./Callable.js";
import type { CodeThunk } from "./CodeThunk.js";
import { DeclaredCallable } from "./DeclaredCallable.js";
import { InlineCallable } from "./InlineCallable.js";
import { SchemaObject } from "./SchemaObject.js";
import { type Code, code, joinCode, literalOf } from "./ts-poet-wrapper.js";

/**
 * Abstract base class for user-defined types (compound types, object types).
 */
export abstract class AbstractUserDefinedType extends AbstractType {
  /**
   * If true, export declarations associated with this type from the generated module.
   */

  readonly export: boolean;

  constructor(
    parameters: {
      export: boolean;
    } & ConstructorParameters<typeof AbstractType>[0],
  ) {
    super(parameters);
    this.export = parameters["export"];
  }

  @Memoize()
  override get equalsFunction(): Callable {
    return this._function({
      type: () => this.equalsFunctionType(),
      unannotatedExpression: () => this.equalsFunctionExpression(),
      unqualifiedName: "equals",
    });
  }

  @Memoize()
  override get filterFunction(): Callable {
    return this._function({
      type: () => this.filterFunctionType(),
      unannotatedExpression: () => this.filterFunctionExpression(),
      unqualifiedName: "filter",
    });
  }

  @Memoize()
  override get typeGuardFunction(): Callable {
    return this._function({
      type: () => this.typeGuardFunctionType(),
      unannotatedExpression: () => this.typeGuardFunctionExpression(),
      unqualifiedName: "is",
    });
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.UserDefinedType> {
    const properties = { ...super.schema.properties };

    const labels = this.labelsSchemaObject({ thisName: this.name });
    if (Object.keys(labels).length > 0) {
      properties["labels"] = code`labels: ${labels}`;
    }

    return new SchemaObject({
      properties,
      type: new SchemaObject.UserDefinedType({
        members: { kind: code`kind: ${literalOf(this.kind)}` },
        name: this.name.map((name) => code`${name}.Schema`),
      }),
      variable: this.name.map((name) => code`${name}.schema`),
    });
  }

  @Memoize()
  get filterType(): Code {
    return this.name
      .map((name) => code`${name}.Filter`)
      .orDefaultLazy(() => this.filterTypeExpression());
  }

  override get fromJsonValueFunction(): Callable {
    return this.fromJsonObjectFunction;
  }

  @Memoize()
  get fromJsonObjectFunction(): Callable {
    return this._function({
      type: () => this.fromJsonObjectFunctionType(),
      unannotatedExpression: () => this.fromJsonObjectFunctionExpression(),
      unqualifiedName: "fromJson",
    });
  }

  @Memoize()
  override get fromRdfResourceValuesFunction(): Callable {
    return this._function({
      type: () => this.fromRdfResourceValuesFunctionType(),
      unannotatedExpression: () =>
        this.fromRdfResourceValuesFunctionExpression(),
      unqualifiedName: "fromRdfResourceValues",
    });
  }

  @Memoize()
  override get hashFunction(): Callable {
    return this._function({
      type: () => this.hashFunctionType(),
      unannotatedExpression: () => this.hashFunctionExpression(),
      unqualifiedName: "hash",
    });
  }

  override get toJsonValueFunction(): Callable {
    return this.toJsonObjectFunction;
  }

  @Memoize()
  get toJsonObjectFunction(): Callable {
    return this._function({
      type: () => this.toJsonObjectFunctionType(),
      unannotatedExpression: () => this.toJsonObjectFunctionExpression(),
      unqualifiedName: "toJson",
    });
  }

  @Memoize()
  get toLoggableFunction(): Callable {
    return this._function({
      type: () => this.toLoggableFunctionType(),
      unannotatedExpression: () => this.toLoggableFunctionExpression(),
      unqualifiedName: "toLoggable",
    });
  }

  @Memoize()
  get toRdfResourceValuesFunction(): Callable {
    return this._function({
      type: () => this.toRdfResourceValuesFunctionType(),
      unannotatedExpression: () => this.toRdfResourceValuesFunctionExpression(),
      unqualifiedName: "toRdfResourceValues",
    });
  }

  @Memoize()
  get toStringFunction(): Callable {
    return this._function({
      type: () => this.toStringFunctionType(),
      unannotatedExpression: () => this.toStringFunctionExpression(),
      unqualifiedName: `${this.configuration.syntheticNamePrefix}toString`,
    });
  }

  @Memoize()
  override get valueSparqlConstructTriplesFunction(): Callable {
    return this._function({
      type: () => this.valueSparqlConstructTriplesType(),
      unannotatedExpression: () =>
        this.valueSparqlConstructTriplesFunctionExpression(),
      unqualifiedName: "valueSparqlConstructTriples",
    });
  }

  @Memoize()
  override get valueSparqlWherePatternsFunction(): Callable {
    return this._function({
      type: () => this.valueSparqlWherePatternsFunctionType(),
      unannotatedExpression: () =>
        this.valueSparqlWherePatternsFunctionExpression(),
      unqualifiedName: "valueSparqlWherePatterns",
    });
  }

  @Memoize()
  protected get toRdfResourceValueTypesExpression(): Code {
    return joinCode(
      [...this.toRdfResourceValueTypes].map((toRdfResourceValueType) => {
        switch (toRdfResourceValueType) {
          case "BlankNode":
            return code`${this.reusables.imports.BlankNode}`;
          case "Literal":
            return code`${this.reusables.imports.Literal}`;
          case "NamedNode":
            return code`${this.reusables.imports.NamedNode}`;
          default:
            toRdfResourceValueType satisfies never;
            throw new Error();
        }
      }),
      { on: " | " },
    );
  }

  override graphqlResolveExpression({
    variables,
  }: {
    variables: { value: Code };
  }): Code {
    return variables.value;
  }

  override toLoggableExpression({
    variables,
  }: Parameters<AbstractType["toLoggableExpression"]>[0]): Code {
    return code`${this.toLoggableFunction.unannotatedUsage}(${variables.value})`;
  }

  override toRdfResourceValuesExpression({
    variables,
  }: Parameters<AbstractType["toRdfResourceValuesExpression"]>[0]): Code {
    const { value: valueVariable, ...otherVariables } = variables;
    return code`${this.toRdfResourceValuesFunction.unannotatedUsage}(${valueVariable}, ${otherVariables})`;
  }

  override toStringExpression({
    variables,
  }: Parameters<AbstractType["toStringExpression"]>[0]): Code {
    return code`${this.toStringFunction.unannotatedUsage}(${variables.value})`;
  }

  protected _function({
    type,
    unannotatedExpression,
    unqualifiedName,
  }: {
    type: CodeThunk;
    unannotatedExpression: CodeThunk;
    unqualifiedName: string;
  }): Callable {
    return this.name
      .map<Callable>(
        (name) =>
          new DeclaredCallable({
            qualifiedName: [name, unqualifiedName],
            type,
            unannotatedExpression,
          }),
      )
      .orDefault(new InlineCallable(unannotatedExpression, { type }));
  }

  protected abstract equalsFunctionExpression(): Code;

  protected equalsFunctionType(): Code {
    return code`${this.reusables.snippets.EqualsFunction}<${this.expression}>`;
  }

  protected abstract filterFunctionExpression(): Code;

  protected filterFunctionType(): Code {
    return code`${this.reusables.snippets.FilterFunction}<${this.filterType}, ${this.expression}>`;
  }

  protected abstract filterTypeExpression(): Code;

  protected abstract fromJsonObjectFunctionExpression(): Code;

  protected fromJsonObjectFunctionType(): Code {
    return code`${this.reusables.snippets.FromJsonFunction}<${this.jsonObjectType.expression}, ${this.expression}, undefined>`;
  }

  protected abstract fromRdfResourceValuesFunctionExpression(): Code;

  protected fromRdfResourceValuesFunctionType(): Code {
    return code`${this.reusables.snippets.FromRdfResourceValuesFunction}<${this.expression}, ${this.schema.type.expression}>`;
  }

  protected abstract hashFunctionExpression(): Code;

  protected hashFunctionType(): Code {
    return code`${this.reusables.snippets.HashFunction}<${this.expression}>`;
  }

  protected override companionObjectDeclarations(
    name: string,
  ): Record<string, Code> {
    const companionObjectDeclarations: Record<string, Code> = {
      ...super.companionObjectDeclarations(name),
    };

    function addFunctionDeclaration(function_: Callable) {
      invariant(function_ instanceof DeclaredCallable);
      companionObjectDeclarations[function_.unqualifiedName] =
        code`export ${function_.declaration}`;
    }

    if (this.configuration.features.has("Object.equals")) {
      addFunctionDeclaration(this.equalsFunction);
    }

    if (this.configuration.features.has("Object.filter")) {
      companionObjectDeclarations["Filter"] =
        code`export type Filter = ${this.filterTypeExpression()};`;
      addFunctionDeclaration(this.filterFunction);
    }

    if (this.configuration.features.has("Object.hash")) {
      // Hash functions take a generic parameter and const declaration like this can't have type parameters.
      addFunctionDeclaration(this.hashFunction);
    }

    if (this.configuration.features.has("Object.JSON.type")) {
      this.jsonObjectType.declaration.ifJust((jsonTypeDeclaration) => {
        companionObjectDeclarations["JSON"] = jsonTypeDeclaration;
      });
    }

    if (this.configuration.features.has("Object.fromJson")) {
      addFunctionDeclaration(this.fromJsonObjectFunction);
    }

    if (this.configuration.features.has("Object.fromRdf")) {
      addFunctionDeclaration(this.fromRdfResourceValuesFunction);
    }

    if (this.configuration.features.has("Object.schema")) {
      companionObjectDeclarations["schema"] =
        code`export const schema = ${this.schema.literalExpression};`;
      companionObjectDeclarations["Schema"] =
        code`export type Schema = typeof schema;`;
    }

    if (this.configuration.features.has("Object.SPARQL")) {
      addFunctionDeclaration(this.valueSparqlConstructTriplesFunction);
      addFunctionDeclaration(this.valueSparqlWherePatternsFunction);
    }

    if (this.configuration.features.has("Object.toJson")) {
      addFunctionDeclaration(this.toJsonObjectFunction);
    }

    if (this.configuration.features.has("Object.toLoggable")) {
      addFunctionDeclaration(this.toLoggableFunction);
    }

    if (this.configuration.features.has("Object.toRdf")) {
      addFunctionDeclaration(this.toRdfResourceValuesFunction);
    }

    if (this.configuration.features.has("Object.toString")) {
      addFunctionDeclaration(this.toStringFunction);
    }

    return companionObjectDeclarations;
  }

  protected abstract toJsonObjectFunctionExpression(): Code;

  protected toJsonObjectFunctionType(): Code {
    return code`${this.reusables.snippets.ToJsonFunction}<${this.expression}, ${this.jsonObjectType.expression}>`;
  }

  protected abstract toLoggableFunctionExpression(): Code;

  protected toLoggableFunctionType() {
    return code`${this.reusables.snippets.ToLoggableFunction}<${this.expression}>`;
  }

  protected abstract toRdfResourceValuesFunctionExpression(): Code;

  protected toRdfResourceValuesFunctionType(): Code {
    return code`${this.reusables.snippets.ToRdfResourceValuesFunction}<${this.expression}, ${this.toRdfResourceValueTypesExpression}>`;
  }

  protected abstract toStringFunctionExpression(): Code;

  protected toStringFunctionType(): Code {
    return code`${this.reusables.snippets.ToStringFunction}<${this.expression}>`;
  }

  protected abstract typeGuardFunctionExpression(): Code;

  protected typeGuardFunctionType(): Code {
    return code`${this.reusables.snippets.TypeGuardFunction}<${this.expression}>`;
  }

  protected abstract valueSparqlConstructTriplesFunctionExpression(): Code;

  protected valueSparqlConstructTriplesType(): Code {
    return code`${this.reusables.snippets.ValueSparqlConstructTriplesFunction}<${this.filterType}, ${this.schema.type.expression}>`;
  }

  protected abstract valueSparqlWherePatternsFunctionExpression(): Code;

  protected valueSparqlWherePatternsFunctionType(): Code {
    return code`${this.reusables.snippets.ValueSparqlWherePatternsFunction}<${this.filterType}, ${this.schema.type.expression}>`;
  }
}

export namespace AbstractUserDefinedType {
  export type FromJsFunction = AbstractType.FromJsFunction;
  export type DiscriminatedType = AbstractType.DiscriminatedType;
  export const ObjectSetType = AbstractUserDefinedType_ObjectSetType;
  export type ObjectSetType = AbstractUserDefinedType_ObjectSetType;
  export type GraphqlType = AbstractType.GraphqlType;
  export type JsonType = AbstractType.JsonType;
  export type JsType = AbstractType.JsType;
}
