import type { NodeKind } from "@shaclmate/shacl-ast";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { AbstractType } from "./AbstractType.js";
import type { BlankNodeType } from "./BlankNodeType.js";
import type { DiscriminatedUnionType } from "./DiscriminatedUnionType.js";
import type { IdentifierType } from "./IdentifierType.js";
import type { IntersectionType } from "./IntersectionType.js";
import type { IriType } from "./IriType.js";
import type { ListType } from "./ListType.js";
import type { LiteralType } from "./LiteralType.js";
import type { StructType } from "./StructType.js";
import type { TermType } from "./TermType.js";
import type { Type } from "./Type.js";

/**
 * A compound of types, such as an intersection or union.
 *
 * Compound = combining types at the type level e.g., functions, intersections, unions
 * Composite = combining values at runtime (e.g., arrays, structs whose members have the same type)
 */
export abstract class AbstractCompoundType<
  MemberT extends AbstractCompoundType.Member<MemberTypeT>,
  MemberTypeT extends AbstractCompoundType.MemberType,
> extends AbstractType {
  private finalized: boolean = false;

  /**
   * If true, declarations associated with this type should be exported from the generated module(s).
   *
   * Corresponds to the export keyword in TypeScript.
   * Defaults to true.
   */
  readonly export: boolean;

  /**
   * Members.
   *
   * Mutable to support cycle-handling logic in the compiler.
   */
  readonly #members: MemberT[] = [];

  /**
   * Type discriminant
   */
  abstract override readonly kind: "Intersection" | "DiscriminatedUnion";

  /**
   * Was this type synthesized or did it come from SHACL?
   */
  readonly synthetic: boolean;

  constructor({
    synthetic,
    ...superParameters
  }: {
    export: boolean;
    synthetic: boolean;
  } & ConstructorParameters<typeof AbstractType>[0]) {
    super(superParameters);
    this.export = superParameters["export"];
    this.synthetic = synthetic;
  }

  get members(): readonly MemberT[] {
    invariant(
      this.finalized,
      "compound type is not finalized, can't get members",
    );
    return this.#members;
  }

  @Memoize()
  override get nodeKinds(): ReadonlySet<NodeKind> {
    const nodeKinds = new Set<NodeKind>();
    for (const member of this.members) {
      for (const nodeKind of member.type.nodeKinds) {
        nodeKinds.add(nodeKind);
      }
    }
    return nodeKinds;
  }

  override get recursive(): boolean {
    return this.members.some((member) => member.type.recursive);
  }

  addMember(member: MemberT): void {
    invariant(
      !this.finalized,
      "compound type is not finalized, can't add an additional member",
    );
    this.#members.push(member);
  }

  override equals(other: AbstractCompoundType<MemberT, MemberTypeT>): boolean {
    // return arrayEquals(Type.equals)(this.memberTypes, other.memberTypes);
    // Don't recurse
    return this.shapeIdentifier.equals(other.shapeIdentifier);
  }

  finalize(): void {
    this.finalized = true;
  }
}

export namespace AbstractCompoundType {
  export interface Member<TypeT extends MemberType> {
    readonly type: TypeT;
  }

  export type MemberType =
    | BlankNodeType
    | DiscriminatedUnionType
    | IdentifierType
    | IntersectionType
    | IriType
    | ListType
    | LiteralType
    | StructType
    | TermType;

  export function isMemberType(type: Type): type is MemberType {
    switch (type.kind) {
      case "BlankNode":
      case "DiscriminatedUnion":
      case "Identifier":
      case "Intersection":
      case "Iri":
      case "List":
      case "Literal":
      case "Struct":
      case "Term":
        return true;
      case "DefaultValue":
      case "LazyOption":
      case "LazySet":
      case "Lazy":
      case "Option":
      case "Set":
        return false;
    }
  }
}
