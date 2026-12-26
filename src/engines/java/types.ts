// Tipos, símbolos, subtipagem, captura, menor supertipo comum e variáveis de inferência
// (JLS 4, 5 e 18, na parte que o subconjunto usa).
import type { ClassDecl, Const, MethodDecl } from "./ast";
import { F } from "./ast";
import { plainNames, type Source } from "./source";

export type PrimName =
  "int" | "long" | "double" | "float" | "boolean" | "char" | "byte" | "short" | "void";
export interface PrimT {
  tag: "prim";
  name: PrimName;
}
export interface ClassT {
  tag: "class";
  sym: ClassSym;
  /** Vazio quando a classe não é genérica ou quando o tipo é cru (raw). */
  args: readonly Type[];
}
export interface ArrayT {
  tag: "array";
  elem: Type;
}
export interface Wild {
  tag: "wild";
  kind: "?" | "extends" | "super";
  bound?: Type;
}
export interface InterT {
  tag: "inter";
  parts: Type[];
}
export interface NullT {
  tag: "null";
}
export interface ErrT {
  tag: "err";
}
export class TVar {
  readonly tag = "tvar" as const;
  upper: Type = ERR;
  lower?: Type;
  /** Origem, quando veio de captura de curinga. */
  wild?: Wild;
  /** "class Caixa" ou "method <T>maior(T,T)", para a mensagem. */
  owner = "";
  constructor(readonly name: string) {}
}
export type Type = PrimT | ClassT | ArrayT | Wild | InterT | NullT | ErrT | TVar | IVar;

const prim = (name: PrimName): PrimT => ({ tag: "prim", name });
export const INT = prim("int");
export const LONG = prim("long");
export const DOUBLE = prim("double");
export const FLOAT = prim("float");
export const BOOL = prim("boolean");
export const CHAR = prim("char");
export const BYTE = prim("byte");
export const SHORT = prim("short");
export const VOID = prim("void");
export const NULL: NullT = { tag: "null" };
export const ERR: ErrT = { tag: "err" };
export const PRIM_BY_NAME: Record<string, PrimT> = {
  int: INT,
  long: LONG,
  double: DOUBLE,
  float: FLOAT,
  boolean: BOOL,
  char: CHAR,
  byte: BYTE,
  short: SHORT,
  void: VOID,
};

let nextId = 1;
export const freshId = (): number => nextId++;

export interface VarSym {
  name: string;
  type: Type;
  kind: "local" | "param" | "field";
  flags: number;
  owner?: ClassSym;
  cv?: Const;
  pos: number;
  /** Local: já foi alterada depois da primeira atribuição (deixa de ser efetivamente final). */
  mutated?: boolean;
  /** Local: declarada com valor inicial (ou parâmetro). */
  init?: boolean;
  /** Lambda, corpo de classe ou método em que a local vive. */
  scope?: object;
  /** Índice do campo no objeto, ou da estática na classe. */
  idx: number;
  resource?: boolean;
  /** Constante de enum. */
  ordinal?: number;
  constExpr?: () => Const | undefined;
}

export type NativeFn = (...a: never[]) => unknown;

export class MethodSym {
  readonly id = freshId();
  tparams: TVar[] = [];
  params: Type[] = [];
  pnames: string[] = [];
  ret: Type = VOID;
  throws: Type[] = [];
  decl?: MethodDecl;
  /** Parâmetros ocultos: índices de campos de record gerados etc. */
  auto?: "canon" | "accessor" | "values" | "valueOf" | "toString" | "hashCode" | "equals" | "ctor";
  native?: NativeFn;
  code?: unknown;
  constructor(
    readonly name: string,
    readonly owner: ClassSym,
    public flags: number,
  ) {}
  get isStatic(): boolean {
    return (this.flags & F.STATIC) !== 0;
  }
  get isAbstract(): boolean {
    return (this.flags & F.ABSTRACT) !== 0;
  }
  get varargs(): boolean {
    return (this.flags & F.VARARGS) !== 0;
  }
  get isCtor(): boolean {
    return this.name === "<init>";
  }
}

export class ClassSym {
  readonly id = freshId();
  kind: ClassDecl["kind"] = "class";
  flags = 0;
  outer: ClassSym | null = null;
  pkg = "";
  tparams: TVar[] = [];
  /** Parâmetros de tipo próprios e os da classe externa, quando esta é interna não estática. */
  allT: TVar[] = [];
  sup: ClassT | null = null;
  ifs: ClassT[] = [];
  fields = new Map<string, VarSym>();
  methods = new Map<string, MethodSym[]>();
  ctors: MethodSym[] = [];
  classes = new Map<string, ClassSym>();
  comps: VarSym[] = [];
  consts: VarSym[] = [];
  permits: ClassSym[] = [];
  decl?: ClassDecl;
  lib = false;
  local = false;
  anon = false;
  /** Tem referência para o objeto da classe externa. */
  inner = false;
  /** Variáveis locais capturadas (classe local ou anônima). */
  caps = new Map<VarSym, VarSym>();
  type: ClassT;
  /** 0 declarada, 1 cabeçalho em andamento, 2 cabeçalho pronto, 3 membros prontos. */
  stage = 0;
  completer?: (c: ClassSym, stage: 2 | 3) => void;
  // --- execução ---
  vt = new Map<number, MethodSym>();
  /** Número de campos do objeto, contando os herdados. */
  nfields = -1;
  supers?: Set<ClassSym>;
  sam?: MethodSym | null;
  layout?: unknown;
  clinit?: unknown;
  nstatics = 0;
  elem?: Type;

  constructor(
    readonly name: string,
    /** Nome canônico, com pacote. */
    readonly full: string,
    readonly src: Source,
  ) {
    this.type = { tag: "class", sym: this, args: [] };
  }
  /** Nome binário (`Main$Interna`). */
  get bin(): string {
    if (this.anon || this.local) return this.full;
    return this.outer ? `${this.outer.bin}$${this.name}` : this.full;
  }
  header(): this {
    if (this.stage < 1) this.completer?.(this, 2);
    return this;
  }
  members(): this {
    if (this.stage < 3) this.completer?.(this, 3);
    return this;
  }
  get isInterface(): boolean {
    return this.kind === "interface" || this.kind === "annotation";
  }
  get isAbstract(): boolean {
    return (this.flags & F.ABSTRACT) !== 0 || this.isInterface;
  }
  get isFinal(): boolean {
    return (this.flags & F.FINAL) !== 0 || this.kind === "record";
  }
  allSupers(): Set<ClassSym> {
    if (this.supers) return this.supers;
    const out = new Set<ClassSym>([this]);
    this.header();
    for (const s of this.sup ? [this.sup, ...this.ifs] : this.ifs)
      for (const x of s.sym.allSupers()) out.add(x);
    if (this.isInterface) out.add(core().Object);
    if (this.stage >= 2) this.supers = out;
    return out;
  }
  isSubclassOf(o: ClassSym): boolean {
    return this.allSupers().has(o);
  }
}

export interface Core {
  Object: ClassSym;
  String: ClassSym;
  Integer: ClassSym;
  Long: ClassSym;
  Double: ClassSym;
  Float: ClassSym;
  Boolean: ClassSym;
  Character: ClassSym;
  Byte: ClassSym;
  Short: ClassSym;
  Number: ClassSym;
  Comparable: ClassSym;
  Iterable: ClassSym;
  Throwable: ClassSym;
  Exception: ClassSym;
  RuntimeException: ClassSym;
  Error: ClassSym;
  Enum: ClassSym;
  Record: ClassSym;
  Class: ClassSym;
  Serializable: ClassSym;
  Cloneable: ClassSym;
  AutoCloseable: ClassSym;
  CharSequence: ClassSym;
  Void: ClassSym;
}
let CORE: Core | undefined;
export const setCore = (c: Core): void => {
  CORE = c;
};
export const core = (): Core => CORE as Core;

// ---------- Construção e consulta ----------
export const classT = (sym: ClassSym, args: readonly Type[] = []): ClassT =>
  args.length === 0 && sym.allT.length === 0 ? sym.type : { tag: "class", sym, args };
export const arrayT = (elem: Type): ArrayT => ({ tag: "array", elem });
export const isPrim = (t: Type): t is PrimT => t.tag === "prim";
export const isNumeric = (t: Type): t is PrimT =>
  t.tag === "prim" && t.name !== "boolean" && t.name !== "void";
export const isIntegral = (t: Type): t is PrimT =>
  isNumeric(t) && t.name !== "double" && t.name !== "float";
export const isRef = (t: Type): boolean => t.tag !== "prim";
export const isRaw = (t: Type): boolean =>
  t.tag === "class" && t.args.length === 0 && t.sym.header().allT.length > 0;
export const isObject = (t: Type): boolean => t.tag === "class" && t.sym === core().Object;
export const isString = (t: Type): boolean => t.tag === "class" && t.sym === core().String;

export function boxed(t: Type): Type {
  if (t.tag !== "prim") return t;
  const c = core();
  switch (t.name) {
    case "int":
      return c.Integer.type;
    case "long":
      return c.Long.type;
    case "double":
      return c.Double.type;
    case "float":
      return c.Float.type;
    case "boolean":
      return c.Boolean.type;
    case "char":
      return c.Character.type;
    case "byte":
      return c.Byte.type;
    case "short":
      return c.Short.type;
    default:
      return c.Void.type;
  }
}
/** Primitivo correspondente, ou null se o tipo não é um wrapper. */
export function unboxed(t0: Type): PrimT | null {
  let t = deref(t0);
  if (t.tag === "prim") return t;
  while (t.tag === "tvar") t = deref(t.upper);
  if (t.tag === "inter") {
    for (const p of t.parts) {
      const u = unboxed(p);
      if (u) return u;
    }
    return null;
  }
  if (t.tag !== "class") return null;
  const c = core();
  switch (t.sym) {
    case c.Integer:
      return INT;
    case c.Long:
      return LONG;
    case c.Double:
      return DOUBLE;
    case c.Float:
      return FLOAT;
    case c.Boolean:
      return BOOL;
    case c.Character:
      return CHAR;
    case c.Byte:
      return BYTE;
    case c.Short:
      return SHORT;
    default:
      return null;
  }
}
const WIDEN: Record<string, string> = {
  byte: "short int long float double",
  short: "int long float double",
  char: "int long float double",
  int: "long float double",
  long: "float double",
  float: "double",
};
export function primWidens(s: PrimT, t: PrimT): boolean {
  return s.name === t.name || (WIDEN[s.name]?.split(" ").includes(t.name) ?? false);
}

export function deref(t: Type): Type {
  while (t.tag === "ivar" && t.inst) t = t.inst;
  return t;
}
export function mapType(t: Type, f: (t: Type) => Type | undefined): Type {
  const r = f(t);
  if (r) return r;
  switch (t.tag) {
    case "class": {
      if (t.args.length === 0) return t;
      let changed = false;
      const args = t.args.map((a) => {
        const b = mapType(a, f);
        if (b !== a) changed = true;
        return b;
      });
      return changed ? { tag: "class", sym: t.sym, args } : t;
    }
    case "array": {
      const e = mapType(t.elem, f);
      return e === t.elem ? t : { tag: "array", elem: e };
    }
    case "wild": {
      if (!t.bound) return t;
      const b = mapType(t.bound, f);
      if (b === t.bound) return t;
      // Curinga cujo limite virou curinga: fica com o limite de dentro.
      if (b.tag === "wild") return b;
      return { tag: "wild", kind: t.kind, bound: b };
    }
    case "inter":
      return { tag: "inter", parts: t.parts.map((p) => mapType(p, f)) };
    default:
      return t;
  }
}
export function subst(t: Type, from: readonly TVar[], to: readonly Type[]): Type {
  if (from.length === 0) return t;
  return mapType(t, (x) => {
    if (x.tag !== "tvar") return undefined;
    const i = from.indexOf(x);
    return i >= 0 ? to[i] : undefined;
  });
}
/** Troca variáveis de inferência já resolvidas pelo resultado. */
export const applyInst = (t: Type): Type =>
  mapType(t, (x) => (x.tag === "ivar" && x.inst ? applyInst(x.inst) : undefined));
export function anyType(t: Type, f: (t: Type) => boolean): boolean {
  if (f(t)) return true;
  switch (t.tag) {
    case "class":
      return t.args.some((a) => anyType(a, f));
    case "array":
      return anyType(t.elem, f);
    case "wild":
      return t.bound !== undefined && anyType(t.bound, f);
    case "inter":
      return t.parts.some((p) => anyType(p, f));
    default:
      return false;
  }
}
export const isProper = (t: Type): boolean =>
  !anyType(t, (x) => x.tag === "ivar" && (x.inst ? !isProper(x.inst) : true));

export function erasure(t0: Type): Type {
  const t = deref(t0);
  switch (t.tag) {
    case "class":
      return t.args.length === 0 ? t : { tag: "class", sym: t.sym, args: [] };
    case "tvar":
      return erasure(t.upper);
    case "array": {
      const e = erasure(t.elem);
      return e === t.elem ? t : arrayT(e);
    }
    case "inter":
      return erasure(t.parts[0] as Type);
    case "wild":
      return t.kind === "extends" && t.bound ? erasure(t.bound) : core().Object.type;
    case "ivar":
      return core().Object.type;
    default:
      return t;
  }
}
export function classOf(t: Type): ClassSym | null {
  const e = erasure(t);
  return e.tag === "class" ? e.sym : null;
}

export function supertypesOf(t: ClassT): ClassT[] {
  const s = t.sym.header();
  const list = s.sup ? [s.sup, ...s.ifs] : s.ifs;
  if (s.allT.length === 0) return list;
  if (t.args.length === 0) return list.map((x) => erasure(x) as ClassT);
  return list.map((x) => subst(x, s.allT, t.args) as ClassT);
}
/** `t` visto como `sym` (com os argumentos de tipo certos), ou null. */
export function asSuper(t0: Type, sym: ClassSym): ClassT | null {
  const t = deref(t0);
  switch (t.tag) {
    case "class": {
      if (t.sym === sym) return t;
      if (sym === core().Object) return core().Object.type;
      if (!t.sym.isSubclassOf(sym)) return null;
      for (const s of supertypesOf(t)) {
        const r = asSuper(s, sym);
        if (r) return r;
      }
      return null;
    }
    case "tvar":
      return asSuper(t.upper, sym);
    case "inter":
      for (const p of t.parts) {
        const r = asSuper(p, sym);
        if (r) return r;
      }
      return null;
    case "array":
      return sym === core().Object || sym === core().Cloneable || sym === core().Serializable
        ? sym.type
        : null;
    case "wild":
      return asSuper(t.kind === "extends" && t.bound ? t.bound : core().Object.type, sym);
    default:
      return null;
  }
}
/** Tipo de um membro de `owner` visto a partir de `site`. */
export function memberType(site: Type, owner: ClassSym, t: Type): Type {
  if (owner.allT.length === 0) return t;
  const base = asSuper(site, owner);
  if (!base) return t;
  if (base.args.length === 0) return erasure(t);
  return subst(t, owner.allT, base.args);
}

// ---------- Igualdade e subtipagem ----------
/** Igualdade estrutural, sem efeito em variáveis de inferência. */
export function eqT(a0: Type, b0: Type): boolean {
  const a = deref(a0);
  const b = deref(b0);
  if (a === b) return true;
  if (a.tag !== b.tag) return false;
  switch (a.tag) {
    case "prim":
      return a.name === (b as PrimT).name;
    case "class": {
      const c = b as ClassT;
      return (
        a.sym === c.sym &&
        a.args.length === c.args.length &&
        a.args.every((x, i) => eqT(x, c.args[i] as Type))
      );
    }
    case "array":
      return eqT(a.elem, (b as ArrayT).elem);
    case "wild": {
      const w = b as Wild;
      return (
        a.kind === w.kind &&
        (a.bound === w.bound || (!!a.bound && !!w.bound && eqT(a.bound, w.bound)))
      );
    }
    case "inter": {
      const p = (b as InterT).parts;
      return a.parts.length === p.length && a.parts.every((x) => p.some((y) => eqT(x, y)));
    }
    default:
      return false;
  }
}
export function isSame(a0: Type, b0: Type): boolean {
  const a = deref(a0);
  const b = deref(b0);
  if (a === b || a.tag === "err" || b.tag === "err") return true;
  if (a.tag === "ivar") return b.tag !== "prim" && b.tag !== "wild" && a.ctx.add(a, "eq", b);
  if (b.tag === "ivar") return a.tag !== "prim" && a.tag !== "wild" && b.ctx.add(b, "eq", a);
  if (a.tag !== b.tag) return false;
  if (a.tag === "class") {
    const c = b as ClassT;
    return (
      a.sym === c.sym &&
      a.args.length === c.args.length &&
      a.args.every((x, i) => isSame(x, c.args[i] as Type))
    );
  }
  if (a.tag === "array") return isSame(a.elem, (b as ArrayT).elem);
  if (a.tag === "wild") {
    const w = b as Wild;
    if (a.kind !== w.kind) {
      const top = (x: Wild) =>
        x.kind === "?" || (x.kind === "extends" && isObject(x.bound as Type));
      return top(a) && top(w);
    }
    return a.bound === w.bound || (!!a.bound && !!w.bound && isSame(a.bound, w.bound));
  }
  return eqT(a, b);
}
function contains(ta0: Type, sa0: Type): boolean {
  const ta = deref(ta0);
  const sa = deref(sa0);
  if (ta.tag !== "wild") return isSame(ta, sa);
  if (ta.kind === "?") return true;
  const bound = ta.bound as Type;
  if (ta.kind === "extends") {
    if (isObject(bound)) return true;
    if (sa.tag === "wild")
      return sa.kind === "extends" ? isSubtype(sa.bound as Type, bound) : isObject(bound);
    return isSubtype(sa, bound);
  }
  if (sa.tag === "wild") return sa.kind === "super" && isSubtype(bound, sa.bound as Type);
  return isSubtype(bound, sa);
}
export function isSubtype(s0: Type, t0: Type): boolean {
  const s = deref(s0);
  const t = deref(t0);
  if (s === t || s.tag === "err" || t.tag === "err") return true;
  if (t.tag === "ivar") {
    if (s.tag === "prim") return false;
    if (s.tag === "null") return true;
    return t.ctx.add(t, "lo", s);
  }
  if (s.tag === "ivar") {
    if (t.tag === "prim") return false;
    if (isObject(t)) return true;
    return s.ctx.add(s, "up", t);
  }
  if (s.tag === "prim" || t.tag === "prim")
    return s.tag === "prim" && t.tag === "prim" && primWidens(s, t);
  if (s.tag === "null") return true;
  if (t.tag === "inter") return t.parts.every((p) => isSubtype(s, p));
  if (isObject(t)) return true;
  if (t.tag === "tvar") {
    if (t.lower && isSubtype(s, t.lower)) return true;
    if (s.tag === "tvar") return isSubtype(s.upper, t);
    if (s.tag === "inter") return s.parts.some((p) => isSubtype(p, t));
    return false;
  }
  if (s.tag === "tvar") return isSubtype(s.upper, t);
  if (s.tag === "inter") {
    if (t.tag === "class") {
      const sup = asSuper(s, t.sym);
      return sup !== null && isSubtype(sup, t);
    }
    return s.parts.some((p) => isSubtype(p, t));
  }
  if (s.tag === "array") {
    if (t.tag === "array") {
      const a = deref(s.elem);
      const b = deref(t.elem);
      if (a.tag === "prim" || b.tag === "prim") return eqT(a, b);
      return isSubtype(a, b);
    }
    return t.tag === "class" && asSuper(s, t.sym) !== null;
  }
  if (t.tag !== "class" || s.tag !== "class") return false;
  const sup = asSuper(s, t.sym);
  if (!sup) return false;
  if (t.args.length === 0) return true;
  if (sup.args.length === 0) return false;
  return t.args.every((ta, i) => contains(ta, sup.args[i] as Type));
}
/** Subtipo aceitando a conversão não verificada de tipo cru para parametrizado. */
export function isSubtypeUnchecked(s: Type, t0: Type, note?: { unchecked: boolean }): boolean {
  if (isSubtype(s, t0)) return true;
  const t = deref(t0);
  if (t.tag === "class" && t.args.length > 0) {
    const sup = asSuper(s, t.sym);
    if (sup && isRaw(sup)) {
      if (note) note.unchecked = true;
      return true;
    }
  }
  if (t.tag === "array") {
    const d = deref(s);
    if (d.tag === "array" && !isPrim(d.elem) && !isPrim(t.elem))
      return isSubtypeUnchecked(d.elem, t.elem, note);
  }
  return false;
}

/** Conversão de atribuição ou de argumento, sem estreitamento de constante. */
export function isConvertible(s0: Type, t0: Type, note?: { unchecked: boolean }): boolean {
  const s = deref(s0);
  const t = deref(t0);
  if (s.tag === "err" || t.tag === "err") return true;
  if (s.tag === "prim") {
    if (t.tag === "prim") return s.name === "void" || t.name === "void" ? false : primWidens(s, t);
    if (s.name === "void") return false;
    return isSubtype(boxed(s), t);
  }
  if (t.tag === "prim") {
    if (s.tag === "ivar") {
      s.ctx.resolve(s);
      return isConvertible(s, t, note);
    }
    const u = unboxed(s);
    return u !== null && primWidens(u, t);
  }
  return isSubtypeUnchecked(s, t, note);
}

const boundOf = (tv: TVar, sym: ClassSym, args: readonly Type[]): Type =>
  subst(tv.upper, sym.allT, args);

/** Conversão de captura: troca cada curinga por uma variável nova com os limites dele. */
export function capture(t: Type): Type {
  if (t.tag !== "class" || !t.args.some((a) => a.tag === "wild")) return t;
  const sym = t.sym.header();
  const fresh = t.args.map((a) => {
    if (a.tag !== "wild") return a;
    const v = new TVar("?");
    v.wild = a;
    return v;
  });
  for (const [i, a] of t.args.entries()) {
    if (a.tag !== "wild") continue;
    const v = fresh[i] as TVar;
    const formal = boundOf(sym.allT[i] as TVar, sym, fresh);
    v.upper = a.kind === "extends" ? glb([a.bound as Type, formal]) : formal;
    if (a.kind === "super") v.lower = a.bound;
  }
  return { tag: "class", sym, args: fresh };
}
/** Tipo sem variáveis de captura, para `var` e resultado de inferência. */
export function upward(t: Type, depth = 0): Type {
  switch (t.tag) {
    case "tvar":
      return t.wild ? upward(t.upper, depth + 1) : t;
    case "array":
      return arrayT(upward(t.elem, depth));
    case "class":
      if (t.args.length === 0) return t;
      return {
        tag: "class",
        sym: t.sym,
        args: t.args.map((a) => {
          if (a.tag === "tvar" && a.wild) {
            if (depth > 2) return { tag: "wild", kind: "?" } as Wild;
            if (a.lower) return { tag: "wild", kind: "super", bound: upward(a.lower, depth + 1) };
            const u = upward(a.upper, depth + 1);
            return isObject(u)
              ? ({ tag: "wild", kind: "?" } as Wild)
              : { tag: "wild", kind: "extends", bound: u };
          }
          if (a.tag === "class") {
            const u = upward(a, depth + 1);
            if (u !== a && !eqT(u, a)) return { tag: "wild", kind: "extends", bound: u } as Wild;
          }
          return a;
        }),
      };
    default:
      return t;
  }
}

export function glb(ts: Type[]): Type {
  const out: Type[] = [];
  for (const t of ts) {
    if (out.some((o) => pureSub(o, t))) continue;
    for (let i = out.length - 1; i >= 0; i--) if (pureSub(t, out[i] as Type)) out.splice(i, 1);
    out.push(t);
  }
  if (out.length === 1) return out[0] as Type;
  out.sort((a, b) => Number(classOf(a)?.isInterface ?? 0) - Number(classOf(b)?.isInterface ?? 0));
  return { tag: "inter", parts: out };
}
/** Subtipagem quando os dois lados não têm variável de inferência; senão, só igualdade. */
function pureSub(a: Type, b: Type): boolean {
  return isProper(a) && isProper(b) ? isSubtype(a, b) : eqT(a, b);
}

export function lub(types: readonly Type[], depth = 0): Type {
  const ts: Type[] = [];
  for (const t0 of types) {
    const t = boxed(deref(t0));
    if (t.tag === "null") continue;
    if (t.tag === "err") return ERR;
    if (!ts.some((x) => eqT(x, t))) ts.push(t);
  }
  if (ts.length === 0) return NULL;
  if (ts.length === 1) return ts[0] as Type;
  for (const t of ts) if (ts.every((o) => o === t || isSubtype(o, t))) return t;
  const c = core();
  if (ts.every((t) => t.tag === "array" && !isPrim(t.elem)))
    return arrayT(lub(ts.map((t) => (t as ArrayT).elem)));
  const firstSupers = supersOfAny(ts[0] as Type);
  let ec = firstSupers.filter((s) => ts.every((t) => asSuper(t, s) !== null));
  ec = ec.filter(
    (s) => !ec.some((o) => o !== s && o.isSubclassOf(s) && !(s.isInterface && o === c.Object)),
  );
  if (ec.length > 1) ec = ec.filter((s) => s !== c.Object);
  if (ec.length === 0) return c.Object.type;
  const parts = ec.map((s): Type => {
    if (s.header().allT.length === 0) return s.type;
    const ps = ts.map((t) => asSuper(t, s) as ClassT);
    if (ps.some((p) => p.args.length === 0)) return { tag: "class", sym: s, args: [] };
    const args = s.allT.map((_, i): Type => {
      const as = ps.map((p) => p.args[i] as Type);
      const a0 = as[0] as Type;
      if (as.every((a) => eqT(a, a0))) return a0;
      if (depth >= 2 || as.some((a) => a.tag === "wild" && a.kind !== "extends"))
        return { tag: "wild", kind: "?" };
      const u = lub(
        as.map((a) => (a.tag === "wild" ? (a.bound as Type) : a)),
        depth + 1,
      );
      return isObject(u) ? { tag: "wild", kind: "?" } : { tag: "wild", kind: "extends", bound: u };
    });
    return { tag: "class", sym: s, args };
  });
  if (parts.length === 1) return parts[0] as Type;
  parts.sort(
    (a, b) => Number((a as ClassT).sym.isInterface) - Number((b as ClassT).sym.isInterface),
  );
  return { tag: "inter", parts };
}
function supersOfAny(t: Type): ClassSym[] {
  if (t.tag === "class") return [...t.sym.allSupers()];
  if (t.tag === "tvar") return supersOfAny(t.upper);
  if (t.tag === "inter") return [...new Set(t.parts.flatMap(supersOfAny))];
  if (t.tag === "array") return [core().Object, core().Cloneable, core().Serializable];
  return [core().Object];
}

/** `s` pode ser convertido em `t` com um cast? */
export function isCastable(s: Type, t: Type): boolean {
  if (s.tag === "err" || t.tag === "err") return true;
  if (s.tag === "prim" && t.tag === "prim") {
    if (s.name === "void" || t.name === "void") return false;
    return s.name === t.name || (s.name !== "boolean" && t.name !== "boolean");
  }
  if (s.tag === "prim") return s.name !== "void" && isSubtype(boxed(s), t);
  if (t.tag === "prim") {
    if (t.name === "void" || s.tag === "null") return false;
    const u = unboxed(s);
    if (u) return primWidens(u, t);
    return isSubtype(boxed(t), s);
  }
  if (s.tag === "null") return true;
  if (isSubtypeUnchecked(s, t) || isSubtypeUnchecked(t, s)) return true;
  if (t.tag === "inter") return t.parts.every((p) => isCastable(s, p));
  if (s.tag === "inter") return s.parts.every((p) => isCastable(p, t));
  if (s.tag === "tvar") return isCastable(s.upper, t);
  if (t.tag === "tvar") return isCastable(s, t.upper);
  if (s.tag === "array" || t.tag === "array") {
    if (s.tag === "array" && t.tag === "array")
      return !isPrim(s.elem) && !isPrim(t.elem) && isCastable(s.elem, t.elem);
    return false;
  }
  if (s.tag !== "class" || t.tag !== "class") return false;
  return castableClasses(s, t);
}
function castableClasses(s: ClassT, t: ClassT): boolean {
  if (disjoint(s.sym, t.sym, new Set())) return false;
  const [lo, hi] = s.sym.isSubclassOf(t.sym) ? [s, t] : [t, s];
  if (lo.sym.isSubclassOf(hi.sym)) {
    if (lo.args.length === 0 && lo.sym.allT.length > 0) return true;
    const base = asSuper(lo === t && t.args.length === 0 ? t : lo, hi.sym);
    if (base && base.args.length > 0 && hi.args.length > 0)
      return base.args.every((a, i) => !provablyDistinct(a, hi.args[i] as Type));
  }
  return true;
}
function provablyDistinct(a: Type, b: Type): boolean {
  if (a.tag === "wild" || b.tag === "wild" || a.tag === "tvar" || b.tag === "tvar") {
    const ub = (x: Type): Type =>
      x.tag === "wild"
        ? x.kind === "extends"
          ? (x.bound as Type)
          : core().Object.type
        : x.tag === "tvar"
          ? x.upper
          : x;
    return !isCastable(ub(a), ub(b)) && !isCastable(ub(b), ub(a));
  }
  if (a.tag === "class" && b.tag === "class" && a.sym === b.sym)
    return a.args.some((x, i) => provablyDistinct(x, b.args[i] as Type));
  return !eqT(a, b);
}
/** Nenhum objeto pode ser das duas classes ao mesmo tempo. */
function disjoint(a: ClassSym, b: ClassSym, seen: Set<string>): boolean {
  if (a.isSubclassOf(b) || b.isSubclassOf(a)) return false;
  const key = `${a.id}:${b.id}`;
  if (seen.has(key)) return false;
  seen.add(key);
  if (!a.isInterface && !b.isInterface) return true;
  if (a.isFinal || b.isFinal) return true;
  const sealed = (c: ClassSym) => (c.flags & F.SEALED) !== 0;
  if (sealed(a)) return a.permits.every((p) => disjoint(p, b, seen));
  if (sealed(b)) return b.permits.every((p) => disjoint(a, p, seen));
  return false;
}

// ---------- Interface funcional ----------
const OBJECT_METHODS = new Set(["equals/1", "hashCode/0", "toString/0"]);
/** Método abstrato único da interface, ou null. */
export function findSam(c: ClassSym): MethodSym | null {
  if (c.sam !== undefined) return c.sam;
  if (c.kind !== "interface") {
    c.sam = null;
    return null;
  }
  const abs: MethodSym[] = [];
  const concrete: MethodSym[] = [];
  for (const s of c.allSupers()) {
    if (s === core().Object) continue;
    for (const list of s.members().methods.values())
      for (const m of list) {
        if (m.isStatic) continue;
        if (OBJECT_METHODS.has(`${m.name}/${m.params.length}`)) continue;
        (m.isAbstract ? abs : concrete).push(m);
      }
  }
  const same = (a: MethodSym, b: MethodSym) =>
    a.name === b.name &&
    a.params.length === b.params.length &&
    a.params.every((p, i) =>
      eqT(
        erasure(memberType(c.type, a.owner, p)),
        erasure(memberType(c.type, b.owner, b.params[i] as Type)),
      ),
    );
  const left: MethodSym[] = [];
  for (const m of abs) {
    if (concrete.some((d) => d.owner.isSubclassOf(m.owner) && same(d, m))) continue;
    if (!left.some((x) => same(x, m))) left.push(m);
  }
  c.sam = left.length === 1 ? (left[0] as MethodSym) : null;
  return c.sam;
}
export interface Descriptor {
  m: MethodSym;
  site: ClassT;
  params: Type[];
  ret: Type;
  throws: Type[];
}
/** Tira os curingas de uma interface funcional (JLS 9.9). */
export function nonWildcard(t: ClassT): ClassT {
  if (!t.args.some((a) => a.tag === "wild")) return t;
  const sym = t.sym;
  return {
    tag: "class",
    sym,
    args: t.args.map((a, i) => {
      if (a.tag !== "wild") return a;
      if (a.kind === "?") {
        const u = (sym.allT[i] as TVar).upper;
        return anyType(u, (x) => x.tag === "tvar") ? erasure(u) : u;
      }
      return a.bound as Type;
    }),
  };
}
export function descriptor(t0: Type): Descriptor | null {
  let t = deref(t0);
  if (t.tag === "inter") {
    const p = t.parts.find((x) => x.tag === "class" && findSam(x.sym));
    if (!p) return null;
    t = p;
  }
  if (t.tag !== "class") return null;
  const m = findSam(t.sym);
  if (!m) return null;
  const site = nonWildcard(t);
  const at = (x: Type) => memberType(site, m.owner, x);
  return { m, site, params: m.params.map(at), ret: at(m.ret), throws: m.throws.map(at) };
}

// ---------- Inferência ----------
type Kind = "eq" | "lo" | "up";
export class IVar {
  readonly tag = "ivar" as const;
  eq: Type[] = [];
  lo: Type[] = [];
  up: Type[] = [];
  inst?: Type;
  busy = false;
  /** Aparece em `throws` do método: sem outra pista, vira RuntimeException. */
  thrown = false;
  constructor(
    readonly tv: TVar,
    readonly ctx: ICtx,
  ) {}
}
export interface InferFail {
  v: IVar;
  a: Kind;
  b: Kind;
  eq: Type[];
  lo: Type[];
  up: Type[];
  /**
   * Falha que não depende do que ainda falta saber: o `javac` também para aqui, antes de olhar o
   * tipo esperado. `inferred` é o tipo inventado que não pôde ser igual ao outro.
   */
  sure?: boolean;
  inferred?: Type;
}
export class ICtx {
  vars: IVar[] = [];
  fail?: InferFail;
  unchecked = false;
  private depth = 0;

  fresh(tvs: readonly TVar[], thrown: readonly Type[] = []): IVar[] {
    const vs = tvs.map((tv) => new IVar(tv, this));
    this.vars.push(...vs);
    for (const v of vs) {
      if (thrown.includes(v.tv)) v.thrown = true;
      const u = v.tv.upper;
      const parts = u.tag === "inter" ? u.parts : [u];
      for (const p of parts) if (!isObject(p)) v.up.push(subst(p, tvs, vs));
    }
    return vs;
  }
  private setFail(v: IVar, a: Kind, b: Kind): false {
    this.fail ??= { v, a, b, eq: [...v.eq], lo: [...v.lo], up: [...v.up] };
    return false;
  }
  add(v: IVar, kind: Kind, t0: Type): boolean {
    const t = deref(t0);
    if (t === v) return true;
    if (v.inst) {
      if (kind === "eq") return isSame(v.inst, t);
      return kind === "lo" ? isSubtype(t, v.inst) : isSubtype(v.inst, t);
    }
    if (v[kind].some((x) => eqT(x, t))) return true;
    if (this.depth > 60) return true;
    v[kind].push(t);
    this.depth++;
    try {
      if (t.tag === "ivar") {
        const mirror: Kind = kind === "eq" ? "eq" : kind === "lo" ? "up" : "lo";
        if (!t[mirror].some((x) => eqT(x, v)) && !t.ctx.add(t, mirror, v)) return false;
      }
      return this.incorporate(v, kind, t);
    } finally {
      this.depth--;
    }
  }
  private incorporate(v: IVar, kind: Kind, t: Type): boolean {
    if (kind === "eq") {
      for (const e of [...v.eq]) if (e !== t && !isSame(e, t)) return this.setFail(v, "eq", "eq");
      for (const l of [...v.lo]) if (!isSubtype(l, t)) return this.setFail(v, "eq", "lo");
      for (const u of [...v.up]) if (!isSubtypeUnchecked(t, u)) return this.setFail(v, "eq", "up");
    } else if (kind === "lo") {
      for (const e of [...v.eq]) if (!isSubtype(t, e)) return this.setFail(v, "eq", "lo");
      for (const u of [...v.up]) if (!isSubtypeUnchecked(t, u)) return this.setFail(v, "up", "lo");
    } else {
      for (const e of [...v.eq]) if (!isSubtypeUnchecked(e, t)) return this.setFail(v, "eq", "up");
      for (const l of [...v.lo]) if (!isSubtypeUnchecked(l, t)) return this.setFail(v, "up", "lo");
    }
    return true;
  }
  hasProperBound(v: IVar): boolean {
    if (v.inst) return true;
    return v.eq.some(isProper) || v.lo.some(isProper);
  }
  // ---------- Variáveis em círculo ----------
  /** Variáveis ainda sem tipo que `v` cita nos limites, direta ou indiretamente. */
  private reach(v: IVar): Set<IVar> {
    const seen = new Set<IVar>();
    const walk = (x: IVar): void => {
      for (const b of [...x.eq, ...x.lo, ...x.up])
        anyType(b, (y) => {
          const w = deref(y);
          if (w.tag === "ivar" && !seen.has(w)) {
            seen.add(w);
            walk(w);
          }
          return false;
        });
    };
    walk(v);
    return seen;
  }
  /** As que dependem de `v` e de quem `v` depende: só dá para resolver todas juntas. */
  private ring(v: IVar): IVar[] {
    const out = this.reach(v);
    const all = this.vars.filter((x) => x === v || (out.has(x) && this.reach(x).has(v)));
    // `a` abaixo de `b` e `b` abaixo de `a`: um tipo inventado seria limite dele mesmo.
    const loop = all.some((a) => a.up.some((b) => b.tag === "ivar" && b.up.includes(a)));
    return loop ? [v] : all;
  }
  /**
   * Resolve o círculo como o `javac` (`Infer.GraphSolver`): primeiro pelos limites conhecidos e, se
   * não fecha, inventa um tipo para cada variável limitada por outra do círculo. Tipos inventados
   * são sempre diferentes, então duas variáveis que precisam ser iguais fazem a chamada falhar.
   */
  private resolveRing(ring: readonly IVar[]): boolean {
    for (const v of ring)
      for (const b of [...v.eq, ...v.lo, ...v.up])
        anyType(b, (x) => {
          if (x.tag === "ivar" && !x.inst && !x.busy && !ring.includes(x)) x.ctx.resolve(x);
          return false;
        });
    const before = this.fail;
    const back = this.save();
    if (this.byBounds(ring)) return true;
    back();
    this.fail = before;
    return this.byInvention(ring);
  }
  /** O que os limites de `v` decidem: igualdade, depois os de baixo, depois os de cima. */
  private pick(v: IVar, steps: 1 | 2 | 3): Type | undefined {
    const known = (ts: Type[]): Type[] =>
      ts.filter((t) => t.tag !== "null" && isProper(t)).map(applyInst);
    const eq = known(v.eq)[0];
    if (eq || steps === 1) return eq;
    const lo = known(v.lo);
    if (lo.length > 0) return lub(lo);
    if (steps === 2) return undefined;
    if (v.thrown) return core().RuntimeException.type;
    const up = known(v.up);
    if (up.length > 0) return glb(up);
    return isObject(v.tv.upper) ? core().Object.type : undefined;
  }
  private byBounds(ring: readonly IVar[]): boolean {
    for (;;) {
      const rest = ring.filter((v) => !v.inst);
      if (rest.length === 0) return true;
      let done: [IVar, Type][] = [];
      for (const steps of [1, 2, 3] as const) {
        done = rest.flatMap((v): [IVar, Type][] => {
          const t = this.pick(v, steps);
          return t ? [[v, t]] : [];
        });
        if (done.length > 0) break;
      }
      if (done.length === 0) return false;
      for (const [v, t] of done) v.inst = t;
      if (!done.every(([v]) => !this.clash(v) && this.checkInst(v))) return false;
    }
  }
  private byInvention(ring: readonly IVar[]): boolean {
    const cites = (t: Type): boolean =>
      anyType(t, (x) => x.tag === "ivar" && ring.includes(deref(x) as IVar));
    const made: [IVar, TVar][] = [];
    const known: [IVar, Type][] = [];
    for (const v of ring)
      if (v.up.some(cites)) made.push([v, new TVar(v.tv.name)]);
      else known.push([v, v.up.length > 0 ? glb(v.up.map(applyInst)) : core().Object.type]);
    for (const [v, t] of [...made, ...known]) v.inst = t;
    // Em dois passos: para simplificar o limite de um, é preciso conhecer o dos outros.
    for (const [v, t] of made) {
      const parts = v.up.map(applyInst);
      t.upper = parts.length > 1 ? { tag: "inter", parts } : (parts[0] as Type);
    }
    for (const [v, t] of made) t.upper = glb(v.up.map(applyInst));
    for (const [v, t] of made)
      for (const e of v.eq)
        if (made.some(([w, o]) => w !== v && o === deref(e))) {
          this.failInst(v, "eq", "eq");
          if (this.fail) Object.assign(this.fail, { sure: true, inferred: t, eq: [e] });
          return false;
        }
    return ring.every((v) => !this.clash(v) && this.checkInst(v));
  }
  /** Nenhum tipo cabe em dois limites que são classes sem parentesco, como `Integer` e `String`. */
  private clash(v: IVar): boolean {
    const top = glb(v.up.filter(isProper).map(applyInst));
    if (top.tag !== "inter") return false;
    const classes = top.parts.filter((p) =>
      p.tag === "tvar" ? !p.lower : p.tag === "class" && !p.sym.isInterface,
    );
    if (classes.length < 2) return false;
    this.failInst(v, "up", "up");
    if (this.fail) this.fail.sure = true;
    return true;
  }
  private checkInst(v: IVar): boolean {
    const c = v.inst as Type;
    const { eq, lo, up } = v;
    for (const e of eq) if (!isSame(c, e)) return this.failInst(v, "eq", "eq");
    for (const l of lo) if (!isSubtype(l, c)) return this.failInst(v, "eq", "lo");
    for (const u of up) if (!isSubtypeUnchecked(c, u)) return this.failInst(v, "up", "lo");
    return true;
  }
  /**
   * O `javac` resolve cada chamada genérica sozinha antes de olhar em volta. Devolve o que falha aí
   * com certeza: o resto pode ser só limite deste motor, e fica para depois.
   */
  deadEnd(): InferFail | undefined {
    const doubt = (v: IVar): boolean =>
      !this.hasProperBound(v) && (v.up.length > 1 || v.up.some((b) => !isProper(b)));
    if (this.fail || !this.vars.some(doubt)) return undefined;
    for (const v of this.vars) if (!this.resolve(v)) break;
    const f = this.fail as InferFail | undefined;
    return f?.sure ? f : undefined;
  }
  resolve(v: IVar): boolean {
    if (v.inst) return true;
    if (v.busy) return true;
    v.busy = true;
    try {
      let c = v.eq.find(isProper);
      if (!c) {
        for (const b of [...v.eq, ...v.lo])
          anyType(b, (x) => {
            if (
              x.tag === "ivar" &&
              !x.inst &&
              !x.busy &&
              (b.tag !== "ivar" || this.hasProperBound(x))
            )
              x.ctx.resolve(x);
            return false;
          });
        if (v.inst) return true;
        c = v.eq.find(isProper);
      }
      if (!c) {
        const lo = v.lo.filter(isProper);
        if (lo.length > 0) c = lub(lo.map(applyInst));
      }
      if (!c || c.tag === "null") {
        const ring = this.ring(v);
        if (ring.length > 1) return this.resolveRing(ring);
        for (const b of v.up)
          anyType(b, (x) => {
            if (x.tag === "ivar" && !x.inst && !x.busy) x.ctx.resolve(x);
            return false;
          });
        if (v.inst) return true;
        c = v.eq.find(isProper);
        const up = v.up.filter(isProper);
        if (!c) {
          if (v.thrown && up.every((u) => isSubtype(core().RuntimeException.type, u)))
            c = core().RuntimeException.type;
          else if (up.length > 0) c = glb(up.map(applyInst));
          else if (v.up.length > 0) c = erasure(v.tv.upper);
          else c = core().Object.type;
        }
      }
      if (v.eq.length + v.lo.length === 0 && this.clash(v)) return false;
      v.inst = applyInst(c);
      return this.checkInst(v);
    } finally {
      v.busy = false;
    }
  }
  private failInst(v: IVar, a: Kind, b: Kind): false {
    this.fail ??= { v, a, b, eq: v.eq, lo: v.lo, up: v.up };
    return false;
  }
  resolveIn(t: Type): boolean {
    let ok = true;
    anyType(t, (x) => {
      if (x.tag === "ivar" && !x.inst) ok = x.ctx.resolve(x) && ok;
      return false;
    });
    return ok;
  }
  save(): () => void {
    const snap = this.vars.map(
      (v) => [v, v.eq.slice(), v.lo.slice(), v.up.slice(), v.inst] as const,
    );
    const n = this.vars.length;
    return () => {
      this.vars.length = n;
      for (const [v, eq, lo, up, inst] of snap) {
        v.eq = eq;
        v.lo = lo;
        v.up = up;
        v.inst = inst;
      }
      this.fail = undefined;
    };
  }
}

// ---------- Texto dos tipos, como o `javac` escreve ----------
const tvIds = new WeakMap<TVar, number>();
let tvCount = 0;
/**
 * Nome de uma variável de tipo com uma marca invisível de quem ela é. Quando a mensagem cita duas
 * diferentes com o mesmo nome, `numberNames` escreve `T#1` e `T#2`, como o `javac`.
 */
export function tvName(t: TVar): string {
  let id = tvIds.get(t);
  if (id === undefined) {
    id = ++tvCount;
    tvIds.set(t, id);
  }
  return `${t.name}\u0001${id}\u0002`;
}
export class Printer {
  private readonly caps: TVar[] = [];
  private readonly tvs: TVar[] = [];
  private readonly inters: InterT[] = [];
  str = (t0: Type): string => {
    const t = deref(t0);
    switch (t.tag) {
      case "prim":
        return t.name;
      case "null":
        return "<null>";
      case "err":
        return "Object";
      case "array":
        return `${this.str(t.elem)}[]`;
      case "wild":
        return t.kind === "?" ? "?" : `? ${t.kind} ${this.str(t.bound as Type)}`;
      case "inter": {
        let i = this.inters.findIndex((x) => eqT(x, t));
        if (i < 0) i = this.inters.push(t) - 1;
        return `INT#${i + 1}`;
      }
      case "tvar": {
        if (t.wild) {
          let i = this.caps.indexOf(t);
          if (i < 0) i = this.caps.push(t) - 1;
          return `CAP#${i + 1}`;
        }
        if (!this.tvs.includes(t)) this.tvs.push(t);
        return tvName(t);
      }
      case "ivar":
        if (!this.tvs.includes(t.tv)) this.tvs.push(t.tv);
        return tvName(t.tv);
      case "class": {
        const n = t.sym.anon ? `<anonymous ${this.anonOf(t.sym)}>` : t.sym.name;
        const own = t.args.slice(0, t.sym.tparams.length);
        return own.length === 0 ? n : `${n}<${own.map(this.str).join(",")}>`;
      }
    }
  };
  private anonOf(c: ClassSym): string {
    const s = c.ifs[0] ?? c.sup;
    return s ? this.str(s) : "Object";
  }
  list = (ts: readonly Type[]): string => ts.map(this.str).join(",");
  /** Lista de parâmetros, com `...` no último quando aceita vários. */
  sig = (m: MethodSym): string =>
    m.params
      .map((p, i) =>
        m.varargs && i === m.params.length - 1 && p.tag === "array"
          ? `${this.str(p.elem)}...`
          : this.str(p),
      )
      .join(",");
  /** Bloco "where T is a type-variable" que o `javac` acrescenta. */
  where(): string {
    let out = "";
    if (this.tvs.length > 0) {
      // Escrever os limites pode citar outras variáveis.
      const lines: string[] = [];
      for (let i = 0; i < this.tvs.length; i++) {
        const v = this.tvs[i] as TVar;
        const up = v.upper.tag === "inter" ? v.upper.parts : [v.upper];
        lines.push(
          `    ${tvName(v)} extends ${this.list(up)}${v.owner && ` declared in ${v.owner}`}`,
        );
      }
      const names = this.tvs.map(tvName).join(",");
      out += `\n  where ${names} ${this.tvs.length > 1 ? "are type-variables" : "is a type-variable"}:\n${lines.join("\n")}`;
    }
    if (this.caps.length > 0) {
      const lines: string[] = [];
      for (let i = 0; i < this.caps.length; i++) {
        const v = this.caps[i] as TVar;
        const sup = v.lower ? ` super: ${this.str(v.lower)}` : "";
        lines.push(
          `    CAP#${i + 1} extends ${this.str(v.upper)}${sup} from capture of ${this.str(v.wild as Wild)}`,
        );
      }
      out += `\n  where ${this.caps.map((_, i) => `CAP#${i + 1}`).join(",")} ${this.caps.length > 1 ? "are fresh type-variables" : "is a fresh type-variable"}:\n${lines.join("\n")}`;
    }
    if (this.inters.length > 0) {
      const lines = this.inters.map((t, i) => `    INT#${i + 1} extends ${this.list(t.parts)}`);
      out += `\n  where ${this.inters.map((_, i) => `INT#${i + 1}`).join(",")} ${this.inters.length > 1 ? "are intersection types" : "is an intersection type"}:\n${lines.join("\n")}`;
    }
    return out;
  }
}
export const show = (t: Type): string => plainNames(new Printer().str(t));
