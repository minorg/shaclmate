import { type IdentifierNodeKind, NodeKind } from "@shaclmate/shacl-ast";
import { rdf } from "@tpluscode/rdf-ns-builders";

import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { LabelsByType } from "../../../ast/LabelsByType.js";
import type { BlankNodeType } from "../BlankNodeType.js";
import type { IdentifierType } from "../IdentifierType.js";
import type { IriType } from "../IriType.js";
import { SchemaObject } from "../SchemaObject.js";
import { type Code, code, joinCode, literalOf } from "../ts-poet-wrapper.js";
import { ObjectType_AbstractProperty } from "./ObjectType_AbstractProperty.js";

export class ObjectType_IdentifierProperty extends ObjectType_AbstractProperty {
  override readonly kind = "Identifier";
  override readonly mutable = false;
  override readonly recursive = false;
  readonly type: BlankNodeType | IdentifierType | IriType;

  constructor({
    type,
    ...superParameters
  }: { type: BlankNodeType | IdentifierType | IriType } & Omit<
    ConstructorParameters<typeof ObjectType_AbstractProperty>[0],
    "comments" | "descriptions" | "labels"
  >) {
    super({
      ...superParameters,
      comments: [],
      descriptions: [],
      labels: LabelsByType.empty,
    });
    this.type = type;
  }

  @Memoize()
  override get createFunctionParameter(): Maybe<{
    hasQuestionToken: boolean;
    signature: Code;
  }> {
    let hasQuestionToken: boolean = false;
    const typeExpressions: Code[] = [code`(() => ${this.typeExpression})`];
    for (const type of this.type.fromJsFunction.unsafeCoerce().sourceTypes) {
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
    return Maybe.of(code`readonly ${this.name}: () => ${this.typeExpression};`);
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
    const syntheticNamePrefix = this.configuration.syntheticNamePrefix;
    invariant(this.name.startsWith(syntheticNamePrefix));
    return Maybe.of({
      args: Maybe.empty(),
      description: Maybe.empty(),
      name: `_${this.name.substring(syntheticNamePrefix.length)}`,
      resolve: code`(source) => ${this.reusables.imports.NTriplesIdentifier}.stringify(source.${this.name}())`,
      type: this.type.graphqlType.expression,
    });
  }

  @Memoize()
  override get hashFunctionParameter(): Maybe<Code> {
    return Maybe.of(
      code`readonly ${this.name}?: () => ${this.typeExpression};`,
    );
  }

  @Memoize()
  get jsonObjectMember(): ObjectType_AbstractProperty["jsonObjectMember"] {
    return Maybe.of({
      description: Maybe.empty(),
      label: Maybe.empty(),
      name: "@id",
      optional: false,
      recursive: this.recursive,
      type: this.type.jsonValueType,
      uiSchemaElement: Maybe.of(
        ({ variables }) =>
          code`{ label: "Identifier", scope: \`\${${variables.scopePrefix}}/properties/@id\`, type: "Control" }`,
      ),
    });
  }

  @Memoize()
  override get schema() {
    return Maybe.of(this._schema);
  }

  @Memoize()
  private get _schema(): SchemaObject<SchemaObject.UserDefinedType> {
    return new SchemaObject({
      properties: {
        kind: code`kind: ${literalOf(this.kind)}`,
        type: code`type: ${this.type.schema.expression}`,
      },
      type: new SchemaObject.UserDefinedType({
        members: {
          kind: code`readonly kind: ${literalOf(this.kind)}`,
          type: code`readonly type: ${this.type.schema.type.expression}`,
        },
        name: Maybe.empty(),
      }),
      variable: this.schemaVariable,
    });
  }

  @Memoize()
  private get typeExpression(): Code {
    return this.objectType.name
      .map((objectTypeAlias) => code`${objectTypeAlias}.Identifier`)
      .orDefault(this.type.expression);
  }

  @Memoize()
  private get typeSchemaVariable(): Code {
    return this.schemaVariable
      .map((schemaVariable) => code`${schemaVariable}.type`)
      .orDefault(this.type.schema.expression);
  }

  override createInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["createInitializer"]
  >[0]): Maybe<Code> {
    const nodeKinds = this.type.nodeKinds as ReadonlySet<IdentifierNodeKind>;

    let fromJsFunction: Code;
    if (nodeKinds.size === 2) {
      fromJsFunction = code`${this.reusables.snippets.Identifier_Thunk_fromJs}`;
    } else {
      invariant(nodeKinds.size === 1);
      if (nodeKinds.has("BlankNode")) {
        fromJsFunction = code`${this.reusables.snippets.BlankNode_Thunk_fromJs}`;
      } else if (this.type.in_.length > 0) {
        fromJsFunction = code`${this.reusables.snippets.ConstNamedNode_Thunk_fromJs}<${joinCode(
          this.type.in_.map((in_) => code`${literalOf(in_.value)}`),
          { on: " | " },
        )}>`;
      } else {
        fromJsFunction = code`${this.reusables.snippets.NamedNode_Thunk_fromJs}`;
      }
    }

    return Maybe.of(
      code`${this.name}: ${fromJsFunction}(${variables.parameters}.${this.name}, { defaultNamespace: ${variables.parameters}.${this.configuration.syntheticNamePrefix}defaultNamespace })`,
    );
  }

  override equalsExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["equalsExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(code`${this.reusables.snippets.propertyEquals}(
        { equalsFunction: ${this.type.equalsFunction.annotatedUsage}, name: ${literalOf(this.name)} },
        [left, ${variables.leftObject}.${this.name}()],
        [right, ${variables.rightObject}.${this.name}()],
      )`);
  }

  override filterExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["filterExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.type.filterFunction.annotatedUsage}(${variables.filter}.${this.name}, ${variables.object}.${this.name}())`,
    );
  }

  override fromJsonObjectInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["fromJsonObjectInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.name}: (${this.type.fromJsonValueFunction.unannotatedUsage})(${variables.jsonObject}["@id"], { ...${variables.options}, schema: ${this.typeSchemaVariable} })`,
    );
  }

  override fromRdfResourceValuesInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["fromRdfResourceValuesInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${this.name}: ${this.type.fromRdfResourceValuesFunction.annotatedUsage}(
          ${this.reusables.snippets.rdfResourceIdentifierValues}(${variables.focusResource}),
          { ...${variables.options}, focusResource: ${variables.focusResource}, propertyPath: ${this.rdfjsTermExpression(rdf.subject)}, schema: ${this.typeSchemaVariable} }
        ).chain(values => values.head())`,
    );
  }

  override hashStatements({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["hashStatements"]
  >[0]): readonly Code[] {
    return [
      code`if (${variables.object}.${this.name}) { ${variables.hasher}.update(${variables.object}.${this.name}().value); }`,
    ];
  }

  override sparqlConstructTriplesExpression(): Maybe<Code> {
    return Maybe.empty();
  }

  override sparqlWherePatternsExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["sparqlWherePatternsExpression"]
  >[0]) {
    return Maybe.of({
      condition: code`${variables.focusIdentifier}.termType === "Variable"`,
      patterns: code`${this.type.valueSparqlWherePatternsFunction.annotatedUsage}(${{
        filter: code`${variables.filter}?.${this.name}`,
        ignoreRdfType: true, // Unused
        preferredLanguages: variables.preferredLanguages,
        propertyPatterns: code`[]`,
        schema: this.typeSchemaVariable,
        valueVariable: variables.focusIdentifier,
        variablePrefix: variables.variablePrefix, // Unused
      }})`,
    });
  }

  override toJsonObjectInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toJsonObjectInitializer"]
  >[0]): Maybe<Code> {
    const nodeKinds = [...this.type.nodeKinds];
    const valueToNodeKinds = nodeKinds.map((nodeKind) => {
      switch (nodeKind) {
        case "BlankNode":
          return code`\`_:\${${variables.object}.${this.name}().value}\``;
        case "IRI":
          return code`${variables.object}.${this.name}().value`;
        default:
          throw new RangeError(nodeKind);
      }
    });
    if (valueToNodeKinds.length === 1) {
      return Maybe.of(code`"@id": ${valueToNodeKinds[0]}`);
    }
    invariant(valueToNodeKinds.length === 2);
    return Maybe.of(
      code`"@id": ${variables.object}.${this.name}().termType === "${NodeKind.toTermType(nodeKinds[0])}" ? ${valueToNodeKinds[0]} : ${valueToNodeKinds[1]}`,
    );
  }

  override toLoggableInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toLoggableInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${literalOf(this.name)}: ${this.type.toLoggableExpression({ variables: { value: code`${variables.object}.${this.name}()` } })}`,
    );
  }

  override toRdfResourceValuesStatements(): readonly Code[] {
    return [];
  }

  override toStringInitializer({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["toStringInitializer"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${literalOf(this.name)}: ${this.type.toStringExpression({ variables: { value: code`${variables.object}.${this.name}()` } })}`,
    );
  }

  override typeGuardExpression({
    variables,
  }: Parameters<
    ObjectType_AbstractProperty["typeGuardExpression"]
  >[0]): Maybe<Code> {
    return Maybe.of(
      code`${literalOf(this.name)} in ${variables.object} && typeof ${variables.object}[${literalOf(this.name)}] === "function" && ${this.type.typeGuardFunction.unannotatedUsage}(${variables.object}[${literalOf(this.name)}]())`,
    );
  }
}
