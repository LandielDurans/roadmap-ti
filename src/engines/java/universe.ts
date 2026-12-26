// Entrada de declarações: cria símbolos de classes, campos e métodos (da pessoa e da biblioteca),
// resolve os tipos escritos no código e carrega a biblioteca sob demanda.
import type { ClassDecl, Import, MethodDecl, Param, TName, TypeNode, TypeParam, Unit } from "./ast";
import { F } from "./ast";
import { KNOWN_PACKAGES, LIB } from "./lib";
import { Parser } from "./parser";
import { closest, Log, Source, Unsupported } from "./source";

export { closest } from "./source";

import {
  type ArrayT,
  arrayT,
  ClassSym,
  type ClassT,
  type Core,
  classT,
  core,
  ERR,
  eqT,
  erasure,
  isPrim,
  MethodSym,
  PRIM_BY_NAME,
  Printer,
  setCore,
  show,
  TVar,
  type Type,
  tvName,
  type VarSym,
  VOID,
} from "./types";

export class Scope {
  readonly vars = new Map<string, VarSym>();
  classes?: Map<string, ClassSym>;
  constructor(
    readonly parent: Scope | null,
    /** Corpo (método, lambda ou classe) a que este escopo pertence. */
    readonly fn: Fn,
  ) {}
}
/** Corpo executável: fronteira de captura de variáveis. */
export interface Fn {
  parent: Fn | null;
  lambda?: import("./ast").Lambda;
  cls?: ClassSym;
}

export interface UnitScope {
  src: Source;
  log: Log;
  top: Map<string, ClassSym>;
  named: Map<string, ClassSym>;
  stars: string[];
  statics: { cls: ClassSym; name: string }[];
  /** Arquivo compacto: os pacotes de java.base já vêm importados. */
  auto: boolean;
  /** Nome simples de classe importada que o motor não simula → nome completo. */
  missing: Map<string, string>;
  /** Pacotes importados com `*` que o motor não conhece. */
  unknownStars: string[];
}

export interface Env {
  unit: UnitScope;
  src: Source;
  cls: ClassSym;
  /** Ambiente que envolve a declaração da classe atual. */
  outer: Env | null;
  meth: MethodSym | null;
  isStatic: boolean;
  scope: Scope;
  tvars: Map<string, TVar>;
  ret: RetCtx | null;
  /** Dentro dos argumentos de `this(...)` ou `super(...)`. */
  prologue?: boolean;
  yields?: YieldCtx | null;
  jumps: JumpCtx | null;
  fieldInit?: VarSym;
  /** Cabeçalho da classe (`extends`, `implements`): o `javac` não cita a localização. */
  header?: boolean;
}
export interface RetCtx {
  /** Tipo a devolver; null em inicializador, onde `return` é proibido. */
  type: Type | null;
  lambda?: import("./ast").Lambda;
  onReturn?: (r: import("./ast").Return, env: Env) => void;
}
export interface YieldCtx {
  onYield: (e: import("./ast").Expr, env: Env) => void;
}
export interface JumpCtx {
  parent: JumpCtx | null;
  kind: "loop" | "switch" | "label" | "swexpr";
  label?: string;
}

const EMPTY_SRC = new Source("", "", 0, true);
const libLog = new Log();
const libTop = new Map<string, ClassSym>();
/** Nome simples → nome completo das classes da biblioteca. */
const libSimple = new Map<string, string>();
for (const full of Object.keys(LIB)) libSimple.set(full.slice(full.lastIndexOf(".") + 1), full);
const libUnit: UnitScope = {
  src: EMPTY_SRC,
  log: libLog,
  top: new Map(),
  named: new Map(),
  stars: [],
  statics: [],
  auto: true,
  missing: new Map(),
  unknownStars: [],
};

export const hasLib = (full: string): boolean => full in LIB;
export const libNames = (): string[] => Object.keys(LIB);

export function libClass(full: string): ClassSym | null {
  const found = libTop.get(full);
  if (found) return found;
  const text = LIB[full];
  if (text === undefined) return null;
  const src = new Source(text, `${full}.java`, 0, true);
  const unit = new Parser(src, libLog).unit();
  const d = unit.classes[0] as ClassDecl;
  const dot = full.lastIndexOf(".");
  const c = declare(d, null, { ...libUnit, src }, full.slice(0, dot));
  libTop.set(full, c);
  return c;
}
const LANG = "java.lang.";

export function boot(): void {
  if (coreReady) return;
  coreReady = true;
  const names: (keyof Core)[] = [
    "Object",
    "String",
    "Integer",
    "Long",
    "Double",
    "Float",
    "Boolean",
    "Character",
    "Byte",
    "Short",
    "Number",
    "Comparable",
    "Iterable",
    "Throwable",
    "Exception",
    "RuntimeException",
    "Error",
    "Enum",
    "Record",
    "Class",
    "Cloneable",
    "AutoCloseable",
    "CharSequence",
    "Void",
  ];
  const c: Partial<Core> = {};
  setCore(c as Core);
  for (const n of names) c[n] = libClass(LANG + n) as ClassSym;
  c.Serializable = libClass("java.io.Serializable") as ClassSym;
}
let coreReady = false;

// ---------- Declaração ----------
const unitOf = new WeakMap<ClassSym, UnitScope>();
const envOf = new WeakMap<ClassSym, Env | null>();
export const unitScopeOf = (c: ClassSym): UnitScope => unitOf.get(c) as UnitScope;

/** Cria o símbolo da classe e das classes internas. */
export function declare(
  d: ClassDecl,
  outer: ClassSym | null,
  unit: UnitScope,
  pkg = "",
  local?: { env: Env; name: string; anon: boolean },
): ClassSym {
  const full = local
    ? local.name
    : outer
      ? `${outer.full}.${d.name}`
      : pkg
        ? `${pkg}.${d.name}`
        : d.name;
  const c = new ClassSym(d.name, full, unit.src);
  c.kind = d.kind;
  c.flags = d.mods.flags;
  c.outer = outer;
  c.pkg = pkg;
  c.decl = d;
  c.lib = unit.src.isLib;
  d.sym = c;
  if (local) {
    c.local = true;
    c.anon = local.anon;
    c.inner = !local.env.isStatic && d.kind === "class";
    envOf.set(c, local.env);
  } else {
    // Membro de interface é público e estático; enum, record e interface internos são estáticos.
    if (outer?.isInterface) c.flags |= F.PUBLIC | F.STATIC;
    if (d.kind !== "class") c.flags |= F.STATIC;
    c.inner = outer !== null && (c.flags & F.STATIC) === 0;
  }
  if (d.kind === "enum" && !d.consts.some((k) => k.body)) c.flags |= F.FINAL;
  if (d.kind === "record") c.flags |= F.FINAL;
  if (d.kind === "interface") c.flags |= F.ABSTRACT;
  c.completer = complete;
  unitOf.set(c, unit);
  c.tparams = d.tparams.map((p) => {
    const v = new TVar(p.name);
    v.owner = `${d.kind === "interface" ? "interface" : d.kind} ${d.name}`;
    return v;
  });
  c.allT = c.inner && outer && !local ? [...c.tparams, ...outer.allT] : c.tparams;
  if (c.allT.length > 0) c.type = { tag: "class", sym: c, args: c.allT };
  for (const m of d.members) {
    if (m.k !== "ClassDecl") continue;
    for (let o: ClassSym | null = c; o; o = o.outer)
      if (o.name === m.name && !o.lib)
        unit.log.add(
          unit.src,
          m.pos,
          `class ${m.name} is already defined in package unnamed package`,
          `\`${m.name}\` já é o nome da classe de fora. Dê outro nome para a de dentro.`,
        );
    if (c.classes.has(m.name)) {
      unit.log.add(
        unit.src,
        m.pos,
        `class ${full}.${m.name} is already defined in class ${full}`,
        `já existe uma classe \`${m.name}\` dentro de \`${d.name}\`.`,
      );
      continue;
    }
    c.classes.set(m.name, declare(m, c, unit, pkg));
  }
  return c;
}

/** Ambiente do corpo da classe (sem método). */
export function classEnv(c: ClassSym): Env {
  const unit = unitOf.get(c) as UnitScope;
  const outer = envOf.get(c) ?? (c.outer ? classEnv(c.outer) : null);
  const tvars = new Map<string, TVar>();
  for (const [i, p] of (c.decl?.tparams ?? []).entries()) tvars.set(p.name, c.tparams[i] as TVar);
  const fn: Fn = { parent: outer?.scope.fn ?? null, cls: c };
  return {
    unit,
    src: c.src,
    cls: c,
    outer,
    meth: null,
    isStatic: false,
    scope: new Scope(null, fn),
    tvars,
    ret: null,
    jumps: null,
  };
}

function complete(c: ClassSym, stage: 2 | 3): void {
  if (c.stage < 1) header(c);
  if (stage === 3 && c.stage === 2) {
    c.stage = 3;
    members(c);
  }
}

const err = (env: Env, pos: number, original: string, pt: string): void =>
  env.unit.log.add(env.src, pos, original, pt);

export function fillBounds(params: readonly TypeParam[], vars: readonly TVar[], env: Env): void {
  for (const [i, p] of params.entries()) {
    const v = vars[i] as TVar;
    if (p.bounds.length === 0) v.upper = core().Object.type;
    else {
      const ts = p.bounds.map((b) => resolveType(b, env));
      v.upper = ts.length === 1 ? (ts[0] as Type) : { tag: "inter", parts: ts };
    }
  }
}

function header(c: ClassSym): void {
  c.stage = 1;
  const d = c.decl as ClassDecl;
  const env = classEnv(c);
  // No cabeçalho, os nomes são procurados fora da classe (e nos parâmetros de tipo dela).
  const henv = headerEnv(env);
  for (const v of c.tparams) v.upper = c.full === "java.lang.Object" ? ERR : core().Object.type;
  const objT = (): ClassT => core().Object.type;
  if (c.full !== "java.lang.Object") {
    fillBounds(d.tparams, c.tparams, headerEnv(env));
    const he = headerEnv(env);
    const superOf = (tn: TypeNode, wantInterface: boolean): ClassT | null => {
      const t = resolveType(tn, he);
      if (t.tag === "err") return null;
      if (t.tag !== "class") {
        err(
          henv,
          tn.pos,
          `unexpected type\n  required: class\n  found:    ${t.tag === "tvar" ? "type parameter " : ""}${show(t)}`,
          "só dá para herdar de uma classe ou interface.",
        );
        return null;
      }
      if (t.sym.isInterface !== wantInterface) {
        err(
          henv,
          tn.pos,
          wantInterface ? "interface expected here" : "no interface expected here",
          wantInterface
            ? `\`${t.sym.name}\` é uma classe, e aqui só cabe interface. Para herdar de classe, use \`extends\`.`
            : `\`${t.sym.name}\` é uma interface. Uma classe usa \`implements\` para interfaces e \`extends\` para classes.`,
        );
        return null;
      }
      return t;
    };
    switch (d.kind) {
      case "enum":
        c.sup = classT(core().Enum, [c.type]);
        break;
      case "record":
        c.sup = core().Record.type;
        break;
      case "interface":
        c.sup = null;
        break;
      default:
        c.sup = d.ext ? (superOf(d.ext, false) ?? objT()) : objT();
        if (d.ext && c.sup.sym !== core().Object) {
          const s = c.sup.sym;
          if ((s.flags & F.FINAL) !== 0 && !c.anon)
            err(
              henv,
              d.ext.pos,
              `cannot inherit from final ${s.name}`,
              `\`${s.name}\` é \`final\`, então nenhuma classe pode herdar dela.`,
            );
          else if (s.kind === "enum" && !c.anon)
            err(
              henv,
              d.ext.pos,
              `cannot inherit from final ${s.name}`,
              "não se herda de um `enum`.",
            );
          else if (s === core().Record || s === core().Enum)
            err(
              henv,
              d.ext.pos,
              `records cannot directly extend ${s.full}`,
              `ninguém herda de \`${s.name}\` escrevendo \`extends\`; use a palavra \`${s.name.toLowerCase()}\`.`,
            );
        }
    }
    for (const tn of d.impls) {
      const t = superOf(tn, true);
      if (!t) continue;
      if (c.ifs.some((x) => x.sym === t.sym)) {
        err(henv, tn.pos, "repeated interface", `\`${t.sym.name}\` aparece duas vezes na lista.`);
        continue;
      }
      c.ifs.push(t);
    }
  }
  c.stage = 2;
  // Ciclo de herança.
  const seen = new Set<ClassSym>();
  const cyc = (x: ClassSym): boolean => {
    if (x === c && seen.size > 0) return true;
    if (seen.has(x) || x.lib) return false;
    seen.add(x);
    if (x.stage < 1) x.header();
    const back = [x.sup, ...x.ifs].some((s) => s !== null && cyc(s.sym));
    if (back) loop.push(x);
    return back;
  };
  const loop: ClassSym[] = [];
  if (!c.lib && cyc(c)) {
    const first = loop.reduce((a, b) => ((b.decl?.pos ?? 0) < (a.decl?.pos ?? 0) ? b : a), c);
    err(
      env,
      first.decl?.pos ?? d.pos,
      `cyclic inheritance involving ${first.name}`,
      `\`${first.name}\` acaba herdando de si mesma.`,
    );
    c.sup = d.kind === "interface" ? null : core().Object.type;
    c.ifs = [];
  }
  if (c.flags & F.SEALED && d.permits)
    for (const p of d.permits) {
      const t = resolveType(p, headerEnv(env));
      if (t.tag === "class") c.permits.push(t.sym);
    }
}
const headerEnv = (env: Env): Env => ({ ...env, header: true });

const paramTypes = (ps: readonly Param[], env: Env): Type[] =>
  ps.map((p) => resolveType(p.tn, env));

export function sigText(m: MethodSym): string {
  const p = new Printer();
  return `${m.isCtor ? m.owner.name : m.name}(${p.sig(m)})`;
}
export const kindName = (c: ClassSym): string =>
  c.kind === "interface"
    ? "interface"
    : c.kind === "enum"
      ? "enum"
      : c.kind === "record"
        ? "record"
        : "class";

function members(c: ClassSym): void {
  const d = c.decl as ClassDecl;
  const env = classEnv(c);
  const iface = c.isInterface;
  let fieldPos = 0;
  const addField = (f: VarSym, pos: number): void => {
    if (c.fields.has(f.name)) {
      err(
        env,
        pos,
        `variable ${f.name} is already defined in ${kindName(c)} ${c.name}`,
        `já existe um campo chamado \`${f.name}\` em \`${c.name}\`. Dê outro nome ou apague a repetição.`,
      );
      return;
    }
    c.fields.set(f.name, f);
  };
  for (const [i, k] of d.consts.entries()) {
    const f: VarSym = {
      name: k.name,
      type: c.type,
      kind: "field",
      flags: F.PUBLIC | F.STATIC | F.FINAL,
      owner: c,
      pos: k.pos,
      idx: fieldPos++,
      ordinal: i,
      init: true,
    };
    k.sym = f;
    c.consts.push(f);
    addField(f, k.pos);
  }
  if (d.kind === "enum")
    c.fields.set("$VALUES", {
      name: "$VALUES",
      type: arrayT(c.type),
      kind: "field",
      flags: F.STATIC | F.PRIVATE,
      owner: c,
      pos: d.pos,
      idx: 0,
      init: true,
    });
  for (const p of d.comps) {
    const f: VarSym = {
      name: p.name,
      type: resolveType(p.tn, env),
      kind: "field",
      flags: F.PRIVATE | F.FINAL,
      owner: c,
      pos: p.pos,
      idx: 0,
    };
    if (c.fields.has(p.name)) {
      err(
        env,
        p.pos,
        `record component ${p.name} is already defined in record ${c.name}`,
        `o record tem dois componentes chamados \`${p.name}\`.`,
      );
      continue;
    }
    if (f.type === VOID) {
      noVoid(env, p.tn.pos);
      f.type = ERR;
    }
    c.comps.push(f);
    c.fields.set(p.name, f);
  }
  for (const m of d.members) {
    if (m.k === "FieldDecl") {
      let flags = m.mods.flags;
      if (iface) flags |= F.PUBLIC | F.STATIC | F.FINAL;
      const t = resolveType(m.tn, { ...env, isStatic: (flags & F.STATIC) !== 0 });
      const f: VarSym = {
        name: m.name,
        type: t,
        kind: "field",
        flags,
        owner: c,
        pos: m.pos,
        idx: 0,
        init: m.init !== undefined,
      };
      if (t === VOID) err(env, m.tn.pos, "illegal start of type", "`void` não é tipo de variável.");
      if (!c.lib)
        checkFlags(
          env,
          m.pos,
          m.mods.flags,
          iface
            ? F.PUBLIC | F.STATIC | F.FINAL
            : ACCESS | F.FINAL | F.STATIC | F.VOLATILE | F.TRANSIENT,
          false,
        );
      m.sym = f;
      addField(f, m.pos);
    } else if (m.k === "MethodDecl") addMethod(c, m, env);
  }
  if (!c.lib) for (const m of d.members) if (m.k === "ClassDecl") classModifiers(m, env, "membro");
  if (d.kind === "record") recordMembers(c, d);
  if (d.kind === "enum") enumMembers(c);
  if (c.ctors.length === 0 && d.kind !== "interface" && d.kind !== "record" && !c.anon) {
    const k = new MethodSym(
      "<init>",
      c,
      d.kind === "enum" ? F.PRIVATE : c.flags & (F.PUBLIC | F.PRIVATE | F.PROTECTED),
    );
    k.auto = "ctor";
    c.ctors.push(k);
  }
}

export function methodEnv(m: MethodSym, env: Env): Env {
  const tvars = new Map(env.tvars);
  for (const v of m.tparams) tvars.set(v.name, v);
  return { ...env, meth: m, isStatic: m.isStatic, tvars };
}

function addMethod(c: ClassSym, d: MethodDecl, env: Env): void {
  const iface = c.isInterface;
  let flags = d.mods.flags;
  if (iface) {
    if (!(flags & F.PRIVATE)) flags |= F.PUBLIC;
    if (!d.body && !(flags & (F.STATIC | F.DEFAULT | F.PRIVATE | F.NATIVE))) flags |= F.ABSTRACT;
  }
  if (d.params.some((p) => p.varargs)) flags |= F.VARARGS;
  const isCtor = !d.ret;
  const m = new MethodSym(isCtor ? "<init>" : d.name, c, flags);
  if (isCtor && c.kind === "enum") m.flags |= F.PRIVATE;
  m.decl = d;
  d.sym = m;
  m.tparams = d.tparams.map((p) => new TVar(p.name));
  const menv = methodEnv(m, env);
  fillBounds(d.tparams, m.tparams, menv);
  if (d.compact) {
    m.params = c.comps.map((f) => f.type);
    m.pnames = c.comps.map((f) => f.name);
  } else {
    m.params = paramTypes(d.params, menv);
    m.pnames = d.params.map((p) => p.name);
    for (const [i, p] of d.params.entries())
      if (p.varargs ? (m.params[i] as ArrayT).elem === VOID : m.params[i] === VOID) {
        noVoid(env, p.tn.pos);
        m.params[i] = ERR;
      }
  }
  m.ret = d.ret ? resolveType(d.ret, menv) : VOID;
  m.throws = d.throws.map((t) => resolveType(t, menv));
  for (const v of m.tparams) v.owner = `method <${m.tparams.map(tvName).join(",")}>${sigText(m)}`;
  if (!c.lib) methodModifiers(c, d, env);
  if (isCtor) {
    if (c.ctors.some((o) => sameErasedParams(o, m))) {
      err(
        env,
        d.pos,
        `constructor ${sigText(m)} is already defined in ${kindName(c)} ${c.name}`,
        "já existe um construtor com os mesmos tipos de parâmetro.",
      );
      return;
    }
    c.ctors.push(m);
    return;
  }
  const list = c.methods.get(d.name);
  if (!list) c.methods.set(d.name, [m]);
  else {
    const o = list.find((x) => sameErasedParams(x, m));
    if (o) {
      const sameSig = o.params.every((p, i) => eqT(p, m.params[i] as Type));
      err(
        env,
        d.pos,
        sameSig || o.tparams.length > 0
          ? `method ${sigText(m)} is already defined in ${kindName(c)} ${c.name}`
          : `name clash: ${sigText(m)} and ${sigText(o)} have the same erasure`,
        `\`${c.name}\` já tem um método \`${d.name}\` com os mesmos tipos de parâmetro. Sobrecarga exige parâmetros diferentes; só mudar o retorno não basta.`,
      );
      return;
    }
    list.push(m);
  }
}
const sameErasedParams = (a: MethodSym, b: MethodSym): boolean =>
  a.params.length === b.params.length &&
  a.params.every((p, i) => eqT(erasure(p), erasure(b.params[i] as Type)));

const noVoid = (env: Env, pos: number): void =>
  err(
    env,
    pos,
    "'void' type not allowed here",
    "`void` quer dizer sem valor, então não serve de tipo para um parâmetro.",
  );
/** Bit → palavra, na ordem em que o `javac` lista. */
const MOD_NAMES: [number, string][] = [
  [F.PUBLIC, "public"],
  [F.PRIVATE, "private"],
  [F.PROTECTED, "protected"],
  [F.STATIC, "static"],
  [F.FINAL, "final"],
  [F.SYNC, "synchronized"],
  [F.VOLATILE, "volatile"],
  [F.TRANSIENT, "transient"],
  [F.NATIVE, "native"],
  [F.ABSTRACT, "abstract"],
  [F.STRICTFP, "strictfp"],
  [F.DEFAULT, "default"],
  [F.SEALED, "sealed"],
  [F.NONSEALED, "non-sealed"],
];
const ACCESS = F.PUBLIC | F.PRIVATE | F.PROTECTED;
/** Modificadores que não cabem ali, ou que não combinam entre si (JLS 8 e 9). */
function checkFlags(env: Env, pos: number, flags: number, mask: number, isType: boolean): void {
  const names = (f: number) => MOD_NAMES.filter(([b]) => f & b).map(([, n]) => n);
  const bad = flags & ~mask;
  if (bad) {
    const list = names(bad);
    err(
      env,
      pos,
      `modifier ${list.join(",")} not allowed here`,
      `${list.map((n) => `\`${n}\``).join(" e ")} não ${list.length > 1 ? "podem" : "pode"} ser usado neste lugar.`,
    );
    return;
  }
  const pairs: [number, number][] = [
    ...(isType
      ? []
      : ([
          [F.ABSTRACT, F.PRIVATE | F.STATIC | F.DEFAULT],
          [F.STATIC | F.PRIVATE, F.DEFAULT],
        ] as [number, number][])),
    [F.ABSTRACT, F.FINAL | F.NATIVE | F.SYNC],
    [F.PUBLIC, F.PRIVATE | F.PROTECTED],
    [F.PRIVATE, F.PUBLIC | F.PROTECTED],
    [F.FINAL, F.VOLATILE],
    [F.FINAL, F.SEALED | F.NONSEALED],
    [F.SEALED, F.FINAL | F.NONSEALED],
  ];
  for (const [x, y] of pairs) {
    const a = names(flags & x)[0];
    const b = names(flags & y)[0];
    if (!a || !b) continue;
    err(
      env,
      pos,
      `illegal combination of modifiers: ${a} and ${b}`,
      a === "abstract" && b === "final"
        ? "`abstract` pede herança e `final` proíbe: escolha um."
        : `\`${a}\` e \`${b}\` não podem aparecer juntos.`,
    );
    return;
  }
}
/** Classe de topo, membro de outra ou declarada dentro de um método. */
export function classModifiers(d: ClassDecl, env: Env, where: "topo" | "membro" | "local"): void {
  let mask: number = F.FINAL | F.ABSTRACT | F.STRICTFP;
  if (where !== "local") mask |= F.PUBLIC | F.SEALED | F.NONSEALED;
  if (where === "membro") mask |= ACCESS | F.STATIC;
  if (d.kind === "enum") mask &= ~(F.ABSTRACT | F.FINAL | F.SEALED | F.NONSEALED);
  if (d.kind === "record") mask &= ~(F.ABSTRACT | F.SEALED | F.NONSEALED);
  checkFlags(env, d.pos, d.mods.flags, mask, true);
}
function methodModifiers(c: ClassSym, d: MethodDecl, env: Env): void {
  const f = d.mods.flags;
  let mask: number;
  if (!d.ret) mask = c.kind === "enum" ? F.PRIVATE : ACCESS;
  else if (c.isInterface)
    mask =
      f & (F.DEFAULT | F.STATIC | F.PRIVATE)
        ? F.ABSTRACT | F.PRIVATE | F.STATIC | F.PUBLIC | F.STRICTFP | F.DEFAULT
        : F.ABSTRACT | F.PUBLIC;
  else {
    mask = ACCESS | F.ABSTRACT | F.STATIC | F.SYNC | F.FINAL | F.STRICTFP;
    if (c.kind !== "record") mask |= F.NATIVE;
  }
  checkFlags(env, d.pos, f, mask, false);
  if (f & F.NATIVE) throw new Unsupported("método `native`", env.src, d.pos);
}

const autoSrc = (text: string): Source => new Source(text, "auto.java", 0, true);
const srcOfMethod = new WeakMap<MethodSym, Source>();
export const methodSrc = (m: MethodSym): Source => srcOfMethod.get(m) ?? m.owner.src;

/** Escreve em Java os métodos que o compilador gera e os acrescenta à classe. */
function addGenerated(c: ClassSym, text: string): void {
  addMethods(c, autoSrc(`class ${c.name || "X"} { ${text} }`), libLog);
}
/** Acrescenta à classe os métodos escritos dentro da classe em `src`. */
export function addMethods(c: ClassSym, src: Source, log: Log): MethodSym[] {
  const out: MethodSym[] = [];
  const u = new Parser(src, log).unit();
  const env: Env = { ...classEnv(c), src };
  for (const d of (u.classes[0] as ClassDecl).members) {
    if (d.k !== "MethodDecl") continue;
    const m = new MethodSym(d.ret ? d.name : "<init>", c, d.mods.flags);
    m.decl = d;
    d.sym = m;
    m.params = d.params.map((p) => resolveType(p.tn, env));
    m.pnames = d.params.map((p) => p.name);
    m.ret = d.ret ? resolveType(d.ret, env) : VOID;
    m.auto = "accessor";
    srcOfMethod.set(m, src);
    const list = c.methods.get(d.name);
    if (list) list.push(m);
    else c.methods.set(d.name, [m]);
    out.push(m);
  }
  return out;
}

function recordMembers(c: ClassSym, d: ClassDecl): void {
  const has = (name: string, n: number) =>
    c.methods.get(name)?.some((m) => m.params.length === n && !m.isStatic) ?? false;
  const canon = c.ctors.find(
    (k) =>
      k.params.length === c.comps.length &&
      k.params.every((p, i) => eqT(p, (c.comps[i] as VarSym).type)),
  );
  if (!canon) {
    const k = new MethodSym("<init>", c, c.flags & (F.PUBLIC | F.PRIVATE | F.PROTECTED) || 0);
    k.auto = "canon";
    k.params = c.comps.map((f) => f.type);
    k.pnames = c.comps.map((f) => f.name);
    if (d.comps.some((p) => p.varargs)) k.flags |= F.VARARGS;
    c.ctors.unshift(k);
  }
  for (const f of c.comps) {
    if (has(f.name, 0)) continue;
    const m = new MethodSym(f.name, c, F.PUBLIC);
    m.ret = f.type;
    m.auto = "accessor";
    const list = c.methods.get(f.name);
    if (list) list.push(m);
    else c.methods.set(f.name, [m]);
  }
  let text = "";
  const name = c.name;
  if (!has("toString", 0)) {
    const parts = c.comps.map((f, i) => `"${i > 0 ? ", " : ""}${f.name}=" + this.${f.name}`);
    text += `public final String toString() { return "${name}["${parts.map((p) => ` + ${p}`).join("")} + "]"; } `;
  }
  const wrap = (t: Type): string => {
    const n = show(t);
    return n === "int" ? "Integer" : n === "char" ? "Character" : n[0]?.toUpperCase() + n.slice(1);
  };
  if (!has("hashCode", 0)) {
    const parts = c.comps.map((f) =>
      isPrim(f.type)
        ? `$r = 31 * $r + ${wrap(f.type)}.hashCode(this.${f.name});`
        : `$r = 31 * $r + (this.${f.name} == null ? 0 : this.${f.name}.hashCode());`,
    );
    text += `public final int hashCode() { int $r = 0; ${parts.join(" ")} return $r; } `;
  }
  if (!has("equals", 1)) {
    const parts = c.comps.map((f) =>
      isPrim(f.type)
        ? `${wrap(f.type)}.compare(this.${f.name}, $p.${f.name}) == 0`
        : `(this.${f.name} == null ? $p.${f.name} == null : this.${f.name}.equals($p.${f.name}))`,
    );
    text += `public final boolean equals(Object $o) { return this == $o || $o instanceof ${name} $p${parts.map((p) => ` && ${p}`).join("")}; } `;
  }
  if (text) addGenerated(c, text);
}

function enumMembers(c: ClassSym): void {
  addGenerated(
    c,
    `public static ${c.name}[] values() { return $VALUES.clone(); }
     public static ${c.name} valueOf(String $n) {
       if ($n == null) throw new NullPointerException("Name is null");
       for (${c.name} $e : $VALUES) if ($e.name().equals($n)) return $e;
       throw new IllegalArgumentException("No enum constant ${c.full}." + $n);
     }`,
  );
}

// ---------- Arquivo da pessoa ----------
export function enterUnit(
  u: Unit,
  src: Source,
  log: Log,
): { unit: UnitScope; classes: ClassSym[] } {
  const compact = u.classes[0]?.implicit === true;
  const unit: UnitScope = {
    src,
    log,
    top: new Map(),
    named: new Map(),
    stars: [],
    statics: [],
    auto: compact,
    missing: new Map(),
    unknownStars: [],
  };
  for (const im of u.imports) enterImport(im, unit);
  const classes: ClassSym[] = [];
  const open = u.classes.filter((d) => d.mods.flags & F.PUBLIC);
  const own = open.find((d) => d.name === "Main") ?? open[0];
  for (const d of u.classes) {
    classModifiers(d, { unit, src } as Env, compact ? "membro" : "topo");
    // Uma classe pública sozinha dá nome ao arquivo; a segunda precisaria de outro arquivo.
    if (open.includes(d) && d !== own)
      log.add(
        src,
        d.pos,
        `${d.kind === "interface" || d.kind === "enum" || d.kind === "record" ? d.kind : "class"} ${d.name} is public, should be declared in a file named ${d.name}.java`,
        `cada arquivo Java tem no máximo uma classe \`public\`, com o nome do arquivo. Aqui já existe \`${own?.name}\`: tire o \`public\` de \`${d.name}\`.`,
      );
    if (unit.top.has(d.name)) {
      log.add(
        src,
        d.pos,
        `duplicate class: ${d.name}`,
        `já existe uma classe \`${d.name}\` no arquivo. Cada classe precisa de um nome próprio.`,
      );
      continue;
    }
    const c = declare(d, null, unit);
    unit.top.set(d.name, c);
    classes.push(c);
  }
  return { unit, classes };
}

function knownPackage(pkg: string): string | undefined {
  return KNOWN_PACKAGES[pkg];
}
const inKnown = (pkg: string, simple: string): boolean =>
  ` ${knownPackage(pkg) ?? ""} `.includes(` ${simple} `);

function enterImport(im: Import, unit: UnitScope): void {
  const env = { unit, src: unit.src } as Env;
  if (im.isModule) {
    if (im.name !== "java.base")
      throw new Unsupported(`o módulo \`${im.name}\``, unit.src, im.start);
    unit.auto = true;
    return;
  }
  const external = !im.name.startsWith("java.");
  if (im.isStatic) {
    const cls = im.star ? im.name : im.name.slice(0, im.name.lastIndexOf("."));
    const member = im.star ? "*" : im.name.slice(im.name.lastIndexOf(".") + 1);
    const c = classByFullName(cls);
    if (!c) {
      if (external || isKnownJdk(cls)) throw new Unsupported(`\`${cls}\``, unit.src, im.start);
      err(
        env,
        im.pos,
        `cannot find symbol\n  symbol: class ${cls.slice(cls.lastIndexOf(".") + 1)}`,
        `o \`import static\` aponta para \`${cls}\`, que não existe.`,
      );
      return;
    }
    unit.statics.push({ cls: c, name: member });
    return;
  }
  if (im.star) {
    if (
      Object.keys(LIB).some(
        (f) => f.startsWith(`${im.name}.`) && !f.slice(im.name.length + 1).includes("."),
      ) ||
      knownPackage(im.name)
    ) {
      unit.stars.push(im.name);
      return;
    }
    const c = classByFullName(im.name);
    if (c) {
      for (const [n, k] of c.classes) unit.named.set(n, k);
      return;
    }
    if (external || /^(java|javax|jdk)\./.test(im.name)) {
      if (im.name.startsWith("java.") && !/^java\.[a-z]+(\.[a-z]+)*$/.test(im.name)) {
        err(
          env,
          im.pos,
          `package ${im.name} does not exist`,
          `o pacote \`${im.name}\` não existe.`,
        );
        return;
      }
      throw new Unsupported(`o pacote \`${im.name}\``, unit.src, im.start);
    }
    return;
  }
  const simple = im.name.slice(im.name.lastIndexOf(".") + 1);
  const pkg = im.name.slice(0, im.name.lastIndexOf("."));
  const c = classByFullName(im.name);
  if (c) {
    unit.named.set(simple, c);
    return;
  }
  if (isKnownJdk(im.name) || external) {
    throw new Unsupported(`\`${im.name}\``, unit.src, im.start);
  }
  const pkgExists =
    knownPackage(pkg) !== undefined || Object.keys(LIB).some((f) => f.startsWith(`${pkg}.`));
  if (pkgExists)
    err(
      env,
      im.pos,
      `cannot find symbol\n  symbol:   class ${simple}\n  location: package ${pkg}`,
      `não existe a classe \`${simple}\` no pacote \`${pkg}\`. Confira a escrita, inclusive maiúsculas.${suggestClass(simple)}`,
    );
  else
    err(
      env,
      im.pos,
      `package ${pkg} does not exist`,
      `o pacote \`${pkg}\` não existe.${suggestClass(simple)}`,
    );
}
/** Classe real do JDK que o motor não tem. */
export function isKnownJdk(full: string): boolean {
  const dot = full.lastIndexOf(".");
  if (inKnown(full.slice(0, dot), full.slice(dot + 1))) return !hasLib(full);
  // Pacote que não está na lista: só dá para saber que parece uma classe do JDK.
  if (knownPackage(full.slice(0, dot)) !== undefined || !/^[A-Z]/.test(full.slice(dot + 1)))
    return false;
  return (
    /^(javax|jdk|sun|com\.sun)\./.test(full) ||
    /^java\.(net|sql|nio|rmi|awt|beans|security|text|util\.(concurrent|logging|zip|jar|prefs))\b/.test(
      full,
    )
  );
}
/** "java.util.List" ou "java.util.Map.Entry". */
export function classByFullName(full: string): ClassSym | null {
  const parts = full.split(".");
  for (let i = parts.length; i > 0; i--) {
    const c = libClass(parts.slice(0, i).join("."));
    if (!c) continue;
    let x: ClassSym | undefined = c;
    for (const p of parts.slice(i)) x = x?.classes.get(p);
    return x ?? null;
  }
  return null;
}
export function suggestClass(simple: string): string {
  const full = libSimple.get(simple);
  if (full) return ` O nome certo é \`${full}\`.`;
  const near = closest(simple, libSimple.keys());
  return near ? ` Você quis dizer \`${near}\`?` : "";
}

// ---------- Nome → classe ----------
export function memberClass(c: ClassSym, name: string): ClassSym | null {
  const own = c.classes.get(name);
  if (own) return own;
  if (c.stage < 2) return null;
  for (const s of c.sup ? [c.sup, ...c.ifs] : c.ifs) {
    const r = memberClass(s.sym, name);
    if (r) return r;
  }
  return null;
}
export function findClass(name: string, env: Env): ClassSym | null {
  for (let e: Env | null = env; e; e = e.outer) {
    for (let s: Scope | null = e.scope; s; s = s.parent) {
      const l = s.classes?.get(name);
      if (l) return l;
    }
    if (e.cls.name === name && !e.cls.anon) return e.cls;
    const m = memberClass(e.cls, name);
    if (m) return m;
  }
  const u = env.unit;
  const named = u.named.get(name) ?? u.top.get(name);
  if (named) return named;
  if (env.src.isLib || u.src.isLib) {
    const full = libSimple.get(name);
    if (full) return libClass(full);
  }
  const lang = libClass(LANG + name);
  if (lang) return lang;
  for (const p of u.stars) {
    const c = libClass(`${p}.${name}`);
    if (c) return c;
  }
  if (u.auto) {
    const full = libSimple.get(name);
    if (full) return libClass(full);
  }
  for (const s of u.statics)
    if (s.name === "*" || s.name === name) {
      const c = s.cls.classes.get(name);
      if (c) return c;
    }
  // Existe no JDK, mas não aqui.
  for (const p of ["java.lang", ...u.stars, ...(u.auto ? Object.keys(KNOWN_PACKAGES) : [])])
    if (inKnown(p, name)) throw new Unsupported(`a classe \`${name}\``, env.src);
  return null;
}
export function findTVar(name: string, env: Env): { v: TVar; isStatic: boolean } | null {
  let st = false;
  for (let e: Env | null = env; e; e = e.outer) {
    const v = e.tvars.get(name);
    if (v) {
      const ofMethod = e.meth?.tparams.includes(v) ?? false;
      return { v, isStatic: !ofMethod && (st || e.isStatic) };
    }
    if ((e.cls.flags & F.STATIC) !== 0 && !e.cls.local) st = true;
  }
  return null;
}

export function location(env: Env): string {
  const c = env.cls;
  const p = new Printer();
  if (c.anon) return `class ${p.str(c.type)}`;
  const t = p.str(c.type);
  return `${kindName(c) === "interface" ? "interface" : kindName(c) === "enum" ? "enum" : "class"} ${t}${p.where()}`;
}

/** Argumentos implícitos (da classe externa genérica) de uma classe interna citada pelo nome. */
function outerArgs(c: ClassSym, env: Env): Type[] | null {
  if (!c.inner || !c.outer || c.local || c.outer.allT.length === 0) return [];
  for (let e: Env | null = env; e; e = e.outer) {
    if (e.cls === c.outer || e.cls.isSubclassOf(c.outer) || isInside(e.cls, c.outer)) {
      return [...c.outer.allT];
    }
  }
  return null;
}
function isInside(c: ClassSym, o: ClassSym): boolean {
  for (let x: ClassSym | null = c; x; x = x.outer) if (x === o) return true;
  return false;
}

export function resolveType(tn: TypeNode, env: Env): Type {
  switch (tn.k) {
    case "TPrim":
      return PRIM_BY_NAME[tn.name] as Type;
    case "TArray":
      return arrayT(resolveType(tn.elem, env));
    case "TWild":
      return tn.bound
        ? { tag: "wild", kind: tn.kind, bound: resolveRef(tn.bound, env) }
        : { tag: "wild", kind: "?" };
    case "TVar":
      return ERR;
    case "TUnion":
      return ERR;
    case "TInter":
      return { tag: "inter", parts: tn.parts.map((p) => resolveType(p, env)) };
    case "TName":
      return resolveName(tn, env);
  }
}
function resolveRef(tn: TypeNode, env: Env): Type {
  const t = resolveType(tn, env);
  if (t.tag === "prim") {
    const w = show(t);
    const box = { int: "Integer", char: "Character" }[w] ?? w[0]?.toUpperCase() + w.slice(1);
    err(
      env,
      tn.pos,
      `unexpected type\n  required: reference\n  found:    ${w}`,
      `generics só aceitam tipos de referência. No lugar de \`${w}\`, use \`${box}\`.`,
    );
    return ERR;
  }
  return t;
}

function notFoundClass(name: string, pos: number, env: Env): Type {
  const full = libSimple.get(name);
  const prims: Record<string, string> = {
    string: "String",
    integer: "Integer",
    Int: "int",
    Bool: "boolean",
    bool: "boolean",
    str: "String",
  };
  const hint = prims[name]
    ? ` Em Java o tipo se escreve \`${prims[name]}\`.`
    : full
      ? ` Falta o \`import ${full};\` no começo do arquivo.`
      : (() => {
          const all = [...env.unit.top.keys(), ...env.cls.classes.keys(), ...libSimple.keys()];
          const near = closest(name, all);
          return near
            ? ` Você quis dizer \`${near}\`?`
            : " Confira a escrita, inclusive maiúsculas.";
        })();
  err(
    env,
    pos,
    env.header && !env.cls.outer
      ? `cannot find symbol\n  symbol: class ${name}`
      : `cannot find symbol\n  symbol:   class ${name}\n  location: ${location(env.header && env.outer ? env.outer : env)}`,
    `não existe um tipo chamado \`${name}\` aqui.${hint}`,
  );
  return ERR;
}

function resolveName(tn: TName, env: Env): Type {
  const parts = tn.parts;
  const p0 = parts[0] as TName["parts"][number];
  let sym: ClassSym | null = null;
  let i = 1;
  if (parts.length === 1 || p0.args) {
    const tv = findTVar(p0.name, env);
    if (tv && !p0.args) {
      if (tv.isStatic) {
        err(
          env,
          p0.pos,
          `non-static type variable ${p0.name} cannot be referenced from a static context`,
          `\`${p0.name}\` pertence a cada objeto da classe genérica, e um membro \`static\` não tem objeto. Declare o parâmetro no método: \`static <${p0.name}>\`.`,
        );
        return ERR;
      }
      return tv.v;
    }
  }
  try {
    sym = findClass(p0.name, env);
  } catch (e) {
    if (e instanceof Unsupported) throw new Unsupported(e.what, env.src, p0.pos);
    throw e;
  }
  if (!sym) {
    if (parts.length === 1) return notFoundClass(p0.name, p0.pos, env);
    // Nome com pacote.
    let full = p0.name;
    for (; i < parts.length; i++) {
      full += `.${(parts[i] as TName["parts"][number]).name}`;
      const c = libClass(full);
      if (c) {
        sym = c;
        i++;
        break;
      }
      if (isKnownJdk(full)) throw new Unsupported(`\`${full}\``, env.src, tn.pos);
    }
    if (!sym) {
      const pkg = parts
        .slice(0, -1)
        .map((p) => p.name)
        .join(".");
      if (/^(java|javax|jdk|org|com|io|jakarta)$/.test(p0.name))
        throw new Unsupported(`\`${full}\``, env.src, tn.pos);
      err(env, tn.pos, `package ${pkg} does not exist`, `não existe \`${pkg}\`.`);
      return ERR;
    }
  }
  let node = parts[i - 1] as TName["parts"][number];
  let t = applyArgs(sym, node, env, null);
  for (; i < parts.length; i++) {
    node = parts[i] as TName["parts"][number];
    if (t.tag !== "class") return ERR;
    const outerT: ClassT = t;
    const next: ClassSym | null = memberClass(outerT.sym.header(), node.name);
    if (!next) {
      err(
        env,
        tn.pos,
        `cannot find symbol\n  symbol:   class ${node.name}\n  location: ${kindName(outerT.sym)} ${show(outerT)}`,
        `\`${outerT.sym.name}\` não tem uma classe chamada \`${node.name}\`.`,
      );
      return ERR;
    }
    t = applyArgs(next, node, env, outerT);
  }
  return t;
}
function applyArgs(
  sym: ClassSym,
  part: TName["parts"][number],
  env: Env,
  outerT: ClassT | null,
): Type {
  const n = sym.tparams.length;
  const outer =
    sym.inner && sym.outer && !sym.local && sym.outer.allT.length > 0
      ? outerT && outerT.args.length > 0
        ? [...outerT.args]
        : outerArgs(sym, env)
      : [];
  if (!part.args) {
    if (n > 0 || outer === null || part.diamond) return { tag: "class", sym, args: [] };
    return outer.length > 0 ? { tag: "class", sym, args: outer } : sym.type;
  }
  if (n === 0) {
    err(
      env,
      part.pos + part.name.length,
      `type ${sym.name} does not take parameters`,
      `\`${sym.name}\` não é uma classe genérica, então não recebe \`<...>\`.`,
    );
    return sym.type;
  }
  if (part.args.length !== n) {
    err(
      env,
      part.pos + part.name.length,
      `wrong number of type arguments; required ${n}`,
      `\`${sym.name}\` precisa de ${n} ${n === 1 ? "tipo" : "tipos"} entre \`<\` e \`>\`, e recebeu ${part.args.length}.`,
    );
    return ERR;
  }
  const args = part.args.map((a) => (a.k === "TWild" ? resolveType(a, env) : resolveRef(a, env)));
  if (args.some((a) => a.tag === "err")) return ERR;
  return { tag: "class", sym, args: [...args, ...(outer ?? [])] };
}
