import type { BlankNode, NamedNode } from "@rdfjs/types";
import { AbstractTermType } from "./AbstractTermType.js";
import { arrayEquals, termEquals } from "./equals.js";

/**
 * Abstract base class of identifier types (BlankNodeType, IdentifierType, IriType).
 *
 * ConstantTermT is the type of sh:hasValue and sh:in.
 * RuntimeTermT is the type of values at runtime.
 *
 * The two are differentiated because identifiers can have BlankNode or NamedNode values at runtime but only NamedNode values for sh:defaultValue et al.
 */
export abstract class AbstractIdentifierType<
  IdentifierT extends BlankNode | NamedNode,
> extends AbstractTermType<NamedNode, IdentifierT> {
  /**
   * If specified, an instance of this type must be a SHACL instance of all of the classes i.e.,
   * rdf:type/rdfs:subClassOf* every class.
   */
  readonly classes: readonly NamedNode[];

  abstract override readonly kind: "BlankNode" | "Identifier" | "Iri";

  constructor({
    classes,
    ...superParameters
  }: {
    classes: readonly NamedNode[];
  } & ConstructorParameters<
    typeof AbstractTermType<NamedNode, IdentifierT>
  >[0]) {
    super(superParameters);
    this.classes = classes;
  }

  override equals(other: AbstractIdentifierType<IdentifierT>): boolean {
    if (!super.equals(other)) {
      return false;
    }

    if (!arrayEquals(termEquals)(this.classes, other.classes)) {
      return false;
    }

    return true;
  }

  override toJSON() {
    return {
      ...super.toJSON(),
      hasValue: this.hasValue.extract(),
      in: this.in.length > 0 ? this.in : undefined,
      nodeKinds: [...this.nodeKinds],
    };
  }
}
