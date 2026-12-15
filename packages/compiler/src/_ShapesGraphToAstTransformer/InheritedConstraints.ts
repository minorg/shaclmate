import type { Literal, NamedNode } from "@rdfjs/types";

import { Either, Left, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";

import type * as input from "../input/index.js";

import { isPropertyShape } from "./isPropertyShape.js";

/**
 * Stack of shapes that apply to the current value node.
 *
 * It's reset whenever the value node changes i.e., when traversing into a property shape.
 */
export class InheritedConstraints {
  private readonly stack: input.UndiscriminatedShape[] = [];

  #datatype: Maybe<NamedNode> = Maybe.empty();
  #in: Maybe<readonly (Literal | NamedNode)[]> = Maybe.empty();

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

  get maxCount(): Maybe<bigint> {
    const [bottom] = this.stack;
    return bottom && isPropertyShape(bottom) ? bottom.maxCount : Maybe.empty();
  }

  get minCount(): Maybe<bigint> {
    const [bottom] = this.stack;
    return bottom && isPropertyShape(bottom) ? bottom.minCount : Maybe.empty();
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
      "property shape needs a new InheritedConstraints",
    );
    invariant(
      !this.stack.some((stackShape) => Object.is(stackShape, shape)),
      "shape already on stack",
    );

    this.stack.push(shape);
    return this.recalculate().ifLeft(() => {
      this.stack.pop();
    });
  }

  private recalculate(): Either<Error, this> {
    let datatype: NamedNode | undefined;
    let in_: readonly (Literal | NamedNode)[] | undefined;

    for (const shape of this.stack) {
      const shapeDatatype = shape.datatype.extract();
      if (shapeDatatype) {
        if (datatype && !datatype.equals(shapeDatatype)) {
          return Left(
            new Error(
              `conflicting sh:datatype: ${datatype.value} and ${shapeDatatype.value}`,
            ),
          );
        }
        datatype = shapeDatatype;
      }

      const inConstraints: (readonly (Literal | NamedNode)[])[] = [];
      shape.in_.ifJust((terms) => inConstraints.push(terms));
      if (!isPropertyShape(shape)) {
        inConstraints.push(...shape.hasValues.map((hasValue) => [hasValue]));
      }

      for (const terms of inConstraints) {
        in_ =
          in_?.filter((term) => terms.some((other) => term.equals(other))) ??
          terms;
        if (in_.length === 0) {
          return Left(new Error("no value can satisfy sh:in/sh:hasValue"));
        }
      }
    }

    if (datatype && in_) {
      in_ = in_.filter(
        (term) => term.termType === "Literal" && term.datatype.equals(datatype),
      );
      if (in_.length === 0) {
        return Left(
          new Error(`no sh:in/sh:hasValue term has datatype ${datatype.value}`),
        );
      }
    }

    this.#datatype = Maybe.fromNullable(datatype);
    this.#in = Maybe.fromNullable(in_);

    return Either.of(this);
  }
}
