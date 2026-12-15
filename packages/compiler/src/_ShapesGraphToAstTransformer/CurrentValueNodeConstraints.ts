import type { Literal, NamedNode } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import {
  LiteralDecoder,
  LiteralFactory,
  literalDatatypeDefinitions,
} from "@rdfx/literal";
import { NodeKind } from "@shaclmate/shacl-ast";
import { rdf } from "@tpluscode/rdf-ns-builders";

import { Decimal } from "decimal.js";
import { Either, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";

import type * as input from "../input/index.js";

import { isPropertyShape } from "./isPropertyShape.js";

/**
 * Constraints that apply to the current value node.
 *
 * Constraint inheritance is calculated from the current stack of shapes that apply to the current value node.
 * The stack is reset whenever the value node changes i.e., when traversing into a property shape.
 */
export class CurrentValueNodeConstraints {
  private readonly stack: input.UndiscriminatedShape[] = [];

  #classes: readonly NamedNode[] = [];
  #datatype: Maybe<NamedNode> = Maybe.empty();
  #in: Maybe<readonly ConstantTerm[]> = Maybe.empty();
  #languageIn: Maybe<readonly string[]> = Maybe.empty();
  #maxExclusive: Maybe<Literal> = Maybe.empty();
  #maxInclusive: Maybe<Literal> = Maybe.empty();
  #maxLength: Maybe<bigint> = Maybe.empty();
  #minExclusive: Maybe<Literal> = Maybe.empty();
  #minInclusive: Maybe<Literal> = Maybe.empty();
  #minLength: Maybe<bigint> = Maybe.empty();
  #nodeKinds: Maybe<ReadonlySet<NodeKind>> = Maybe.empty();
  #patterns: readonly { readonly pattern: string; readonly flags: string }[] =
    [];

  get classes(): readonly NamedNode[] {
    return this.#classes;
  }

  get datatype(): Maybe<NamedNode> {
    return this.#datatype;
  }

  get defaultValue(): Maybe<Literal | NamedNode> {
    for (const shape of this.stack.toReversed()) {
      if (!isPropertyShape(shape)) {
        continue;
      }
      if (shape.defaultValue.isJust()) {
        return shape.defaultValue;
      }
    }
    return Maybe.empty();
  }

  get hasValues(): readonly (Literal | NamedNode)[] {
    const [bottom] = this.stack;
    return bottom && isPropertyShape(bottom) ? bottom.hasValues : [];
  }

  get in(): Maybe<readonly (Literal | NamedNode)[]> {
    return this.#in;
  }

  get languageIn(): Maybe<readonly string[]> {
    return this.#languageIn;
  }

  get maxCount(): Maybe<bigint> {
    const [bottom] = this.stack;
    return bottom && isPropertyShape(bottom) ? bottom.maxCount : Maybe.empty();
  }

  get maxExclusive(): Maybe<Literal> {
    return this.#maxExclusive;
  }

  get maxInclusive(): Maybe<Literal> {
    return this.#maxInclusive;
  }

  get maxLength(): Maybe<bigint> {
    return this.#maxLength;
  }

  get minCount(): Maybe<bigint> {
    const [bottom] = this.stack;
    return bottom && isPropertyShape(bottom) ? bottom.minCount : Maybe.empty();
  }

  get minExclusive(): Maybe<Literal> {
    return this.#minExclusive;
  }

  get minInclusive(): Maybe<Literal> {
    return this.#minInclusive;
  }

  get minLength(): Maybe<bigint> {
    return this.#minLength;
  }

  get nodeKinds(): Maybe<ReadonlySet<NodeKind>> {
    return this.#nodeKinds;
  }

  get patterns(): readonly {
    readonly pattern: string;
    readonly flags: string;
  }[] {
    return this.#patterns;
  }

  get uniqueLang(): boolean {
    const [bottom] = this.stack;
    return bottom && isPropertyShape(bottom)
      ? bottom.uniqueLang.orDefault(false)
      : false;
  }

  pop(shape: input.UndiscriminatedShape): this {
    const poppedShape = this.stack.pop();
    invariant(poppedShape, "stack is empty");
    invariant(
      Object.is(poppedShape, shape),
      "tried to pop wrong shape from stack",
    );
    this.recalculate().unsafeCoerce(); // Can't fail, since the push succeeded
    return this;
  }

  push(shape: input.UndiscriminatedShape): Either<Error, this> {
    invariant(
      this.stack.length === 0 || !isPropertyShape(shape),
      "property shape needs a new CurrentValueNodeConstraints",
    );
    invariant(
      !this.stack.some((stackShape) => Object.is(stackShape, shape)),
      "shape already on stack",
    );

    this.stack.push(shape);
    return this.recalculate()
      .ifLeft(() => {
        this.stack.pop();
      })
      .mapLeft(
        (error) => new Error(`${shape}: ${error.message}`, { cause: error }),
      );
  }

  private recalculate(): Either<Error, this> {
    return Either.encase(() => {
      const classes: NamedNode[] = [];
      let datatype: NamedNode | undefined;
      let in_: readonly ConstantTerm[] | undefined;
      let languageIn: readonly string[] | undefined;
      let maxExclusive: Literal | undefined;
      let maxInclusive: Literal | undefined;
      let maxLength: bigint | undefined;
      let minExclusive: Literal | undefined;
      let minInclusive: Literal | undefined;
      let minLength: bigint | undefined;
      let nodeKinds: ReadonlySet<NodeKind> | undefined;
      const patterns: { readonly pattern: string; readonly flags: string }[] =
        [];

      for (const shape of this.stack) {
        shape.nodeKind.map(NodeKind.fromIri).ifJust((shapeNodeKinds) => {
          nodeKinds = nodeKinds
            ? new Set(
                [...nodeKinds].filter((nodeKind) =>
                  shapeNodeKinds.has(nodeKind),
                ),
              )
            : shapeNodeKinds;
          if (nodeKinds.size === 0) {
            throw new Error("disjoint sh:nodeKind");
          }
        });

        for (const shapeClass of shape.classes) {
          if (!classes.some((class_) => class_.equals(shapeClass))) {
            classes.push(shapeClass);
          }
        }

        const shapeDatatype = shape.datatype.extract();
        if (shapeDatatype) {
          if (datatype && !datatype.equals(shapeDatatype)) {
            throw new Error("conflicting sh:datatype");
          }
          datatype = shapeDatatype;
        }

        const inLists: (readonly ConstantTerm[])[] = [];
        shape.in_.ifJust((inList) => inLists.push(inList));
        if (!isPropertyShape(shape)) {
          inLists.push(...shape.hasValues.map((hasValue) => [hasValue]));
        }
        for (const inList of inLists) {
          in_ =
            in_?.filter((term) => inList.some((other) => term.equals(other))) ??
            inList;
          if (in_.length === 0) {
            throw new Error("no value can satisfy sh:in/sh:hasValue");
          }
        }

        const shapeLanguageIn = shape.languageIn
          .extract()
          ?.map((languageIn) => languageIn.toLowerCase());
        if (shapeLanguageIn && shapeLanguageIn.length > 0) {
          languageIn = languageIn
            ? intersectLanguageRanges(languageIn, shapeLanguageIn)
            : shapeLanguageIn;
          if (languageIn.length === 0) {
            throw new Error("disjoint sh:languageIn");
          }
        }

        maxExclusive = tightenValueRangeMax(
          maxExclusive,
          shape.maxExclusive.extract(),
        );
        maxInclusive = tightenValueRangeMax(
          maxInclusive,
          shape.maxInclusive.extract(),
        );
        minExclusive = tightenValueRangeMin(
          minExclusive,
          shape.minExclusive.extract(),
        );
        minInclusive = tightenValueRangeMin(
          minInclusive,
          shape.minInclusive.extract(),
        );

        const shapeMaxLength = shape.maxLength.extract();
        if (shapeMaxLength !== undefined) {
          maxLength = bigintMin(shapeMaxLength, maxLength ?? shapeMaxLength);
        }

        const shapeMinLength = shape.minLength.extract();
        if (shapeMinLength !== undefined) {
          minLength = bigintMax(shapeMinLength, minLength ?? shapeMinLength);
        }

        const pattern = shape.pattern.extract();
        if (pattern !== undefined) {
          patterns.push({ pattern, flags: shape.flags.orDefault("") });
        }
      } // end shape loop

      // Check for conflicts between constraints
      const possibleNodeKinds: Set<NodeKind> = new Set(
        nodeKinds ?? ["BlankNode", "IRI", "Literal"],
      );
      const excludeNodeKinds = (
        constraint: string,
        ...excluded: NodeKind[]
      ) => {
        for (const nodeKind of excluded) {
          possibleNodeKinds.delete(nodeKind);
        }
        if (possibleNodeKinds.size === 0) {
          throw new Error(`${constraint} conflicts with other constraints`);
        }
      };

      if (classes.length > 0) {
        excludeNodeKinds("sh:class", "Literal");
      }
      if (datatype) {
        excludeNodeKinds("sh:datatype", "BlankNode", "IRI");
      }
      if (languageIn) {
        excludeNodeKinds("sh:languageIn", "BlankNode", "IRI");
      }
      if (maxExclusive || maxInclusive || minExclusive || minInclusive) {
        excludeNodeKinds("value range", "BlankNode", "IRI");
      }
      if (maxLength !== undefined) {
        excludeNodeKinds("sh:maxLength", "BlankNode");
      }
      if (minLength !== undefined) {
        excludeNodeKinds("sh:minLength", "BlankNode");
      }
      if (patterns.length > 0) {
        excludeNodeKinds("sh:pattern", "BlankNode");
      }

      if (languageIn && datatype && !datatype.equals(rdf.langString)) {
        throw new Error("sh:languageIn conflicts with sh:datatype");
      }

      if (datatype) {
        let datatypeZero: Literal | undefined;
        for (const bound of [
          maxExclusive,
          maxInclusive,
          minExclusive,
          minInclusive,
        ]) {
          if (bound) {
            if (!datatypeZero) {
              datatypeZero = zeroLiteral(datatype);
            }
            compareLiterals(bound, datatypeZero);
          }
        }
      }

      if (
        minLength !== undefined &&
        maxLength !== undefined &&
        minLength > maxLength
      ) {
        throw new Error("sh:minLength exceeds sh:maxLength");
      }

      for (const [min, minIsExclusive] of [
        [minInclusive, false],
        [minExclusive, true],
      ] as const) {
        for (const [max, maxIsExclusive] of [
          [maxInclusive, false],
          [maxExclusive, true],
        ] as const) {
          if (
            min &&
            max &&
            !isWithinValueRangeMax(min, max, minIsExclusive || maxIsExclusive)
          ) {
            throw new Error("empty value range");
          }
        }
      }

      const isTermValid = (term: ConstantTerm): boolean => {
        if (nodeKinds && !nodeKinds.has(NodeKind.fromTermType(term.termType))) {
          return false;
        }

        const termLength = [...term.value].length;

        if (minLength !== undefined && termLength < minLength) {
          return false;
        }

        if (maxLength !== undefined && termLength > maxLength) {
          return false;
        }

        if (term.termType === "Literal" && classes.length > 0) {
          return false;
        }

        if (term.termType !== "Literal") {
          // These constraints can only be met by literals
          return !(
            datatype ||
            languageIn ||
            maxExclusive ||
            maxInclusive ||
            minExclusive ||
            minInclusive
          );
        }

        if (datatype && !term.datatype.equals(datatype)) {
          return false;
        }

        const termLanguage = term.language.toLowerCase();
        if (
          languageIn &&
          !languageIn.some((range) => matchesLanguageRange(termLanguage, range))
        ) {
          return false;
        }

        try {
          return (
            isWithinValueRangeMin(term, minExclusive, true) &&
            isWithinValueRangeMin(term, minInclusive, false) &&
            isWithinValueRangeMax(term, maxExclusive, true) &&
            isWithinValueRangeMax(term, maxInclusive, false)
          );
        } catch {
          return false;
        }
      };

      const validIn = in_?.filter(isTermValid);
      if (validIn && validIn.length === 0) {
        throw new Error(
          "no sh:in/sh:hasValue term satisfies other constraints",
        );
      }

      const isTermIn = (term: ConstantTerm): boolean =>
        in_?.some((other) => other.equals(term)) ?? true;

      const defaultValue = this.defaultValue.extract();
      if (
        defaultValue &&
        (!isTermValid(defaultValue) || !isTermIn(defaultValue))
      ) {
        throw new Error("sh:defaultValue is invalid");
      }

      const hasValues = this.hasValues;
      if (!hasValues.every((term) => isTermValid(term) && isTermIn(term))) {
        throw new Error("a required sh:hasValue term is invalid");
      }

      const requiredCount = bigintMax(
        this.minCount.orDefault(0n),
        BigInt(hasValues.length),
      );
      if (
        requiredCount > this.maxCount.orDefault(BigInt(Number.MAX_SAFE_INTEGER))
      ) {
        throw new Error("required values exceed sh:maxCount");
      }
      if (validIn && requiredCount > validIn.length) {
        throw new Error("sh:minCount exceeds the number of valid sh:in values");
      }

      this.#classes = classes;
      this.#datatype = Maybe.fromNullable(datatype);
      this.#in = Maybe.fromNullable(in_);
      this.#languageIn = Maybe.fromNullable(languageIn);
      this.#maxExclusive = Maybe.fromNullable(maxExclusive);
      this.#maxInclusive = Maybe.fromNullable(maxInclusive);
      this.#maxLength = Maybe.fromNullable(maxLength);
      this.#minExclusive = Maybe.fromNullable(minExclusive);
      this.#minInclusive = Maybe.fromNullable(minInclusive);
      this.#minLength = Maybe.fromNullable(minLength);
      this.#nodeKinds = Maybe.fromNullable(nodeKinds);
      this.#patterns = patterns;

      return this;
    });
  }
}

type ConstantTerm = Literal | NamedNode;

function bigintMax(left: bigint, right: bigint): bigint {
  return left > right ? left : right;
}

function bigintMin(left: bigint, right: bigint): bigint {
  return left < right ? left : right;
}

/**
 * Compare two literals, returning -1 if left < right, 1 if left > right, 0 if equal.
 *
 * Throws an error if the literals aren't comparable.
 */
function compareLiterals(left: Literal, right: Literal): number {
  try {
    for (const literalDecoder of [
      LiteralDecoder.decodeBigDecimalLiteral,
      LiteralDecoder.decodeDateTimeLiteral,
      LiteralDecoder.decodeDateLiteral,
    ]) {
      const leftDecoded = literalDecoder(left).extract();
      if (leftDecoded instanceof Error) {
        continue;
      }
      const rightDecoded = literalDecoder(right).unsafeCoerce();
      if (leftDecoded instanceof Decimal) {
        return leftDecoded.comparedTo(rightDecoded as Decimal);
      }
      return leftDecoded.getTime() - (rightDecoded as Date).getTime();
    }

    throw new Error(`unrecognized literal datatype ${left.datatype.value}`);
  } catch (e) {
    throw new Error(
      `unable to compare ${left.datatype.value} and ${right.datatype.value} literals`,
      { cause: e },
    );
  }
}

function intersectLanguageRanges(
  left: readonly string[],
  right: readonly string[],
): string[] {
  const result = new Set<string>();
  for (const a of left) {
    for (const b of right) {
      if (matchesLanguageRange(a, b)) {
        result.add(a);
      } else if (matchesLanguageRange(b, a)) {
        result.add(b);
      }
    }
  }
  return [...result];
}

function isWithinValueRangeMax(
  value: Literal,
  max: Literal | undefined,
  exclusive: boolean,
): boolean {
  if (!max) {
    return true;
  }
  const order = compareLiterals(value, max);
  return exclusive ? order < 0 : order <= 0;
}

function isWithinValueRangeMin(
  value: Literal,
  min: Literal | undefined,
  exclusive: boolean,
): boolean {
  if (!min) {
    return true;
  }
  const order = compareLiterals(value, min);
  return exclusive ? order > 0 : order >= 0;
}

function matchesLanguageRange(language: string, range: string): boolean {
  return language === range || language.startsWith(`${range}-`);
}

function tightenValueRangeMax(
  current: Literal | undefined,
  next: Literal | undefined,
): Literal | undefined {
  if (!current || !next) {
    return current ?? next;
  }
  return compareLiterals(next, current) < 0 ? next : current;
}

function tightenValueRangeMin(
  current: Literal | undefined,
  next: Literal | undefined,
): Literal | undefined {
  if (!current || !next) {
    return current ?? next;
  }
  return compareLiterals(next, current) > 0 ? next : current;
}

export function zeroLiteral(datatype: NamedNode): Literal {
  const literalFactory = new LiteralFactory({ dataFactory });
  const literalDatatypeDefinition = literalDatatypeDefinitions[datatype.value];
  if (!literalDatatypeDefinition) {
    throw new Error(`unrecognized literal datatype ${datatype.value}`);
  }
  switch (literalDatatypeDefinition.kind) {
    case "bigdecimal":
      return literalFactory.bigdecimal(new Decimal(0));
    case "bigint":
      return literalFactory.bigint(0n);
    case "boolean":
      return literalFactory.boolean(false);
    case "date":
    case "datetime":
      return literalFactory.date(new Date(0));
    case "float":
    case "int":
      return literalFactory.number(0);
    case "string":
      return literalFactory.string("");
  }
}
