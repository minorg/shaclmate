import type { Literal } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import type { Logger } from "@rdfx/logger";
import { xsd } from "@tpluscode/rdf-ns-builders";
import { Maybe } from "purify-ts";
import { Memoize } from "typescript-memoize";
import * as ast from "../../ast/index.js";
import type { CodeThunk } from "./CodeThunk.js";
import type { Reusables } from "./Reusables.js";
import { rdfjsTermExpression } from "./rdfjsTermExpression.js";
import type { TsGenerator } from "./TsGenerator.js";
import { arrayOf, type Code, code } from "./ts-poet-wrapper.js";

/**
 * Abstract base class for operations, properties, services, and types.
 */
export abstract class AbstractConstruct {
  protected readonly configuration: TsGenerator.Configuration;
  protected readonly logger: Logger;
  protected readonly reusables: Reusables;

  /**
   * Comments from rdfs:comments.
   */
  readonly comments: readonly Literal[];

  /**
   * Descriptions from sh:description.
   */
  readonly descriptions: readonly Literal[];

  /**
   * LabelsByType from various sources.
   */
  readonly labels: AbstractConstruct.LabelsByType;

  constructor({
    comments,
    configuration,
    descriptions,
    labels,
    logger,
    reusables,
  }: {
    comments: readonly Literal[];
    configuration: TsGenerator.Configuration;
    descriptions: readonly Literal[];
    labels: AbstractConstruct.LabelsByType;
    logger: Logger;
    reusables: Reusables;
  }) {
    this.comments = comments;
    this.configuration = configuration;
    this.descriptions = descriptions;
    this.labels = labels;
    this.logger = logger;
    this.reusables = reusables;
    this.rdfjsTermExpression = rdfjsTermExpression.bind({
      imports: this.reusables.imports,
      logger: this.logger,
      snippets: this.reusables.snippets,
    });
  }

  protected readonly rdfjsTermExpression: (
    parameters: Parameters<typeof rdfjsTermExpression>[0],
  ) => Code;

  @Memoize()
  protected get comment(): Maybe<string> {
    for (const candidateLiterals of [
      this.comments,
      this.descriptions,
      this.labels.preferred,
      this.labels.unqualified,
    ]) {
      if (candidateLiterals.length === 0) {
        continue;
      }

      let commentString: string | undefined;
      for (const language of this.configuration.preferredLanguages) {
        const languageLiterals = candidateLiterals.filter(
          (comment) => comment.language === language,
        );
        if (languageLiterals.length === 0) {
          continue;
        }
        commentString = languageLiterals
          .map((comment) => comment.value)
          .join("\n");
        break;
      }
      if (!commentString) {
        commentString = candidateLiterals[0].value;
      }
      return Maybe.of(
        `/**\n${commentString
          .trim()
          .split(/\r?\n|\r|\n/g)
          .map((line) => ` * ${line}`)
          .join("\n")}\n **/\n`,
      );
    }
    return Maybe.empty();
  }

  @Memoize()
  protected get description(): Maybe<string> {
    for (const candidateLiterals of [this.descriptions]) {
      for (const language of this.configuration.preferredLanguages) {
        for (const candidateLiteral of candidateLiterals) {
          if (candidateLiteral.language === language) {
            return Maybe.of(candidateLiteral.value);
          }
        }
      }
    }
    return Maybe.empty();
  }

  @Memoize()
  protected get label(): Maybe<string> {
    for (const candidateLiterals of [
      this.labels.preferred,
      this.labels.unqualified,
      this.labels.name,
    ]) {
      for (const language of this.configuration.preferredLanguages) {
        for (const candidateLiteral of candidateLiterals) {
          if (candidateLiteral.language === language) {
            return Maybe.of(candidateLiteral.value);
          }
        }
      }
    }
    return Maybe.empty();
  }

  protected labelsSchemaObject({
    thisName,
  }: {
    thisName: Maybe<string>;
  }): Partial<Record<AbstractConstruct.LabelType, CodeThunk>> {
    const labelsSchemaObject: Partial<
      Record<AbstractConstruct.LabelType, CodeThunk>
    > = {};
    for (const [labelType, labels] of this.labels.entries()) {
      // If the "name" labels array solely consist of this construct's name, omit it.
      if (
        thisName.isJust() &&
        labelType === "name" &&
        labels.length === 1 &&
        labels[0].equals(dataFactory.literal(thisName.extract()!))
      ) {
        continue;
      }
      labelsSchemaObject[labelType] =
        code`${arrayOf(...labels.map((label) => (label.datatype.equals(xsd.string) ? label.value : this.rdfjsTermExpression(label))))}`;
    }
    return labelsSchemaObject;
  }
}

export namespace AbstractConstruct {
  export type LabelsByType = ast.LabelsByType;
  export const LabelsByType = ast.LabelsByType;
  export type LabelType = ast.LabelType;
}
