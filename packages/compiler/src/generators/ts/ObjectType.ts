import type { NamedNode } from "@rdfjs/types";
import { NodeKind } from "@shaclmate/shacl-ast";

import { camelCase } from "change-case";
import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { ObjectType__fromRdfResourceFunction } from "./_ObjectType/ObjectType__fromRdfResourceFunction.js";
import { ObjectType__toRdfResourceFunction } from "./_ObjectType/ObjectType__toRdfResourceFunction.js";
import { ObjectType_createFunction } from "./_ObjectType/ObjectType_createFunction.js";
import { ObjectType_createFunctionParameters } from "./_ObjectType/ObjectType_createFunctionParameters.js";
import { ObjectType_createUnsafeFunction } from "./_ObjectType/ObjectType_createUnsafeFunction.js";
import { ObjectType_DiscriminantProperty } from "./_ObjectType/ObjectType_DiscriminantProperty.js";
import {
  ObjectType_equalsFunctionExpression,
  ObjectType_equalsFunctionType,
} from "./_ObjectType/ObjectType_equalsFunction.js";
import {
  ObjectType_filterFunctionExpression,
  ObjectType_filterFunctionType,
} from "./_ObjectType/ObjectType_filterFunction.js";
import { ObjectType_filterTypeExpression } from "./_ObjectType/ObjectType_filterTypeExpression.js";
import { ObjectType_focusSparqlConstructTriplesFunction } from "./_ObjectType/ObjectType_focusSparqlConstructTriplesFunction.js";
import { ObjectType_focusSparqlWherePatternsFunction } from "./_ObjectType/ObjectType_focusSparqlWherePatternsFunction.js";
import { ObjectType_fromJsFunction } from "./_ObjectType/ObjectType_fromJsFunction.js";
import {
  ObjectType_fromJsonObjectFunctionExpression,
  ObjectType_fromJsonObjectFunctionType,
} from "./_ObjectType/ObjectType_fromJsonObjectFunction.js";
import { ObjectType_fromRdfResourceFunction } from "./_ObjectType/ObjectType_fromRdfResourceFunction.js";
import {
  ObjectType_fromRdfResourceValuesFunctionExpression,
  ObjectType_fromRdfResourceValuesFunctionType,
} from "./_ObjectType/ObjectType_fromRdfResourceValuesFunction.js";
import { ObjectType_graphqlTypeExpression } from "./_ObjectType/ObjectType_graphqlTypeExpression.js";
import {
  ObjectType_hashFunctionExpression,
  ObjectType_hashFunctionType,
} from "./_ObjectType/ObjectType_hashFunction.js";
import { ObjectType_IdentifierProperty } from "./_ObjectType/ObjectType_IdentifierProperty.js";
import { ObjectType_identifierTypeDeclarations } from "./_ObjectType/ObjectType_identifierTypeDeclarations.js";
import { ObjectType_jsonObjectType } from "./_ObjectType/ObjectType_jsonObjectType.js";
import type { ObjectType_Property } from "./_ObjectType/ObjectType_Property.js";
import { ObjectType_PropertyShapeProperty } from "./_ObjectType/ObjectType_PropertyShapeProperty.js";
import { ObjectType_ShaclTypeProperty } from "./_ObjectType/ObjectType_ShaclTypeProperty.js";
import { ObjectType_sparqlConstructQueryFunction } from "./_ObjectType/ObjectType_sparqlConstructQueryFunction.js";
import { ObjectType_sparqlConstructQueryStringFunction } from "./_ObjectType/ObjectType_sparqlConstructQueryStringFunction.js";
import {
  ObjectType_toJsonObjectFunctionExpression,
  ObjectType_toJsonObjectFunctionType,
} from "./_ObjectType/ObjectType_toJsonObjectFunction.js";
import {
  ObjectType_toLoggableFunctionExpression,
  ObjectType_toLoggableFunctionType,
} from "./_ObjectType/ObjectType_toLoggableFunction.js";
import { ObjectType_toRdfResourceFunction } from "./_ObjectType/ObjectType_toRdfResourceFunction.js";
import {
  ObjectType_toRdfResourceValuesFunctionExpression,
  ObjectType_toRdfResourceValuesFunctionType,
} from "./_ObjectType/ObjectType_toRdfResourceValuesFunction.js";
import {
  ObjectType_toStringFunctionExpression,
  ObjectType_toStringFunctionType,
} from "./_ObjectType/ObjectType_toStringFunction.js";
import { ObjectType_toStringRecordFunction } from "./_ObjectType/ObjectType_toStringRecordFunction.js";
import { ObjectType_typeGuardFunctionExpression } from "./_ObjectType/ObjectType_typeGuardFunction.js";
import { ObjectType_valueSparqlConstructTriplesFunctionExpression } from "./_ObjectType/ObjectType_valueSparqlConstructTriplesFunction.js";
import { ObjectType_valueSparqlWherePatternsFunctionExpression } from "./_ObjectType/ObjectType_valueSparqlWherePatternsFunction.js";
import { AbstractUserDefinedType } from "./AbstractUserDefinedType.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import { BuiltinCallable } from "./BuiltinCallable.js";
import type { Callable } from "./Callable.js";
import type { CodeThunk } from "./CodeThunk.js";
import { DeclaredCallable } from "./DeclaredCallable.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IriType } from "./IriType.js";
import { ObjectSetsType } from "./ObjectSetsType.js";
import { SchemaObject } from "./SchemaObject.js";
import type { Type } from "./Type.js";
import {
  arrayOf,
  type Code,
  code,
  joinCode,
  literalOf,
} from "./ts-poet-wrapper.js";

export class ObjectType extends AbstractUserDefinedType {
  protected override equalsFunctionExpression =
    ObjectType_equalsFunctionExpression;
  protected override equalsFunctionType = ObjectType_equalsFunctionType;
  protected override filterFunctionExpression =
    ObjectType_filterFunctionExpression;
  protected override filterFunctionType = ObjectType_filterFunctionType;
  protected override filterTypeExpression = ObjectType_filterTypeExpression;
  protected override fromJsonObjectFunctionExpression =
    ObjectType_fromJsonObjectFunctionExpression;
  protected override fromJsonObjectFunctionType =
    ObjectType_fromJsonObjectFunctionType;
  protected override fromRdfResourceValuesFunctionExpression =
    ObjectType_fromRdfResourceValuesFunctionExpression;
  protected override fromRdfResourceValuesFunctionType =
    ObjectType_fromRdfResourceValuesFunctionType;
  protected override hashFunctionExpression = ObjectType_hashFunctionExpression;
  protected override hashFunctionType = ObjectType_hashFunctionType;
  protected override toJsonObjectFunctionExpression =
    ObjectType_toJsonObjectFunctionExpression;
  protected override toJsonObjectFunctionType =
    ObjectType_toJsonObjectFunctionType;
  protected override toLoggableFunctionExpression =
    ObjectType_toLoggableFunctionExpression;
  protected override toLoggableFunctionType = ObjectType_toLoggableFunctionType;
  protected override toRdfResourceValuesFunctionExpression =
    ObjectType_toRdfResourceValuesFunctionExpression;
  protected override toRdfResourceValuesFunctionType =
    ObjectType_toRdfResourceValuesFunctionType;
  protected override toStringFunctionExpression =
    ObjectType_toStringFunctionExpression;
  protected override toStringFunctionType = ObjectType_toStringFunctionType;
  protected override typeGuardFunctionExpression =
    ObjectType_typeGuardFunctionExpression;
  protected override valueSparqlConstructTriplesFunctionExpression =
    ObjectType_valueSparqlConstructTriplesFunctionExpression;
  protected override valueSparqlWherePatternsFunctionExpression =
    ObjectType_valueSparqlWherePatternsFunctionExpression;

  readonly discriminatedType: Maybe<AbstractUserDefinedType.DiscriminatedType>;
  readonly extern: boolean;
  override readonly graphqlArgs: AbstractUserDefinedType["graphqlArgs"] =
    Maybe.empty();
  readonly identifierProperty: Maybe<ObjectType.IdentifierProperty>;
  readonly identifierType: BlankNodeType | IdentifierType | IriType;
  override readonly jsTypes = [
    { instanceof: "Object", typeof: "object" },
  ] as const;
  override readonly kind = "Object";
  override readonly recursive: boolean;
  readonly shaclTypes: readonly NamedNode[];
  readonly synthetic: boolean;
  override readonly validationFunction: AbstractUserDefinedType["validationFunction"] =
    Maybe.empty();

  constructor({
    discriminantProperty,
    extern,
    identifierProperty,
    identifierType,
    lazyProperties,
    recursive,
    shaclTypes,
    synthetic,
    ...superParameters
  }: {
    discriminantProperty: Maybe<ObjectType.DiscriminantProperty>;
    extern: boolean;
    identifierProperty: Maybe<ObjectType.IdentifierProperty>;
    identifierType: BlankNodeType | IdentifierType | IriType;
    lazyProperties: (objectType: ObjectType) => readonly ObjectType.Property[];
    recursive: boolean;
    shaclTypes: readonly NamedNode[];
    synthetic: boolean;
  } & ConstructorParameters<typeof AbstractUserDefinedType>[0]) {
    super(superParameters);
    this.discriminatedType = discriminantProperty.map(
      (discriminantProperty) => {
        // If discriminantProperty is Just then name must be as well.
        const name = this.name.unsafeCoerce();
        return {
          discriminantProperty,
          expression: code`${name}.Discriminated`,
          typeGuardFunction: new BuiltinCallable(
            code`${name}.Discriminated.is`,
          ),
        };
      },
    );
    this.extern = extern;
    this.identifierProperty = identifierProperty;
    this.identifierType = identifierType;
    // Lazily initialize some members in getters to avoid recursive construction
    this.lazyProperties = lazyProperties;
    this.shaclTypes = shaclTypes;
    this.recursive = recursive;
    this.synthetic = synthetic;
  }

  @Memoize()
  get _fromRdfResourceFunction(): Callable {
    return ObjectType__fromRdfResourceFunction.call(this);
  }

  @Memoize()
  get _toRdfResourceFunction(): Callable {
    return ObjectType__toRdfResourceFunction.call(this);
  }

  @Memoize()
  get createFunction(): Callable {
    return ObjectType_createFunction.call(this);
  }

  @Memoize()
  get createFunctionParameters(): Maybe<ObjectType.CreateFunctionParameters> {
    return ObjectType_createFunctionParameters.call(this);
  }

  @Memoize()
  get createUnsafeFunction(): Callable {
    return ObjectType_createUnsafeFunction.call(this);
  }

  override get declaration(): Maybe<Code> {
    return !this.extern ? super.declaration : Maybe.empty();
  }

  @Memoize()
  get focusSparqlConstructTriplesFunction(): Callable {
    return ObjectType_focusSparqlConstructTriplesFunction.call(this);
  }

  @Memoize()
  get focusSparqlWherePatternsFunction(): Callable {
    return ObjectType_focusSparqlWherePatternsFunction.call(this);
  }

  @Memoize()
  override get fromJsFunction(): Maybe<AbstractUserDefinedType.FromJsFunction> {
    return ObjectType_fromJsFunction.call(this);
  }

  @Memoize()
  get fromRdfResourceFunction(): Callable {
    return ObjectType_fromRdfResourceFunction.call(this);
  }

  @Memoize()
  get graphqlType(): AbstractUserDefinedType.GraphqlType {
    return new AbstractUserDefinedType.GraphqlType(
      this.name
        .map((name) => code`${name}.GraphQL`)
        .orDefaultLazy(() => ObjectType_graphqlTypeExpression.call(this)),
      this.reusables,
    );
  }

  @Memoize()
  get identifierTypeAlias(): Code {
    return code`${this.name.unsafeCoerce()}.Identifier`;
  }

  @Memoize()
  override get jsonObjectType(): AbstractUserDefinedType["jsonObjectType"] {
    return ObjectType_jsonObjectType.call(this);
  }

  get jsonValueType(): AbstractUserDefinedType["jsonObjectType"] {
    return this.jsonObjectType;
  }

  @Memoize()
  override get mutable(): boolean {
    return this.properties.some((property) => property.mutable);
  }

  @Memoize()
  get objectSetsPropertyName(): string {
    return ObjectSetsType.propertyName(this);
  }

  @Memoize()
  get objectSetType(): Maybe<AbstractUserDefinedType.ObjectSetType> {
    if (this.identifierProperty.isNothing()) {
      return Maybe.empty();
    }

    if (this.name.isNothing()) {
      return Maybe.empty();
    }

    if (this.extern || this.synthetic) {
      return Maybe.empty();
    }

    return Maybe.of(
      new AbstractUserDefinedType.ObjectSetType({
        configuration: this.configuration,
        objectType: this,
        reusables: this.reusables,
      }),
    );
  }

  @Memoize()
  get properties(): readonly ObjectType.Property[] {
    const properties = this.lazyProperties(this);
    invariant(
      properties.length > 0,
      `${this.name.extract()}: empty properties`,
    );
    return properties;
  }

  @Memoize()
  get referencesNamedType(): boolean {
    return (
      this.name.isJust() ||
      this.properties.some((property) => {
        switch (property.kind) {
          case "Identifier":
          case "Shacl":
            return property.type.referencesNamedType;
          default:
            return false;
        }
      })
    );
  }

  @Memoize()
  override get schema(): SchemaObject<SchemaObject.UserDefinedType> {
    const properties: Record<string, CodeThunk> = {
      ...super.schema.properties,
    };
    const typeMembers: Record<string, CodeThunk> = {
      ...super.schema.type.members,
    };

    if (this.properties.length > 0) {
      properties["properties"] = () =>
        code`properties: { ${joinCode(
          this.properties.flatMap((property) =>
            property.schema
              .map((propertySchema) => [
                code`${property.name}: ${propertySchema.literalExpression}`,
              ])
              .orDefault([]),
          ),
          { on: "," },
        )} }`;

      typeMembers["properties"] = () =>
        code`properties: { ${joinCode(
          this.properties.flatMap((property) =>
            property.schema
              .map((propertySchema) => [
                code`${property.name}: ${propertySchema.type.literalExpression}`,
              ])
              .orDefault([]),
          ),
          { on: "," },
        )} }`;
    }

    if (this.shaclTypes.length > 0) {
      properties["shaclTypes"] =
        code`shaclTypes: ${arrayOf(...this.shaclTypes.map((shaclType) => this.rdfjsTermExpression(shaclType)))}`;
      typeMembers["shaclTypes"] =
        code`shaclTypes: readonly ${this.reusables.imports.NamedNode}[]`;
    }

    return new SchemaObject({
      properties,
      type: new SchemaObject.UserDefinedType({
        members: typeMembers,
        name: super.schema.type.name,
      }),
      variable: super.schema.variable,
    });
  }

  @Memoize()
  get schemaVariable(): Maybe<Code> {
    return this.name.map((name) => code`${name}.schema`);
  }

  @Memoize()
  get shaclTypesExpression(): Maybe<Code> {
    if (this.shaclTypes.length === 0) {
      return Maybe.empty();
    }

    if (this.name.isJust()) {
      return this.name.map((name) => code`${name}.schema.shaclTypes`);
    }

    return Maybe.of(
      code`${arrayOf(...this.shaclTypes.map((shaclType) => this.rdfjsTermExpression(shaclType)))}`,
    );
  }

  @Memoize()
  get sparqlConstructQueryFunction(): Callable {
    return ObjectType_sparqlConstructQueryFunction.call({
      configuration: this.configuration,
      filterType: this.filterType,
      _function: this._function.bind(this),
      focusSparqlConstructTriplesFunction:
        this.focusSparqlConstructTriplesFunction,
      focusSparqlWherePatternsFunction: this.focusSparqlWherePatternsFunction,
      name: this.name,
      reusables: this.reusables,
    });
  }

  @Memoize()
  get sparqlConstructQueryStringFunction(): Callable {
    return ObjectType_sparqlConstructQueryStringFunction.call({
      configuration: this.configuration,
      filterType: this.filterType,
      _function: this._function.bind(this),
      sparqlConstructQueryFunction: this.sparqlConstructQueryFunction,
      reusables: this.reusables,
    });
  }

  @Memoize()
  get toRdfResourceFunction(): Callable {
    return ObjectType_toRdfResourceFunction.call(this);
  }

  @Memoize()
  get toRdfResourceValueTypes(): AbstractUserDefinedType["toRdfResourceValueTypes"] {
    return new Set([...this.identifierType.nodeKinds].map(NodeKind.toTermType));
  }

  @Memoize()
  get toRdfjsResourceType(): Code {
    return code`${this.reusables.imports.Resource}${this.identifierType.kind === "Iri" ? code`<${this.reusables.imports.NamedNode}>` : ""}`;
  }

  @Memoize()
  get toStringRecordFunction(): Callable {
    return ObjectType_toStringRecordFunction.call(this);
  }

  protected override get inlineExpression(): Code {
    const propertyDeclarations = this.properties.flatMap((property) =>
      property.declaration.toList(),
    );
    return propertyDeclarations.length > 0
      ? code`{ ${joinCode(propertyDeclarations, { on: "\n\n" })} }`
      : code`object`;
  }

  @Memoize()
  protected get thisVariable(): Code {
    return this.name
      .map((name) => code`_${camelCase(name)}`)
      .orDefault(code`_object`);
  }

  protected override companionObjectDeclarations(
    name: string,
  ): Record<string, Code> {
    let companionObjectDeclarations: Record<string, Code> = {
      ...super.companionObjectDeclarations(name),
    };

    function addFunctionDeclaration(function_: Callable) {
      invariant(function_ instanceof DeclaredCallable);
      companionObjectDeclarations[function_.unqualifiedName] =
        code`export ${function_.declaration}`;
    }

    if (this.configuration.features.has("Object.create")) {
      this.createFunctionParameters.ifJust((createFunctionParameters) => {
        companionObjectDeclarations["CreateParameters"] =
          code`export type CreateParameters<${this.configuration.syntheticNamePrefix}DefaultNamespaceT extends ${this.reusables.imports.NamespaceBuilder} = ${this.reusables.imports.NamespaceBuilder}> = ${createFunctionParameters.type.inlineExpression};`;
      });
      addFunctionDeclaration(this.createFunction);
      addFunctionDeclaration(this.createUnsafeFunction);
    }

    if (this.configuration.features.has("GraphQL") && !this.synthetic) {
      companionObjectDeclarations["GraphQL"] =
        code`export const GraphQL = ${ObjectType_graphqlTypeExpression.call(this)};`;
    }

    if (this.configuration.features.has("Object.fromRdf")) {
      addFunctionDeclaration(this._fromRdfResourceFunction);
      addFunctionDeclaration(this.fromRdfResourceFunction);
    }

    if (this.configuration.features.has("Object.SPARQL")) {
      addFunctionDeclaration(this.focusSparqlConstructTriplesFunction);
      addFunctionDeclaration(this.focusSparqlWherePatternsFunction);
      addFunctionDeclaration(this.sparqlConstructQueryFunction);
      addFunctionDeclaration(this.sparqlConstructQueryStringFunction);
    }

    if (this.configuration.features.has("Object.toRdf")) {
      addFunctionDeclaration(this._toRdfResourceFunction);
      addFunctionDeclaration(this.toRdfResourceFunction);
    }

    if (this.configuration.features.has("Object.toString")) {
      addFunctionDeclaration(this.toStringRecordFunction);
    }

    if (this.configuration.features.has("Object.type")) {
      companionObjectDeclarations = {
        ...companionObjectDeclarations,
        ...ObjectType_identifierTypeDeclarations.call(this),
      };
      this.discriminatedType.ifJust(({ discriminantProperty }) => {
        companionObjectDeclarations["Discriminated"] = code`\
export type Discriminated = ${name} & { readonly ${discriminantProperty.name}: ${literalOf(discriminantProperty.values[0])} };

export namespace Discriminated {
  export const is: ${this.reusables.snippets.TypeGuardFunction}<Discriminated> = (value): value is Discriminated =>
    ${this.typeGuardFunction.unannotatedUsage}(value) && ${literalOf(discriminantProperty.name)} in value && value[${literalOf(discriminantProperty.name)}] === ${literalOf(discriminantProperty.values[0])};
}`;
      });
      addFunctionDeclaration(this.typeGuardFunction);
    }

    if (this.configuration.features.has("ObjectSet")) {
      this.objectSetType.ifJust((objectSetType) => {
        companionObjectDeclarations["ObjectSet"] = objectSetType.declaration;
      });
    }

    return companionObjectDeclarations;
  }

  protected propertySubsetExpression(
    propertyFilter: (property: ObjectType.Property) => boolean,
  ): Code {
    return this.name
      .map((name) => {
        const declaredProperties: ObjectType.Property[] = [];
        const omitDeclaredProperties: ObjectType.Property[] = [];
        const pickDeclaredProperties: ObjectType.Property[] = [];
        for (const property of this.properties) {
          if (property.declaration.isNothing()) {
            continue;
          }
          declaredProperties.push(property);
          if (propertyFilter(property)) {
            pickDeclaredProperties.push(property);
          } else {
            omitDeclaredProperties.push(property);
          }
        }

        if (pickDeclaredProperties.length === 0) {
          return code`object`;
        }

        if (pickDeclaredProperties.length === declaredProperties.length) {
          return this.expression;
        }

        if (pickDeclaredProperties.length <= declaredProperties.length / 2) {
          const pickPropertyNames = pickDeclaredProperties.map(
            (property) => code`${literalOf(property.name)}`,
          );
          if (pickPropertyNames.length === 0) {
            return code`object`;
          }
          return code`Pick<${name}, ${joinCode(pickPropertyNames, {
            on: " | ",
          })}>`;
        } else {
          const omitPropertyNames = omitDeclaredProperties.flatMap(
            (property) => code`${literalOf(property.name)}`,
          );
          if (omitPropertyNames.length === 0) {
            return this.expression;
          }
          return code`Omit<${name}, ${joinCode(omitPropertyNames, {
            on: " | ",
          })}>`;
        }
      })
      .orDefaultLazy(() => {
        const propertyDeclarations = this.properties.flatMap((property) =>
          propertyFilter(property) ? property.declaration.toList() : [],
        );
        if (propertyDeclarations.length === 0) {
          return code`object`;
        }
        return code`{ ${joinCode(propertyDeclarations, { on: "\n\n" })} }`;
      });
  }

  private readonly lazyProperties: (
    namedObjectType: ObjectType,
  ) => readonly ObjectType.Property[];
}

export namespace ObjectType {
  export interface CreateFunctionParameters {
    readonly hasQuestionToken: boolean;
    readonly signature: Code;
    readonly type: {
      readonly inlineExpression: Code;
      readonly expression: Code;
    };
    readonly variable: Code;
  }

  export const IdentifierProperty = ObjectType_IdentifierProperty;
  export type IdentifierProperty = ObjectType_IdentifierProperty;
  export type Property = ObjectType_Property;
  export const PropertyShapeProperty = ObjectType_PropertyShapeProperty;
  export type PropertyShapeProperty<TypeT extends Type> =
    ObjectType_PropertyShapeProperty<TypeT>;
  export const DiscriminantProperty = ObjectType_DiscriminantProperty;
  export type DiscriminantProperty = ObjectType_DiscriminantProperty;
  export const ShaclTypeProperty = ObjectType_ShaclTypeProperty;
  export type ShaclTypeProperty = ObjectType_ShaclTypeProperty;
}
