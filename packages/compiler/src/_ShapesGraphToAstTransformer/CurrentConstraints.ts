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
import { Either, Maybe, NonEmptyList } from "purify-ts";
import { invariant } from "ts-invariant";

import type * as input from "../input/index.js";

import { isPropertyShape } from "./isPropertyShape.js";

/**
 * Constraints that currently apply to the shape being transformed.
 *
 * The set of constraints is calculated from a stack of currently applicable shapes.
 *
 * The bottom of the stack / the starting set of constraints is either:
 * - a property shape, which resets the value node; or
 * - a node shape with an IRI identifier, which delimits boundaries in code generation
 *
 * Instances of this class are immutable. The push operation returns a new instance (copy-on-write).
 * Constraint compatibility is checked when a shape is pushed on the stack.
 *
 * No constraints are inferred, which means that
 *  - a constraint with a Some value was explicitly specified somewhere in the stack
 *  - a constraint with a Nothing value wasn't explicitly specified anywhere in the stack
 */
export class CurrentConstraints {
  private readonly shapeStack: readonly input.UndiscriminatedShape[];

  static readonly empty: CurrentConstraints = new CurrentConstraints({
    classes: Maybe.empty(),
    datatype: Maybe.empty(),
    defaultValue: Maybe.empty(),
    in: Maybe.empty(),
    hasValues: Maybe.empty(),
    languageIn: Maybe.empty(),
    maxCount: Maybe.empty(),
    maxExclusive: Maybe.empty(),
    maxInclusive: Maybe.empty(),
    maxLength: Maybe.empty(),
    minCount: Maybe.empty(),
    minExclusive: Maybe.empty(),
    minInclusive: Maybe.empty(),
    minLength: Maybe.empty(),
    nodeKinds: Maybe.empty(),
    patterns: Maybe.empty(),
    shapeStack: [],
    uniqueLang: Maybe.empty(),
  });

  readonly classes: Maybe<NonEmptyList<NamedNode>>;
  readonly datatype: Maybe<NamedNode>;
  readonly defaultValue: Maybe<Literal | NamedNode>;
  readonly hasValues: Maybe<NonEmptyList<ConstantTerm>>;
  readonly in: Maybe<NonEmptyList<ConstantTerm>>;
  readonly languageIn: Maybe<NonEmptyList<string>>;
  readonly maxCount: Maybe<bigint>;
  readonly maxExclusive: Maybe<Literal>;
  readonly maxInclusive: Maybe<Literal>;
  readonly maxLength: Maybe<bigint>;
  readonly minCount: Maybe<bigint>;
  readonly minExclusive: Maybe<Literal>;
  readonly minInclusive: Maybe<Literal>;
  readonly minLength: Maybe<bigint>;
  readonly nodeKinds: Maybe<ReadonlySet<NodeKind>>;
  readonly patterns: Maybe<
    NonEmptyList<{
      readonly pattern: string;
      readonly flags: string;
    }>
  >;
  readonly uniqueLang: Maybe<boolean>;

  private constructor(parameters: {
    classes: Maybe<NonEmptyList<NamedNode>>;
    datatype: Maybe<NamedNode>;
    defaultValue: Maybe<ConstantTerm>;
    in: Maybe<NonEmptyList<ConstantTerm>>;
    hasValues: Maybe<NonEmptyList<ConstantTerm>>;
    languageIn: Maybe<NonEmptyList<string>>;
    maxCount: Maybe<bigint>;
    maxExclusive: Maybe<Literal>;
    maxInclusive: Maybe<Literal>;
    maxLength: Maybe<bigint>;
    minCount: Maybe<bigint>;
    minExclusive: Maybe<Literal>;
    minInclusive: Maybe<Literal>;
    minLength: Maybe<bigint>;
    nodeKinds: Maybe<ReadonlySet<NodeKind>>;
    patterns: Maybe<
      NonEmptyList<{
        readonly pattern: string;
        readonly flags: string;
      }>
    >;
    shapeStack: readonly input.UndiscriminatedShape[];
    uniqueLang: Maybe<boolean>;
  }) {
    this.classes = parameters.classes;
    this.datatype = parameters.datatype;
    this.defaultValue = parameters.defaultValue;
    this.hasValues = parameters.hasValues;
    this.in = parameters.in;
    this.languageIn = parameters.languageIn;
    this.maxCount = parameters.maxCount;
    this.maxExclusive = parameters.maxExclusive;
    this.maxInclusive = parameters.maxInclusive;
    this.maxLength = parameters.maxLength;
    this.minCount = parameters.minCount;
    this.minExclusive = parameters.minExclusive;
    this.minInclusive = parameters.minInclusive;
    this.minLength = parameters.minLength;
    this.nodeKinds = parameters.nodeKinds;
    this.patterns = parameters.patterns;
    this.shapeStack = parameters.shapeStack;
    this.uniqueLang = parameters.uniqueLang;
  }

  get isEmpty(): boolean {
    return this.shapeStack.length === 0;
  }

  /**
   * Ensure the given shape is at the top of the stack.
   */
  ensureTopShape(shape: input.UndiscriminatedShape): void {
    invariant(
      this.shapeStack.length > 0 && Object.is(this.shapeStack.at(-1), shape),
    );
  }

  /**
   * Push a new shape onto the stack and recalculate the current value node's constraints.
   *
   * Returns a new instance of this class rather than mutating the old instance.
   * The old instance can simply be discarded without explicitly popping the stack.
   */
  push(shape: input.UndiscriminatedShape): Either<Error, CurrentConstraints> {
    let shapeStackWithNewShape: input.UndiscriminatedShape[];
    if (isPropertyShape(shape)) {
      shapeStackWithNewShape = [shape];
    } else if (shape.$identifier().termType === "NamedNode") {
      shapeStackWithNewShape = [shape];
    } else {
      invariant(
        !this.shapeStack.some((stackShape) => Object.is(stackShape, shape)),
        "shape already on stack",
      );
      shapeStackWithNewShape = this.shapeStack.concat(shape);
    }

    return Either.encase(() => {
      const classes: NamedNode[] = [];
      let datatype: NamedNode | undefined;
      let defaultValue: ConstantTerm | undefined;
      let in_: readonly ConstantTerm[] | undefined;
      let languageIn: readonly string[] | undefined;
      let hasValues: readonly ConstantTerm[] = [];
      let maxCount: bigint | undefined;
      let maxExclusive: Literal | undefined;
      let maxInclusive: Literal | undefined;
      let maxLength: bigint | undefined;
      let minCount: bigint | undefined;
      let minExclusive: Literal | undefined;
      let minInclusive: Literal | undefined;
      let minLength: bigint | undefined;
      let nodeKinds: ReadonlySet<NodeKind> | undefined;
      const patterns: { readonly pattern: string; readonly flags: string }[] =
        [];
      let uniqueLang: boolean | undefined;

      // Get constraints that apply to all values of a property, such as sh:hasValue.
      // These can only come from a property shape and there can only be one property shape in the stack, at the bottom.
      const bottomShape = shapeStackWithNewShape[0];
      if (isPropertyShape(bottomShape)) {
        hasValues = bottomShape.hasValues.concat();
        maxCount = bottomShape.maxCount.extract();
        minCount = bottomShape.minCount.extract();
        uniqueLang = bottomShape.uniqueLang.extract();
      }

      // Iterate the shape stack from the top-down to get the innermost sh:defaultValue.
      for (const shape of shapeStackWithNewShape.toReversed()) {
        if (isPropertyShape(shape)) {
          defaultValue = shape.defaultValue.extract();
          if (defaultValue) {
            break;
          }
        }
      }

      // Iterate the shape stack from the bottom-up/outer-to-inner to calculate per-value constraints such as sh:class.
      for (const shape of shapeStackWithNewShape) {
        const shapeNodeKinds = shape.nodeKind.map(NodeKind.fromIri).extract();
        if (shapeNodeKinds) {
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
        }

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

      if (
        defaultValue &&
        (!isTermValid(defaultValue) || !isTermIn(defaultValue))
      ) {
        throw new Error("sh:defaultValue is invalid");
      }

      if (!hasValues.every((term) => isTermValid(term) && isTermIn(term))) {
        throw new Error("a required sh:hasValue term is invalid");
      }

      const requiredCount = bigintMax(minCount ?? 0n, BigInt(hasValues.length));
      if (requiredCount > (maxCount ?? BigInt(Number.MAX_SAFE_INTEGER))) {
        throw new Error("required values exceed sh:maxCount");
      }
      if (validIn && requiredCount > validIn.length) {
        throw new Error("sh:minCount exceeds the number of valid sh:in values");
      }

      return new CurrentConstraints({
        classes: NonEmptyList.fromArray(classes),
        datatype: Maybe.fromNullable(datatype),
        defaultValue: Maybe.fromNullable(defaultValue),
        hasValues: NonEmptyList.fromArray(hasValues),
        in: NonEmptyList.fromArray(in_ ?? []),
        languageIn: NonEmptyList.fromArray(languageIn ?? []),
        maxCount: Maybe.fromNullable(maxCount),
        maxExclusive: Maybe.fromNullable(maxExclusive),
        maxInclusive: Maybe.fromNullable(maxInclusive),
        maxLength: Maybe.fromNullable(maxLength),
        minCount: Maybe.fromNullable(minCount),
        minExclusive: Maybe.fromNullable(minExclusive),
        minInclusive: Maybe.fromNullable(minInclusive),
        minLength: Maybe.fromNullable(minLength),
        nodeKinds: Maybe.fromNullable(nodeKinds),
        patterns: NonEmptyList.fromArray(patterns),
        shapeStack: shapeStackWithNewShape,
        uniqueLang: Maybe.fromNullable(uniqueLang),
      });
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
 * Compare two literals, returning:
 *  < 0 if left < right
 *  > 0 if left > right
 *  0 if equal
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
