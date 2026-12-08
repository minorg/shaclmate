import type { Literal } from "@rdfjs/types";
import type { PropertyPath } from "@rdfx/resource";
import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";
import type { LabelsByType } from "../../../ast/LabelsByType.js";
import type { CodeThunk } from "../CodeThunk.js";
import { SchemaObject } from "../SchemaObject.js";
import type { Type } from "../Type.js";
import { type Code, code, joinCode, literalOf } from "../ts-poet-wrapper.js";
import { tsComment } from "../tsComment.js";
import { ObjectType_AbstractProperty } from "./ObjectType_AbstractProperty.js";

export class ObjectType_ShaclProperty<
  TypeT extends Type,
> extends ObjectType_AbstractProperty {
  private readonly comments: readonly Literal[];
  private readonly descriptions: readonly Literal[];
  private readonly display: boolean;
  private readonly labels: LabelsByType;
  private readonly minCount: bigint;

  override readonly kind = "Shacl";
  override readonly mutable: boolean;
  readonly path: PropertyPath;
  override readonly recursive: boolean;
  readonly type: TypeT;

  constructor({
    comments,
    descriptions,
    display,
    labels,
    minCount,
    mutable,
    path,
    recursive,
    type,
    ...superParameters
  }: {
    comments: readonly Literal[];
    descriptions: readonly Literal[];
    display: boolean;
    labels: LabelsByType;
    minCount: bigint;
    mutable: boolean;
    path: PropertyPath;
    recursive: boolean;
    type: TypeT;
  } & ConstructorParameters<typeof ObjectType_AbstractProperty>[0]) {
    super(superParameters);
    this.comments = comments;
    this.descriptions = descriptions;
    this.display = display;
    this.labels = labels;
    this.minCount = minCount;
    this.mutable = mutable;
    this.path = path;
    this.recursive = recursive;
    this.type = type;
  }

  @Memoize()
  override get createFunctionParameter(): Maybe<{
    hasQuestionToken: boolean;
    signature: Code;
  }> {
    const fromJsFunction = this.type.fromJsFunction.extract();

    if (!fromJsFunction) {
      return Maybe.of({
        hasQuestionToken: false,
        signature: code`readonly ${this.name}: ${this.type.expression};`,
      });
    }

    let hasQuestionToken = false;

    const typeExpressions: Code[] = [];
    for (const type of fromJsFunction.sourceTypes) {
      if (type.jsType.typeof === "undefined") {
        hasQuestionToken = true;
      } else {
        typeExpressions.push(code`${type.expression}`);
      }
    }

    return Maybe.of({
      hasQuestionToken,
      signature: code`readonly ${this.name}${hasQuestionToken ? "?" : ""}: ${joinCode(typeExpressions, { on: " | " })};`,
    });
  }

  @Memoize()
  override get declaration(): Maybe<Code> {
    let declaration = code`${!this.mutable ? "readonly " : ""}${this.name}: ${this.type.expression};`;
    this.comments
      .alt(this.description)
      .alt(this.label)
      .map(tsComment)
      .ifJust((comments) => {
        declaration = code`${comments}${declaration}`;
      });
    return Maybe.of(declaration);
  }

  @Memoize()
  override get filterProperty() {
    return Maybe.of({
      name: this.name,
      type: this.type.filterType,
    });
  }

  @Memoize()
  override get graphqlField(): ObjectType_AbstractProperty["graphqlField"] {
    const args = this.type.graphqlArgs;
    const argsVariable = args.isJust() ? code`args` : code`_args`;
    return Maybe.of({
      args,
      description: this.comments.map(JSON.stringify),
      name: this.name,
      resolve: code`(source, ${argsVariable}) => ${this.type.graphqlResolveExpression({ variables: { args: argsVariable, value: code`source.${this.name}` } })}`,
      type: this.type.graphqlType.expression,
    });
  }

  override get hashFunctionParameter(): Maybe<Code> {
    return this.declaration;
  }

  @Memoize()
  get jsonObjectMember(): ObjectType_AbstractProperty["jsonObjectMember"] {
    return Maybe.of({
      description: this.description.alt(this.comments),
      label: this.label,
      name: this.name,
      optional: this.minCount === 0n && this.type.kind !== "DefaultValue",
      recursive: this.recursive,
      type: this.recursive
        ? () => this.type.jsonValueType
        : this.type.jsonValueType,
      uiSchemaElement: Maybe.of(({ variables }) => {
        const scope = code`\`\${${variables.scopePrefix}}/properties/${this.name}\``;
        return this.type.jsonValueType
          .uiSchemaElement({ variables })
          .altLazy(() =>
            Maybe.of(
              code`{ ${this.label.isJust() ? `label: "${this.label.unsafeCoerce()}", ` : ""}scope: ${scope}, type: "Control" }`,
            ),
          )
          .unsafeCoerce();
      }),
    });
  }

  @Memoize()
  override get schema() {
    return Maybe.of(this._schema);
  }

  @Memoize()
  private get _schema(): SchemaObject<SchemaObject.UserDefinedType> {
    // if (
    //   this.objectType.name.extract() === "DirectRecursiveStruct" ||
    //   this.objectType.name.extract() === "IndirectRecursiveStruct"
    // ) {
    //   console.log("test");
    // }

    const properties: Record<string, CodeThunk> = {
      kind: code`kind: ${literalOf(this.kind)}`,
    };
    this.label.ifJust((label) => {
      properties["label"] = code`label: ${literalOf(label)}`;
    });
    const typeMembers: Record<string, CodeThunk> = {
      kind: code`readonly kind: ${literalOf(this.kind)}`,
    };

    if (
      this.configuration.features.has("Object.fromRdf") ||
      this.configuration.features.has("Object.toRdf")
    ) {
      properties["path"] = code`path: ${this.propertyPathToCode(this.path)}`;
      typeMembers["path"] =
        code`readonly path: ${this.reusables.snippets.PropertyPath}`;
    }

    // Use a getter if the type is recursive or the type is an object type, which may have forward references in the file
    if (this.recursive || this.type.referencesNamedType) {
      properties["type"] = () =>
        code`get type() { return ${this.type.schema.expression}; }`;
      typeMembers["type"] = () =>
        code`readonly type: ${this.type.schema.type.expression}`;
    } else {
      properties["type"] = code`type: ${this.type.schema.expression}`;
      typeMembers["type"] =
        code`readonly type: ${this.type.schema.type.expression}`;
    }

    return new SchemaObject({
      properties,
      type: new SchemaObject.UserDefinedType({
        members: typeMembers,
        name: Maybe.empty(),
      }),
      variable: this.schemaVariable,
    });
  }

  @Memoize()
  private get typeSchemaVariable(): Code {
    return this.schemaVariable
      .map((schemaVariable) => code`${schemaVariable}.type`)
      .orDefaultLazy(() => this.type.schema.expression);
  }

  override createInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["createInitializer"]
  >[0]): Maybe<Code> {
    const parameterVariable = code`${variables.parameters}.${this.name}`;
    const defaultNamespaceVariable = code`${variables.parameters}.${this.configuration.syntheticNamePrefix}defaultNamespace`;

    const fromJsFunction = this.type.fromJsFunction.extract()?.code;
    const validationFunction =
      this.type.validationFunction.extract()?.unannotatedUsage;
    let rhs: Code;
    if (fromJsFunction && validationFunction) {
      rhs = code`${fromJsFunction}(${parameterVariable}, { defaultNamespace: ${defaultNamespaceVariable} }).chain(value => ${validationFunction}(${this.typeSchemaVariable}, value))`;
    } else if (fromJsFunction) {
      rhs = code`${fromJsFunction}(${parameterVariable}, { defaultNamespace: ${defaultNamespaceVariable} })`;
    } else if (validationFunction) {
      rhs = code`${validationFunction}(${this.typeSchemaVariable}, ${parameterVariable})`;
    } else {
      rhs = code`${this.reusables.imports.Either}.of(${parameterVariable})`;
    }

    return Maybe.of(code`${this.name}: ${rhs}`);
  }

  override equalsExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["equalsExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(code`${this.reusables.snippets.propertyEquals}(
        { equalsFunction: ${this.type.equalsFunction.unannotatedUsage}, name: ${literalOf(this.name)} },
        [left, ${variables.leftObject}.${this.name}],
        [right, ${variables.rightObject}.${this.name}],
      )`);
  }

  override filterExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["filterExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.type.filterFunction.unannotatedUsage}(${variables.filter}.${this.name}, ${variables.object}.${this.name})`,
    );
  }

  override fromJsonObjectInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["fromJsonObjectInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.name}: (${this.type.fromJsonValueFunction.unannotatedUsage})(${variables.jsonObject}["${this.name}"], { ...${variables.options}, schema: ${this.typeSchemaVariable} })`,
    );
  }

  override fromRdfResourceValuesInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["fromRdfResourceValuesInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.name}:
        ${this.reusables.snippets.ShaclProperty_fromRdf}<${this.type.expression}, ${this.type.schema.type.expression}>({
          ...${variables.options},
          focusResource: ${variables.focusResource},
          ignoreRdfType: true,
          propertySchema: ${this._schema.expression},
          typeFromRdfResourceValues: ${this.type.fromRdfResourceValuesFunction.unannotatedUsage} 
        })`,
    );
  }

  override hashStatements({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["hashStatements"]
  >[0]): readonly Code[] {
    return [
      code`${this.type.hashFunction.annotatedUsage}(${variables.hasher}, ${variables.object}.${this.name});`,
    ];
  }

  override sparqlConstructTriplesExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["sparqlConstructTriplesExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.reusables.snippets.ShaclProperty_sparqlConstructTriples}(${{
        filter: this.filterProperty
          .map(({ name }) => code`${variables.filter}?.${name}`)
          .extract(),
        focusIdentifier: variables.focusIdentifier,
        ignoreRdfType: true,
        propertyName: this.name,
        propertySchema: this._schema.expression,
        typeSparqlConstructTriples:
          this.type.valueSparqlConstructTriplesFunction.unannotatedUsage,
        variablePrefix: variables.variablePrefix,
      }})`,
    );
  }

  override sparqlWherePatternsExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["sparqlWherePatternsExpression"]
  >[0]): ReturnType<
    ObjectType_AbstractProperty["sparqlWherePatternsExpression"]
  > {
    return Maybe.of({
      patterns: code`${this.reusables.snippets.ShaclProperty_sparqlWherePatterns}(${{
        filter: this.filterProperty
          .map(({ name }) => code`${variables.filter}?.${name}`)
          .extract(),
        focusIdentifier: variables.focusIdentifier,
        ignoreRdfType: true,
        preferredLanguages: variables.preferredLanguages,
        propertyName: this.name,
        propertySchema: this._schema.expression,
        typeSparqlWherePatterns:
          this.type.valueSparqlWherePatternsFunction.unannotatedUsage,
        variablePrefix: variables.variablePrefix,
      }})`,
    });
  }

  override toJsonObjectInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toJsonObjectInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.name}: (${this.type.toJsonValueFunction.unannotatedUsage})(${variables.object}.${this.name})`,
    );
  }

  override toLoggableInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toLoggableInitializer"]
  >[0]): Maybe<Code> {
    const { object: objectVariable, ...otherVariables } = variables;
    return Maybe.of(
      code`${literalOf(this.name)}: ${this.type.toLoggableExpression({ variables: { ...otherVariables, value: code`${objectVariable}.${this.name}` } })}`,
    );
  }

  override toRdfResourceValuesStatements({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toRdfResourceValuesStatements"]
  >[0]): readonly Code[] {
    switch (this.path.termType) {
      case "NamedNode":
        break;
      case "InversePath":
        if (this.path.path.termType === "NamedNode") {
          break;
        }
        return [];
      default:
        return [];
    }

    const propertyPath = this.objectType.name
      .map(() => code`${this._schema.expression}.path`)
      .orDefault(this.propertyPathToCode(this.path));

    const { object: objectVariable, ...otherVariables } = variables;

    return [
      code`${variables.resource}.add(${propertyPath}, ${this.type.toRdfResourceValuesExpression(
        {
          variables: {
            ...otherVariables,
            propertyPath,
            value: code`${objectVariable}.${this.name}`,
          },
        },
      )}, ${variables.graph});`,
    ];
  }

  override toStringInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toStringInitializer"]
  >[0]): Maybe<Code> {
    if (!this.display) {
      return Maybe.empty();
    }
    const { object: objectVariable, ...otherVariables } = variables;
    return Maybe.of(
      code`${literalOf(this.name)}: ${this.type.toStringExpression({ variables: { ...otherVariables, value: code`${objectVariable}.${this.name}` } })}`,
    );
  }

  override typeGuardExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["typeGuardExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${literalOf(this.name)} in ${variables.object} && ${this.type.typeGuardFunction.unannotatedUsage}(${variables.object}[${literalOf(this.name)}])`,
    );
  }

  private propertyPathToCode(propertyPath: PropertyPath): Code {
    switch (propertyPath.termType) {
      case "AlternativePath":
      case "SequencePath":
        return code`{ members: [${joinCode(
          propertyPath.members.map((member) => this.propertyPathToCode(member)),
          { on: "," },
        )}], termType: ${literalOf(propertyPath.termType)} }`;
      case "InversePath":
      case "OneOrMorePath":
      case "ZeroOrMorePath":
      case "ZeroOrOnePath":
        return code`{ path: ${this.propertyPathToCode(propertyPath.path)}, termType: ${literalOf(propertyPath.termType)} }`;
      case "NamedNode":
        return this.rdfjsTermExpression(propertyPath);
    }
  }
}
