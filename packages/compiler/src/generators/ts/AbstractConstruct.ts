import type { Literal } from "@rdfjs/types";
import type { Logger } from "@rdfx/logger";
import type { LabelsByType } from "../../ast/LabelsByType.js";
import type { Reusables } from "./Reusables.js";
import { rdfjsTermExpression } from "./rdfjsTermExpression.js";
import type { TsGenerator } from "./TsGenerator.js";
import type { Code } from "./ts-poet-wrapper.js";

/**
 * Abstract base class for operations, properties, services, and types.
 */
export abstract class AbstractConstruct {
  protected readonly configuration: TsGenerator.Configuration;
  protected readonly logger: Logger;
  protected readonly reusables: Reusables;

  /**
   * Comment from rdfs:comments.
   */
  readonly comments: readonly Literal[];

  /**
   * LabelsByType from various sources.
   */
  readonly labels: LabelsByType;

  constructor({
    comments,
    configuration,
    labels,
    logger,
    reusables,
  }: {
    comments: readonly Literal[];
    configuration: TsGenerator.Configuration;
    labels: LabelsByType;
    logger: Logger;
    reusables: Reusables;
  }) {
    this.comments = comments;
    this.configuration = configuration;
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
}
