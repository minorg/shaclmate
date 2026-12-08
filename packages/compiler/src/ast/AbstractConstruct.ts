import type { Literal } from "@rdfjs/types";
import type { Comment } from "./Comment.js";
import { arrayEquals, termEquals } from "./equals.js";
import type { LabelsByType } from "./LabelsByType.js";
import { literalToJson } from "./literalToJson.js";

/**
 * Abstract base class for operations, services, and types.
 */
export abstract class AbstractConstruct {
  /**
   * Documentation comments from rdfs:comments.
   */
  readonly comments: readonly Comment[];

  /**
   * Human-readable labels from rdfs:labels.
   */
  readonly labels: LabelsByType;

  constructor({
    comments,
    labels,
  }: {
    comments: readonly Literal[];
    labels: LabelsByType;
  }) {
    this.comments = comments;
    this.labels = labels;
  }

  equals(other: AbstractConstruct): boolean {
    if (!arrayEquals(termEquals)(this.comments, other.comments)) {
      return false;
    }

    if (!this.labels.equals(other.labels)) {
      return false;
    }

    return true;
  }

  toJSON() {
    return {
      comments:
        this.comments.length > 0 ? this.comments.map(literalToJson) : undefined,
      labels: !this.labels.isEmpty ? this.labels.toJSON() : undefined,
    };
  }

  toString(): string {
    return JSON.stringify(this.toJSON());
  }
}
