// Escolha de método (JLS 15.12) e inferência de tipos na chamada (JLS 18).
import type { Call, Expr, Lambda, MRef, NewE } from "./ast";
import { F } from "./ast";
import type { Attr } from "./attr";
import { MISSING } from "./lib";
import { Unsupported } from "./source";
import {
  applyInst,
  asSuper,
  boxed,
  type ClassSym,
  type ClassT,
  capture,
  classT,
  core,
  type Descriptor,
  deref,
  descriptor,
  ERR,
  eqT,
  erasure,
  ICtx,
  INT,
  type InferFail,
  isConvertible,
  isObject,
  isPrim,
  isProper,
  isRaw,
  isSame,
  isSubtype,
  type MethodSym,
  mapType,
  memberType,
  Printer,
  primWidens,
  subst,
  type TVar,
  type Type,
  unboxed,
  upward,
  VOID,
} from "./types";
import { type Env, kindName } from "./universe";

/** Argumento já examinado até onde dá sem saber o tipo esperado. */
export type Arg =
  | { k: "t"; e: Expr; t: Type }
  | { k: "par"; e: Expr; in: Arg }
  | { k: "lam"; e: Lambda; env: Env }
  | { k: "mref"; e: MRef; env: Env }
  | { k: "cond"; e: Expr; a: Arg; b: Arg }
  | { k: "call"; e: Call | NewE; prep: Prep };

/** Método visto a partir do tipo em que é chamado. */
export interface Cand {
  m: MethodSym;
  site: Type;
  tparams: TVar[];
  params: Type[];
  ret: Type;
}
export interface Prep extends Cand {
  e: Call | NewE | MRef;
  env: Env;
  args: Arg[];
  phase: 1 | 2 | 3;
}
interface Detail {
  /** Texto do `javac`. */
  en: string;
  pt: string;
  pos: number;
  arity?: boolean;
  infer?: boolean;
}

export class Infer extends ICtx {
  pending: { a: Extract<Arg, { k: "lam" | "mref" }>; formal: Type }[] = [];
  fin: (() => void)[] = [];
}

const ptType = (p: Printer, t: Type): string => `\`${p.str(t)}\``;

export class Resolver {
  constructor(private readonly attr: Attr) {}

  // ---------- Candidatos ----------
  candidate(m: MethodSym, site: Type, isNew = false): Cand {
    const owner = m.owner;
    const raw = !m.isStatic && !m.isCtor && isRaw(asSuper(site, owner) ?? site);
    let base: ClassT | null | undefined;
    const at = (t: Type): Type => {
      if (raw) return erasure(t);
      if (m.isStatic || m.isCtor || owner.allT.length === 0) return t;
      // `K extends Comparable<? super K>`: o limite entra capturado, uma vez por chamada.
      if (base === undefined) {
        const s = asSuper(site, owner);
        base = s && (capture(s) as ClassT);
      }
      return base ? (base.args.length > 0 ? subst(t, owner.allT, base.args) : erasure(t)) : t;
    };
    if (isNew) {
      const s = site as ClassT;
      const sub = (t: Type) =>
        s.args.length > 0 ? subst(t, owner.allT, s.args) : owner.allT.length > 0 ? erasure(t) : t;
      return { m, site, tparams: m.tparams, params: m.params.map(sub), ret: site };
    }
    return {
      m,
      site,
      tparams: raw ? [] : m.tparams,
      params: m.params.map(at),
      ret: at(m.ret),
    };
  }
  /** Métodos com esse nome visíveis em `site`, sem os que foram sobrescritos. */
  methodsOf(site: Type, name: string, env: Env): Cand[] {
    const out: Cand[] = [];
    const seen: MethodSym[] = [];
    const visit = (c: ClassSym): void => {
      for (const m of c.members().methods.get(name) ?? []) {
        // Método `static` de interface não é herdado: só vale pelo nome dela.
        if (m.isStatic && c.isInterface && !roots.includes(c)) continue;
        if (c.lib && !env.src.isLib && !(m.flags & (F.PUBLIC | F.PROTECTED))) continue;
        if (onlyItf && c === core().Object && m.flags & F.PROTECTED) continue;
        if (seen.some((s) => s === m || overrides(s, m))) continue;
        seen.push(m);
        out.push(this.candidate(m, site));
      }
    };
    const roots: ClassSym[] = [];
    const add = (t0: Type): void => {
      const t = deref(t0);
      if (t.tag === "class") roots.push(t.sym);
      else if (t.tag === "tvar") add(t.upper);
      else if (t.tag === "inter") t.parts.forEach(add);
      else if (t.tag === "wild") add(t.bound ?? core().Object.type);
      else if (t.tag === "array") roots.push(core().Object);
    };
    add(site);
    // Interface não herda os métodos protegidos de Object (`clone`, `finalize`).
    const onlyItf = roots.every((r) => r.isInterface);
    // Classes antes de interfaces, da mais específica para a mais geral.
    const order: ClassSym[] = [];
    for (const r of roots) for (const s of r.allSupers()) if (!order.includes(s)) order.push(s);
    order.sort((a, b) => (a === b ? 0 : a.isSubclassOf(b) ? -1 : b.isSubclassOf(a) ? 1 : 0));
    for (const c of order) if (!c.isInterface) visit(c);
    for (const c of order) if (c.isInterface) visit(c);
    return out;
  }

  // ---------- Compatibilidade de um argumento ----------
  mismatch(s0: Type, t0: Type, pos: number, p = new Printer()): Detail {
    const s = applyInst(s0);
    const t = applyInst(t0);
    if (s.tag === "prim" && t.tag === "prim" && primWidens(t, s) && s.name !== "boolean")
      return {
        en: `possible lossy conversion from ${s.name} to ${t.name}`,
        pt: `um valor \`${s.name}\` pode não caber em \`${t.name}\`. Se você aceita perder a parte que não cabe, escreva a conversão: \`(${t.name}) valor\`.`,
        pos,
      };
    const lossy =
      s.tag === "prim" &&
      t.tag === "prim" &&
      s.name !== "boolean" &&
      t.name !== "boolean" &&
      s.name !== "void";
    if (lossy)
      return {
        en: `possible lossy conversion from ${p.str(s)} to ${p.str(t)}`,
        pt: `um valor \`${p.str(s)}\` pode não caber em \`${p.str(t)}\`. Se é isso mesmo, escreva a conversão: \`(${p.str(t)}) valor\`.`,
        pos,
      };
    const a = p.str(s);
    const b = p.str(t);
    let pt = `esperava \`${b}\`, mas recebeu \`${a}\`.`;
    if (s === VOID) pt = `este método não devolve valor (\`void\`), e aqui é preciso um \`${b}\`.`;
    else if (a === "String" && (b === "int" || b === "Integer"))
      pt += " Texto não vira número sozinho: use `Integer.parseInt(texto)`.";
    else if (a === "String" && (b === "double" || b === "Double"))
      pt += " Texto não vira número sozinho: use `Double.parseDouble(texto)`.";
    else if (a === "String" && b === "char")
      pt +=
        " Um `char` é um caractere só, com aspas simples: `'a'`. Para pegar um do texto, use `texto.charAt(0)`.";
    else if (b === "String" && s.tag === "prim")
      pt += " Para virar texto, use `String.valueOf(valor)`.";
    else if (b === "boolean" && s.tag === "prim")
      pt +=
        " Em Java, número não vale como verdadeiro ou falso: escreva a comparação, como `x != 0`.";
    else if (s.tag === "class" && t.tag === "class" && s.sym === t.sym && s.args.length > 0)
      pt +=
        " Tipos genéricos com argumentos diferentes não são compatíveis, mesmo que um herde do outro.";
    else if (s.tag === "class" && t.tag === "class" && t.sym.isSubclassOf(s.sym))
      pt += ` Nem todo \`${a}\` é \`${b}\`: se você tem certeza, confira com \`instanceof\` e converta.`;
    return { en: `${a} cannot be converted to ${b}`, pt, pos };
  }

  /** null = compatível. Com `ctx`, acumula restrições nas variáveis de inferência. */
  compat(a: Arg, formal0: Type, phase: 1 | 2 | 3, ctx: Infer | null): Detail | null {
    const formal = deref(formal0);
    switch (a.k) {
      case "t": {
        const s = deref(a.t);
        if (s.tag === "err" || formal.tag === "err") return null;
        if (phase === 1 && s.tag !== "null" && isPrim(s) !== isPrim(formal))
          return this.mismatch(s, formal, a.e.pos);
        return isConvertible(s, formal, ctx ?? undefined)
          ? null
          : this.mismatch(s, formal, a.e.pos);
      }
      case "par":
        return this.compat(a.in, formal, phase, ctx);
      case "cond":
        for (const x of [a.a, a.b]) {
          const d = this.compat(x, formal, phase, ctx);
          if (d)
            return {
              ...d,
              en: `bad type in conditional expression\n      ${d.en}`,
              pt: `num dos lados do \`? :\`, ${d.pt}`,
            };
        }
        return null;
      case "call": {
        const c = ctx ?? new Infer();
        const ret = deref(this.instantiate(a.prep, c, false));
        if (phase === 1 && isPrim(formal) && ret.tag !== "prim")
          return this.mismatch(ret, formal, a.e.pos);
        if (isConvertible(ret, formal, c)) return null;
        return this.mismatch(ret, formal, a.e.pos);
      }
      case "lam": {
        if (formal.tag === "ivar" || formal.tag === "tvar") return null;
        const d = descriptor(this.explicitTarget(formal, a.e, a.env));
        if (!d) return this.notFunctional(formal, a.e.pos);
        const e = a.e;
        if (d.params.length !== e.params.length)
          return {
            en: "incompatible parameter types in lambda expression",
            pt: `a lambda recebe ${plural(e.params.length, "parâmetro")}, mas aqui ela precisa receber ${d.params.length}.`,
            pos: e.pos,
          };
        const isVoid = d.ret === VOID;
        const shape = lambdaShape(e);
        if (isVoid && !shape.voidOk)
          return {
            en: "bad return type in lambda expression",
            pt: "aqui a lambda não deve devolver valor.",
            pos: e.body.pos,
          };
        if (!isVoid && !shape.valueOk)
          return {
            en: "bad return type in lambda expression\n    missing return value",
            pt: "a lambda precisa devolver um valor.",
            pos: e.pos,
          };
        return null;
      }
      case "mref": {
        if (formal.tag === "ivar" || formal.tag === "tvar") return null;
        const d = descriptor(formal);
        return d ? null : this.notFunctional(formal, a.e.pos);
      }
    }
  }
  private notFunctional(t: Type, pos: number): Detail {
    const p = new Printer();
    return {
      en: `${p.str(applyInst(t))} is not a functional interface`,
      pt: `uma lambda só cabe onde se espera uma interface com um único método abstrato, e \`${p.str(applyInst(t))}\` não é uma.`,
      pos,
    };
  }

  /** Tipo do parâmetro formal que recebe o argumento i, abrindo os varargs. */
  formalAt(params: readonly Type[], i: number, phase: number): Type {
    const last = params.length - 1;
    if (phase === 3 && i >= last) {
      const t = params[last] as Type;
      return t.tag === "array" ? t.elem : t;
    }
    return params[i] as Type;
  }
  private arityOk(c: Cand, n: number, phase: number): boolean {
    return phase === 3 ? c.m.varargs && n >= c.params.length - 1 : n === c.params.length;
  }
  /** Por que o método não serve, ou null se serve. */
  private inapplicable(c: Cand, args: readonly Arg[], phase: 1 | 2 | 3): Detail | null {
    if (!this.arityOk(c, args.length, phase))
      return {
        en: "actual and formal argument lists differ in length",
        pt: "a quantidade de argumentos é outra",
        pos: 0,
        arity: true,
      };
    const ctx = new Infer();
    const vars = ctx.fresh(c.tparams);
    const generic = vars.length > 0;
    for (const [i, a] of args.entries()) {
      const f = subst(this.formalAt(c.params, i, phase), c.tparams, vars);
      const d = this.compat(a, f, phase, ctx);
      if (d) {
        if (generic && ctx.fail && a.k !== "lam" && a.k !== "mref")
          return { ...this.boundsText(ctx.fail, a.e.pos), infer: true };
        return d;
      }
    }
    if (generic && ctx.fail)
      return { ...this.boundsText(ctx.fail, args[0]?.e.pos ?? 0), infer: true };
    return null;
  }

  boundsText(f: InferFail, pos: number, p = new Printer()): Detail {
    const l = (ts: Type[]) =>
      ts
        .map((t) => p.str(applyInst(t)))
        .filter((x, i, all) => all.indexOf(x) === i)
        .join(",");
    const T = p.str(f.v.tv);
    let en: string;
    if (f.a === "eq" && f.b === "eq")
      en = `inference variable ${T} has incompatible equality constraints ${l(f.eq)}`;
    else {
      const parts: string[] = [];
      if (f.a === "eq" || f.b === "eq") parts.push(`    equality constraints: ${l(f.eq)}`);
      if (f.a === "up" || f.b === "up") {
        parts.push(`    upper bounds: ${l(f.up)}`);
      }
      if (f.a === "lo" || f.b === "lo") parts.push(`    lower bounds: ${l(f.lo)}`);
      en = `inference variable ${T} has incompatible bounds\n${parts.join("\n")}`;
    }
    const got = l([...f.eq, ...f.lo]);
    return {
      en,
      pt: `os tipos não combinam: \`${T}\` precisaria ser ao mesmo tempo ${got
        .split(",")
        .map((x) => `\`${x}\``)
        .join(" e ")}${f.a === "up" || f.b === "up" ? `, dentro do limite \`${l(f.up)}\`` : ""}.`,
      pos,
    };
  }

  // ---------- Seleção ----------
  /** Escolhe o método; em caso de erro, relata e devolve null. */
  select(
    cands: readonly Cand[],
    args: Arg[],
    env: Env,
    what: { name: string; pos: number; isNew: boolean; site: Type; loc?: string },
    e: Call | NewE | MRef,
  ): Prep | null {
    if (args.some((a) => a.k === "t" && a.t.tag === "err")) {
      // Um argumento já tem erro: não acumula outro em cima.
      const ok = cands.filter((c) => c.params.length === args.length || c.m.varargs);
      for (const a of args) this.orphan(a);
      const only = ok[0];
      if (ok.length > 0 && only)
        this.errRet = ok.length === 1 && only.tparams.length === 0 ? only.ret : ERR;
      else this.errRet = ERR;
      return null;
    }
    for (const a of args)
      if (a.k === "t" && a.t === VOID) {
        this.attr.err(
          env,
          a.e.pos,
          "'void' type not allowed here",
          "este método não devolve valor (`void`), então não pode ser usado como argumento.",
        );
        this.errRet = ERR;
        return null;
      }
    for (const phase of [1, 2, 3] as const) {
      const ok = cands.filter(
        (c) => this.arityOk(c, args.length, phase) && !this.inapplicable(c, args, phase),
      );
      if (ok.length === 0) continue;
      const best = this.mostSpecific(ok, args, phase);
      if (best.length === 1) return { ...(best[0] as Cand), e, env, args, phase };
      const [a, b] = best as [Cand, Cand];
      // Mesmo método em duas interfaces: a classe que junta as duas já foi avisada.
      if (
        a.m.owner.isInterface &&
        b.m.owner.isInterface &&
        a.params.every((x, i) => eqT(x, b.params[i] as Type))
      )
        return { ...a, e, env, args, phase };
      const p = new Printer();
      const t1 = `${a.m.isCtor ? "constructor" : "method"} ${this.sigOf(a, p)} in ${a.m.owner.name}`;
      const t2 = `${b.m.isCtor ? "constructor" : "method"} ${this.sigOf(b, p)} in ${b.m.owner.name}`;
      this.attr.err(
        env,
        what.pos,
        `reference to ${what.name} is ambiguous\n  both ${t1} and ${t2} match${p.where()}`,
        `a chamada serve para mais de uma versão de \`${what.name}\`, e o compilador não sabe qual usar. Deixe o tipo do argumento explícito, com uma variável ou um cast.`,
      );
      this.errRet = eqT(a.ret, b.ret) ? a.ret : ERR;
      return null;
    }
    this.checkMissing(
      cands,
      what.isNew ? "<init>" : what.name,
      args.length,
      what.site,
      env,
      what.pos,
    );
    this.report(cands, args, env, what);
    for (const a of args) this.orphan(a);
    this.errRet = cands.length === 1 ? (cands[0] as Cand).ret : ERR;
    if (cands.length === 1 && (cands[0] as Cand).tparams.length > 0) this.errRet = ERR;
    return null;
  }
  /** Tipo a supor depois de um erro já relatado. */
  errRet: Type = ERR;

  /** Lambda ou referência que ficou sem tipo por causa de um erro: não gera outro. */
  private orphan(a: Arg): void {
    if (a.k === "lam" || a.k === "mref" || a.k === "call") a.e.type = ERR;
  }

  /** O JDK tem esse membro, mas a biblioteca do motor não. */
  checkMissing(
    _cands: readonly Cand[],
    name: string,
    n: number,
    site: Type,
    env: Env,
    pos: number,
  ): void {
    if (env.src.isLib) return;
    const visit = (t0: Type): void => {
      const t = deref(t0);
      if (t.tag === "tvar") visit(t.upper);
      if (t.tag === "inter") t.parts.forEach(visit);
      if (t.tag !== "class") return;
      for (const c of t.sym.allSupers()) {
        if (!c.lib) continue;
        const list = MISSING[c.full];
        if (!list) continue;
        const key = name === "<init>" ? "new" : name;
        if (
          list
            .split(" ")
            .some(
              (x) =>
                x === `${key}/${n}` ||
                x === `${key}/*` ||
                (x.startsWith(`${key}/`) &&
                  x.endsWith("+") &&
                  n >= Number.parseInt(x.slice(key.length + 1), 10) - 1),
            )
        )
          throw new Unsupported(
            name === "<init>"
              ? `este construtor de \`${c.name}\``
              : `\`${c.name}.${name}\` com ${plural(n, "argumento")}`,
            env.src,
            pos,
          );
      }
    };
    visit(site);
  }

  private sigOf(c: Cand, p: Printer): string {
    const tp = c.m.tparams.length > 0 ? `<${c.m.tparams.map((t) => p.str(t)).join(",")}>` : "";
    return `${tp}${c.m.isCtor ? c.m.owner.name : c.m.name}(${p.sig(c.m)})`;
  }
  /** Tipos dos argumentos, na forma que o `javac` mostra. */
  argTypes(args: readonly Arg[], p: Printer): string {
    if (args.length === 0) return "no arguments";
    const one = (a: Arg): string => {
      switch (a.k) {
        case "t":
          return p.str(a.t);
        case "par":
          return one(a.in);
        case "lam": {
          const src = a.env.src.text;
          const ps = a.e.params.map((x) => x.name).join(",");
          const body =
            a.e.body.k === "Block" ? "{ [...] }" : elide(src.slice(a.e.body.start, a.e.body.end));
          return `(${ps})->${body}`;
        }
        case "mref":
          return a.env.src.text.slice(a.e.start, a.e.end);
        case "cond": {
          const src = a.e;
          return `${one(a.a)}`.length > 0 ? `${src.k === "Cond" ? "" : ""}${one(a.a)}` : "";
        }
        case "call":
          return p.str(this.standaloneRet(a.prep));
      }
    };
    return args.map(one).join(",");
  }
  private standaloneRet(prep: Prep): Type {
    const c = new Infer();
    const r = this.instantiate(prep, c, false);
    c.resolveIn(r);
    return applyInst(r);
  }

  private report(
    cands: readonly Cand[],
    args: readonly Arg[],
    env: Env,
    what: { name: string; pos: number; isNew: boolean; site: Type; loc?: string },
  ): void {
    const reasons = cands.map((c) => ({
      c,
      d: (this.inapplicable(c, args, c.m.varargs ? 3 : 2) ??
        this.inapplicable(c, args, 1)) as Detail,
    }));
    const p = new Printer();
    const found = this.argTypes(args, p);
    // Mesma regra do `javac`: só o erro de quantidade de método sem genéricos some da lista.
    const near = reasons.filter((r) => !r.d.arity || r.c.tparams.length > 0);
    const list = near.length > 0 ? near : reasons;
    const word = what.isNew ? "constructor" : "method";
    if (list.length === 1) {
      const { c, d } = list[0] as (typeof reasons)[number];
      if (!d.arity && !d.infer && !c.m.varargs) {
        // O `javac` resume: aponta direto para o argumento errado.
        this.attr.log.simplified = true;
        this.attr.err(
          env,
          d.pos,
          `incompatible types: ${d.en}${this.whereOf(d)}`,
          `argumento do tipo errado em \`${what.name}\`: ${d.pt}`,
        );
        return;
      }
      const req = c.m.params.length === 0 ? "no arguments" : p.list(c.m.params);
      const owner = c.m.owner;
      const nm = what.isNew ? owner.name : what.name;
      const why = c.m.varargs && !d.arity ? `varargs mismatch; ${d.en}` : d.en;
      const reason = d.infer
        ? d.en
        : c.tparams.length > 0
          ? `cannot infer type-variable(s) ${p.list(c.tparams)}\n      (${why})`
          : why;
      const ownerT = p.str(owner.type);
      this.attr.err(
        env,
        what.pos,
        `${word} ${nm} in ${kindName(owner)} ${ownerT} cannot be applied to given types;\n  required: ${req}\n  found:    ${found}\n  reason: ${reason}${p.where()}`,
        d.arity
          ? this.arityPt(c, args, nm, what.isNew, p)
          : `argumento do tipo errado em \`${nm}\`: ${d.pt}`,
      );
      return;
    }
    const deeper = (d: Detail): Detail => ({ ...d, en: d.en.replace(/\n/g, "\n    ") });
    const lines = list.map(({ c, d: d0 }) => {
      const d = deeper(d0);
      const head = `    ${word} ${c.m.owner.name}.${this.sigOf(c, p)} is not applicable`;
      const why = d.arity
        ? c.tparams.length > 0
          ? `(cannot infer type-variable(s) ${p.list(c.tparams)}\n        (${d.en}))`
          : `(${d.en})`
        : d.infer
          ? `(${d.en})`
          : c.tparams.length > 0
            ? `(cannot infer type-variable(s) ${p.list(c.tparams)}\n        (${c.m.varargs ? "varargs" : "argument"} mismatch; ${d.en}))`
            : `(${c.m.varargs ? "varargs" : "argument"} mismatch; ${d.en})`;
      return `${head}\n      ${why}`;
    });
    if (near.length > 0 && near.length < reasons.length) this.attr.log.simplified = true;
    const nm = what.isNew ? (list[0] as (typeof reasons)[number]).c.m.owner.name : what.name;
    const forms = list
      .slice(0, 4)
      .map(({ c }) => `\`${nm}(${p.sig(c.m)})\``)
      .join(", ");
    this.attr.err(
      env,
      what.pos,
      `no suitable ${word} found for ${nm}(${found === "no arguments" ? found : found})\n${lines.join("\n")}${p.where()}`,
      `nenhuma versão de \`${nm}\` aceita ${found === "no arguments" ? "uma chamada sem argumentos" : `(\`${found.split(",").join(", ")}\`)`}. As que existem: ${forms}.`,
    );
  }
  private whereOf(_d: Detail): string {
    return "";
  }
  private arityPt(c: Cand, args: readonly Arg[], nm: string, isNew: boolean, p: Printer): string {
    const n = c.params.length;
    const names =
      c.m.pnames.length === n ? c.m.params.map((t, i) => `${p.str(t)} ${c.m.pnames[i]}`) : [];
    const sig =
      n === 0 ? "nenhum argumento" : `${plural(n, "argumento")} (\`${names.join(", ")}\`)`;
    const got = args.length === 0 ? "nenhum" : String(args.length);
    return `${isNew ? `o construtor de \`${nm}\`` : `\`${nm}\``} espera ${sig}, e a chamada passou ${got}.`;
  }

  // ---------- Mais específico ----------
  private mostSpecific(ok: readonly Cand[], args: readonly Arg[], phase: 1 | 2 | 3): Cand[] {
    if (ok.length === 1) return [...ok];
    const best = ok.filter((a) => ok.every((b) => a === b || this.moreSpecific(a, b, args, phase)));
    if (best.length === 1) return best;
    const pool = best.length > 1 ? best : ok;
    if (best.length > 1) {
      // Mesma assinatura: fica com o concreto, ou com qualquer um dos abstratos.
      const conc = best.filter((c) => !c.m.isAbstract);
      if (conc.length === 1) return conc;
      if (conc.length === 0) {
        const pick =
          best.find((a) => best.every((b) => a === b || isSubtype(a.ret, b.ret))) ??
          (best[0] as Cand);
        return [pick];
      }
      const sub = conc.find((a) => conc.every((b) => a === b || a.m.owner.isSubclassOf(b.m.owner)));
      if (sub) return [sub];
    }
    return [...pool];
  }
  private moreSpecific(a: Cand, b: Cand, args: readonly Arg[], phase: 1 | 2 | 3): boolean {
    const ctx = new Infer();
    const vars = ctx.fresh(b.tparams);
    const n = phase === 3 ? Math.max(args.length, a.params.length, b.params.length) : args.length;
    for (let i = 0; i < n; i++) {
      const s = this.formalAt(a.params, i, phase);
      const t = subst(this.formalAt(b.params, i, phase), b.tparams, vars);
      if (s === undefined || t === undefined) return false;
      const arg = args[i];
      if (arg && (arg.k === "lam" || arg.k === "mref") && !eqT(s, t)) {
        if (this.fnMoreSpecific(arg, s, t)) continue;
        if (!isSubtype(s, t)) return false;
        continue;
      }
      if (isPrim(s) !== isPrim(t)) {
        // Prefere o parâmetro da mesma natureza que o argumento.
        const at = arg?.k === "t" ? arg.t : null;
        if (at && isPrim(at) === isPrim(s)) continue;
        if (at && isPrim(at) === isPrim(t)) return false;
        return false;
      }
      if (!isSubtype(s, t)) return false;
    }
    return !ctx.fail;
  }
  private fnMoreSpecific(arg: Arg, s: Type, t: Type): boolean {
    const a = descriptor(s);
    const b = descriptor(t);
    if (!a || !b || a.params.length !== b.params.length) return false;
    const e = arg.e;
    if (e.k === "Lambda" && !e.explicit) return false;
    if (b.ret === VOID) return true;
    if (a.ret === VOID) return false;
    const ra = deref(a.ret);
    const rb = deref(b.ret);
    if (isPrim(ra) !== isPrim(rb)) {
      // Corpo de tipo primitivo prefere a interface que devolve primitivo.
      const prim = this.bodyIsPrim(arg);
      return prim === null ? false : prim === isPrim(ra);
    }
    return isSubtype(ra, rb);
  }
  private bodyIsPrim(arg: Arg): boolean | null {
    if (arg.k === "mref") {
      const m = this.exactMethod(arg.e, arg.env);
      return m ? isPrim(m.m.ret) : null;
    }
    if (arg.k !== "lam" || arg.e.body.k === "Block") return null;
    const b = arg.e.body;
    return b.k === "Lit" ? b.lit !== "String" && b.lit !== "null" : b.k === "Binary";
  }

  // ---------- Instanciação ----------
  instantiate(prep: Prep, ctx: Infer, commit: boolean): Type {
    const vars = ctx.fresh(prep.tparams, prep.m.throws);
    const note = { unchecked: false };
    for (const [i, a] of prep.args.entries()) {
      const f = subst(this.formalAt(prep.params, i, prep.phase), prep.tparams, vars);
      if (commit) this.commit(a, f, prep.phase, ctx);
      else this.compat(a, f, prep.phase, ctx);
      if (a.k === "t") {
        const t = deref(a.t);
        const g = deref(f);
        if (t.tag === "class" && g.tag === "class" && g.args.length > 0) {
          const sup = asSuper(t, g.sym);
          if (sup && isRaw(sup)) note.unchecked = true;
        }
      }
    }
    let ret = subst(prep.ret, prep.tparams, vars);
    if (note.unchecked && !prep.m.isCtor) ret = erasure(prep.ret);
    ret = capture(ret);
    if (commit) {
      const { e, m, phase } = prep;
      if (e.k !== "MRef") {
        e.sym = m;
        e.va = phase === 3;
        ctx.fin.push(() => {
          e.type = applyInst(ret);
          this.attr.afterCall(
            prep,
            vars.map((v) => applyInst(v)),
          );
          if (e.k === "New" && e.body && e.type.tag === "class")
            this.attr.anon(e, prep.env, e.type, prep.args);
        });
      }
    }
    return ret;
  }
  private commit(a: Arg, formal: Type, phase: 1 | 2 | 3, ctx: Infer): Detail | null {
    switch (a.k) {
      case "t":
        return this.compat(a, formal, phase, ctx);
      case "par": {
        const d = this.commit(a.in, formal, phase, ctx);
        ctx.fin.push(() => {
          a.e.type = innerType(a.in);
        });
        return d;
      }
      case "cond": {
        const d = this.commit(a.a, formal, phase, ctx) ?? this.commit(a.b, formal, phase, ctx);
        ctx.fin.push(() => {
          const f = applyInst(formal);
          a.e.type = f;
        });
        return d;
      }
      case "call": {
        const ret = this.instantiate(a.prep, ctx, true);
        return isConvertible(ret, formal, ctx) ? null : this.mismatch(ret, formal, a.e.pos);
      }
      default:
        ctx.pending.push({ a, formal });
        return null;
    }
  }

  commitReturn(a: Arg, formal: Type, ctx: Infer): Detail | null {
    return this.commit(a, formal, 2, ctx);
  }

  /** Termina a chamada com o tipo esperado (ou sem ele). Devolve o tipo da expressão. */
  finish(prep: Prep, target: Type | null): Type {
    const { e, env, m } = prep;
    if (prep.tparams.length === 0) {
      if (e.k !== "MRef") {
        e.sym = m;
        e.va = prep.phase === 3;
      }
      const { log } = this.attr;
      const n = log.diags.length;
      for (const [i, a] of prep.args.entries())
        this.attr.finishArg(a, this.formalAt(prep.params, i, prep.phase));
      if (log.diags.slice(n).some((x) => x.original.startsWith("incompatible types: bad return")))
        log.simplified = true;
      const t = capture(prep.ret);
      e.type = t;
      this.attr.afterCall(prep, []);
      return t;
    }
    const ctx = new Infer();
    const ret = this.instantiate(prep, ctx, true);
    let why: { en: string; pt: string } | null = null;
    if (target && target.tag !== "err" && target !== VOID) {
      const restore = ctx.save();
      const pend = [...ctx.pending];
      const fin = [...ctx.fin];
      if (!this.compatRet(ret, target, ctx)) {
        why = this.badReturn(prep, ctx, target);
        restore();
        ctx.pending = pend;
        ctx.fin = fin;
      }
    }
    const ok = this.solve(ctx);
    const t = applyInst(ret);
    if (!ok && ctx.fail) {
      const p = new Printer();
      const d = this.boundsText(ctx.fail, e.pos, p);
      this.attr.err(env, e.pos, `incompatible types: ${d.en}${p.where()}`, d.pt);
      e.type = ERR;
      return ERR;
    }
    if (why && target && !isConvertible(t, target)) {
      this.attr.err(env, e.pos, `incompatible types: ${why.en}`, why.pt);
      e.type = ERR;
      return ERR;
    }
    e.type = t;
    return t;
  }
  /** O que a chamada genérica devolve não serve para o tipo esperado. */
  private badReturn(prep: Prep, ctx: Infer, target: Type): { en: string; pt: string } {
    const p = new Printer();
    let d: { en: string; pt: string };
    if (ctx.fail) {
      d = this.boundsText(ctx.fail, prep.e.pos, p);
    } else {
      const names = prep.tparams.map((t) => p.str(t)).join(",");
      const r = p.str(prep.ret);
      const t = p.str(target);
      d = {
        en: `no instance(s) of type variable(s) ${names} exist so that ${r} conforms to ${t}`,
        pt: `esta chamada devolve \`${r}\`, e aqui é preciso \`${t}\`.`,
      };
    }
    const e = prep.e;
    if (e.k === "New")
      d = {
        en: `cannot infer type arguments for ${prep.m.owner.name}<>\n    reason: ${d.en.replace(/\n/g, "\n  ")}`,
        pt: d.pt,
      };
    return { en: d.en + p.where(), pt: d.pt };
  }
  private compatRet(ret0: Type, target: Type, ctx: Infer): boolean {
    const ret = deref(ret0);
    if (target.tag === "prim" && ret.tag === "ivar") {
      if ([...ret.eq, ...ret.lo, ...ret.up].some((b) => unboxed(b) !== null)) {
        // Já há um wrapper entre os limites; a conversão é conferida depois.
        return true;
      }
      return isSubtype(ret, boxed(target));
    }
    return isConvertible(ret, target, ctx) && !ctx.fail;
  }
  solve(ctx: Infer): boolean {
    while (ctx.pending.length > 0) {
      let i = ctx.pending.findIndex((p) => this.ready(p, ctx));
      if (i < 0) i = 0;
      const [p] = ctx.pending.splice(i, 1) as [(typeof ctx.pending)[number]];
      const f = deref(p.formal);
      if (f.tag === "ivar") ctx.resolve(f);
      if (p.a.k === "lam") this.lambda(p.a.e, p.a.env, p.formal, ctx);
      else this.mref(p.a.e, p.a.env, p.formal, ctx);
    }
    let ok = !ctx.fail;
    for (const v of ctx.vars) ok = ctx.resolve(v) && ok;
    for (const f of ctx.fin) f();
    return ok && !ctx.fail;
  }
  private ready(p: Infer["pending"][number], ctx: Infer): boolean {
    const f = deref(p.formal);
    if (f.tag === "ivar") return ctx.hasProperBound(f);
    const d = descriptor(p.formal);
    if (!d) return true;
    if (p.a.k === "lam" && p.a.e.explicit) return true;
    if (p.a.k === "mref" && this.exactMethod(p.a.e, p.a.env)) return true;
    return d.params.every((t) => {
      let ok = true;
      mapType(t, (x) => {
        if (x.tag === "ivar" && !x.inst && !ctx.hasProperBound(x)) ok = false;
        return undefined;
      });
      return ok;
    });
  }

  // ---------- Lambda ----------
  /**
   * `(Object o) -> ...` para um `Consumer<? super String>`: os tipos escritos na lambda decidem o
   * argumento de cada curinga (JLS 18.5.3).
   */
  private explicitTarget(formal: Type, e: Lambda, env: Env): Type {
    const f = deref(formal);
    if (!e.explicit || e.params.length === 0 || f.tag !== "class") return formal;
    if (!f.args.some((a) => a.tag === "wild")) return formal;
    const self = descriptor(f.sym.type);
    if (!self || self.params.length !== e.params.length) return formal;
    const ctx = new Infer();
    const vars = ctx.fresh(f.sym.allT);
    const ptypes = this.attr.lambdaParamTypes(e, env);
    for (const [i, t] of ptypes.entries())
      if (!isSame(subst(self.params[i] as Type, f.sym.allT, vars), t)) return formal;
    return {
      tag: "class",
      sym: f.sym,
      args: f.args.map((a, i) => {
        const v = vars[i];
        const eq = v?.eq.find((x) => deref(x).tag !== "ivar");
        return a.tag === "wild" && eq ? deref(eq) : a;
      }),
    };
  }
  /** Verifica a lambda contra a interface esperada. Com `ctx`, o retorno gera restrições. */
  lambda(e: Lambda, env: Env, formal0: Type, ctx: Infer | null): Type {
    const formal = deref(formal0);
    const bad = (d: Detail): Type => {
      this.attr.err(env, d.pos, `incompatible types: ${d.en}`, d.pt);
      e.type = ERR;
      return ERR;
    };
    if (formal.tag === "err") {
      e.type = ERR;
      return ERR;
    }
    const chk =
      formal.tag === "ivar"
        ? this.notFunctional(core().Object.type, e.pos)
        : this.compat({ k: "lam", e, env }, formal, 2, ctx);
    if (chk) return bad(chk);
    const own = ctx ?? new Infer();
    const target = this.explicitTarget(formal, e, env);
    // `(String s) -> ...` para `Function<? super A, B>`: A precisa caber em String.
    if (target !== formal && !isSubtype(target, formal) && !ctx) {
      const m = this.mismatch(target, formal, e.pos);
      return bad({
        ...m,
        pt: "o tipo escrito no parâmetro da lambda não aceita os valores que ela vai receber.",
      });
    }
    const d = descriptor(target) as Descriptor;
    let ptypes: Type[];
    if (e.explicit) {
      ptypes = this.attr.lambdaParamTypes(e, env);
      for (const [i, t] of ptypes.entries())
        if (!isSame(d.params[i] as Type, t))
          return bad({
            en: "incompatible parameter types in lambda expression",
            pt: `os tipos dos parâmetros da lambda não são os que a interface \`${d.site.sym.name}\` espera.`,
            pos: e.pos,
          });
    } else {
      ptypes = d.params.map((t) => {
        own.resolveIn(t);
        return upwardParam(applyInst(t));
      });
    }
    e.desc = d.m;
    this.attr.lambdaBody(e, env, ptypes, d.ret, own);
    const done = () => {
      e.type = applyInst(formal);
      e.ret = applyInst(d.ret);
    };
    if (ctx) ctx.fin.push(done);
    else done();
    return formal;
  }

  // ---------- Referência a método ----------
  private qualifier(e: MRef, env: Env): { type: Type; isType: boolean; isSuper: boolean } {
    return this.attr.mrefQualifier(e, env);
  }
  /** O único método possível, quando não há sobrecarga (referência exata). */
  exactMethod(e: MRef, env: Env): Cand | null {
    const q = this.qualifier(e, env);
    if (q.type.tag === "err") return null;
    if (e.name === "new") {
      if (q.type.tag !== "class" || isRaw(q.type)) return null;
      const cs = this.attr.ctorsOf(q.type.sym, env);
      const c = cs[0];
      if (cs.length !== 1 || !c || c.varargs || c.tparams.length > 0) return null;
      return this.candidate(c, q.type, true);
    }
    if (q.isType && isRaw(q.type)) return null;
    const ms = this.methodsOf(q.type, e.name, env);
    const c = ms[0];
    if (ms.length !== 1 || !c || c.m.varargs || c.tparams.length > 0) return null;
    return c;
  }
  mref(e: MRef, env: Env, formal0: Type, ctx: Infer | null): Type {
    const formal = deref(formal0);
    const fail = (en: string, pt: string): Type => {
      this.attr.err(env, e.pos, en, pt);
      e.type = ERR;
      return ERR;
    };
    if (formal.tag === "err") {
      e.type = ERR;
      return ERR;
    }
    const d = formal.tag === "ivar" ? null : descriptor(formal);
    if (!d) {
      const n = this.notFunctional(formal.tag === "ivar" ? core().Object.type : formal, e.pos);
      return fail(`incompatible types: ${n.en}`, n.pt);
    }
    const own = ctx ?? new Infer();
    const q = this.qualifier(e, env);
    if (q.type.tag === "err") {
      e.type = ERR;
      return ERR;
    }
    e.desc = d.m;
    const exact = this.exactMethod(e, env);
    if (!exact) for (const t of d.params) own.resolveIn(t);
    const ps = d.params.map(applyInst);
    const nm = e.name === "new" ? "constructor" : "method";
    let ret: Type;
    if (e.name === "new" && q.type.tag === "array") {
      e.mode = "newarr";
      e.newType = q.type;
      if (ps.length !== 1 || !isConvertible(ps[0] as Type, INT))
        return fail(
          "incompatible types: invalid constructor reference",
          "`Tipo[]::new` recebe o tamanho do array, um `int`.",
        );
      ret = q.type;
    } else {
      let prep: Prep | null = null;
      const asArgs = (ts: Type[]): Arg[] => ts.map((t) => ({ k: "t", e, t }));
      const quiet = (cands: Cand[], ts: Type[]): Prep | null => {
        for (const phase of [1, 2, 3] as const) {
          const args = asArgs(ts);
          const ok = cands.filter(
            (c) => this.arityOk(c, ts.length, phase) && !this.inapplicable(c, args, phase),
          );
          if (ok.length === 0) continue;
          const best = this.mostSpecific(ok, args, phase);
          return { ...(best[0] as Cand), e, env, args, phase };
        }
        return null;
      };
      if (e.name === "new") {
        if (q.type.tag !== "class") return fail("incompatible types", "aqui só cabe uma classe.");
        const sym = q.type.sym;
        if (sym.isAbstract)
          return fail(
            `${sym.name} is abstract; cannot be instantiated`,
            `\`${sym.name}\` é abstrata: não dá para criar um objeto dela diretamente.`,
          );
        const cs = this.attr
          .ctorsOf(sym, env)
          .map((m) => (isRaw(q.type) ? this.diamond(m) : this.candidate(m, q.type, true)));
        prep = quiet(cs, ps);
        e.mode = "new";
        this.attr.usesLocal(sym, env.scope.fn);
        if (!prep) this.checkMissing(cs, "<init>", ps.length, q.type, env, e.pos);
      } else {
        const ms = this.methodsOf(q.type, e.name, env);
        if (ms.length === 0) {
          this.checkMissing([], e.name, ps.length, q.type, env, e.pos);
          this.checkMissing([], e.name, ps.length - 1, q.type, env, e.pos);
          const p = new Printer();
          const args = this.argTypes(asArgs(ps), p);
          return fail(
            `invalid method reference\n  cannot find symbol\n    symbol:   method ${e.name}(${ps.length === 0 || q.isType ? (ps.length > 1 || !q.isType ? args : "") : args})\n    location: ${this.attr.typeLoc(q.type)}`,
            `\`${show1(q.type)}\` não tem um método chamado \`${e.name}\`.${this.attr.suggestMethod(q.type, e.name, env)}`,
          );
        }
        if (q.isType) {
          const stat = quiet(ms, ps);
          if (stat?.m.isStatic) {
            prep = stat;
            e.mode = "static";
          } else if (ps.length > 0) {
            const p1 = ps[0] as Type;
            let site: Type = q.type;
            if (isRaw(q.type) && q.type.tag === "class") {
              const sup = asSuper(p1, q.type.sym);
              if (sup) site = capture(sup);
            }
            const okRecv = exact
              ? isSubtype(p1, q.type)
              : isConvertible(p1, erasure(site)) || isSubtype(p1, site);
            if (okRecv)
              prep = quiet(site === q.type ? ms : this.methodsOf(site, e.name, env), ps.slice(1));
            if (prep?.m.isStatic) prep = null;
            e.mode = "unbound";
          }
          if (!prep && stat && !stat.m.isStatic)
            return fail(
              `incompatible types: invalid method reference\n    unexpected instance method found in unbound lookup`,
              `\`${e.name}\` é método de objeto, então a referência precisa de um objeto antes do \`::\`.`,
            );
        } else {
          prep = quiet(ms, ps);
          e.mode = q.isSuper ? "super" : "bound";
        }
        if (!prep) {
          this.checkMissing(ms, e.name, ps.length, q.type, env, e.pos);
          this.checkMissing(ms, e.name, ps.length - 1, q.type, env, e.pos);
        }
      }
      if (!prep) {
        const p = new Printer();
        const c0 = this.methodsOf(q.type, e.name, env)[0];
        const got = this.argTypes(asArgs(ps), p);
        return fail(
          c0
            ? `incompatible types: invalid ${nm} reference\n    incompatible types: ${got} cannot be converted to ${p.str((c0.params[0] as Type) ?? q.type)}`
            : `incompatible types: invalid ${nm} reference`,
          `a referência \`${env.src.text.slice(e.start, e.end)}\` não serve aqui: a interface \`${d.site.sym.name}\` passa (${ps.map((t) => ptType(p, t)).join(", ")}), e o método espera outra coisa.`,
        );
      }
      e.sym = prep.m;
      e.va = prep.phase === 3;
      // Liga as variáveis de inferência aos parâmetros do método exato.
      const vars = own.fresh(prep.tparams, prep.m.throws);
      const off = e.mode === "unbound" ? 1 : 0;
      for (let i = off; i < ps.length; i++) {
        const f = subst(this.formalAt(prep.params, i - off, prep.phase), prep.tparams, vars);
        const s = deref(ps[i] as Type);
        if (isPrim(f) && s.tag === "ivar") isSame(s, boxed(f));
        else isConvertible(s, f, own);
      }
      ret = capture(subst(prep.ret, prep.tparams, vars));
      this.attr.checkAccessible(prep.m, env, e.pos);
      e.newType = e.mode === "new" ? ret : undefined;
    }
    if (d.ret !== VOID) {
      const want = d.ret;
      if (ret === VOID)
        return fail(
          `incompatible types: bad return type in method reference\n    void cannot be converted to ${show1(applyInst(want))}`,
          `\`${e.name}\` não devolve valor, e aqui a referência precisa devolver um.`,
        );
      if (!isConvertible(ret, want, own)) {
        if (own.fail && ctx) {
          e.type = ERR;
          return formal;
        }
        const m = this.mismatch(ret, want, e.pos);
        return fail(`incompatible types: bad return type in method reference\n    ${m.en}`, m.pt);
      }
    }
    const done = () => {
      e.type = applyInst(formal);
      e.ptypes = d.params.map(applyInst);
      e.ret = applyInst(d.ret);
      e.mret = applyInst(ret);
      if (e.newType) e.newType = applyInst(e.newType);
    };
    if (ctx) ctx.fin.push(done);
    else {
      this.solve(own);
      done();
    }
    return formal;
  }

  /** `new Caixa<>(...)`: o construtor vira um método genérico que devolve `Caixa<T>`. */
  diamond(m: MethodSym): Cand {
    const c = m.owner;
    return {
      m,
      site: c.type,
      tparams: [...c.allT, ...m.tparams],
      params: m.params,
      ret: classT(c, c.allT),
    };
  }
}

const upwardParam = (t: Type): Type =>
  t.tag === "wild" ? upward(t.bound ?? core().Object.type) : t;
const show1 = (t: Type): string => new Printer().str(t);
const innerType = (a: Arg): Type | undefined => (a.k === "t" ? a.t : a.e.type);
export const plural = (n: number, w: string): string =>
  `${n === 0 ? "nenhum" : n} ${w}${n > 1 ? "s" : ""}`;
const elide = (s: string): string => s.replace(/\s+/g, " ");

/** A lambda pode ser usada onde não se espera valor? E onde se espera? */
export function lambdaShape(e: Lambda): { voidOk: boolean; valueOk: boolean } {
  const b = e.body;
  if (b.k !== "Block") {
    let x: Expr = b;
    while (x.k === "Paren") x = x.e;
    return {
      voidOk: b.k === "Call" || b.k === "New" || b.k === "Assign" || b.k === "IncDec",
      valueOk: true,
    };
  }
  let withValue = false;
  let without = false;
  const visit = (n: unknown): void => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) {
      n.forEach(visit);
      return;
    }
    const k = (n as { k?: string }).k;
    if (k === "Lambda" || k === "ClassDecl" || k === "New" || k === "LocalClass") return;
    if (k === "Return") {
      if ((n as { e?: unknown }).e) withValue = true;
      else without = true;
      return;
    }
    if (k === "Block") visit((n as { body: unknown }).body);
    else if (k === "If") {
      visit((n as { a: unknown }).a);
      visit((n as { b: unknown }).b);
    } else if (k === "Try") {
      const t = n as { body: unknown; catches: { body: unknown }[]; fin: unknown };
      visit(t.body);
      for (const c of t.catches) visit(c.body);
      visit(t.fin);
    } else if (k === "Switch") {
      for (const c of (n as { cases: { body: unknown }[] }).cases) visit(c.body);
    } else if (
      k === "Labeled" ||
      k === "While" ||
      k === "DoWhile" ||
      k === "For" ||
      k === "ForEach" ||
      k === "Sync"
    )
      visit((n as { body: unknown }).body);
  };
  visit(b.body);
  const last = b.body[b.body.length - 1];
  const onlyThrows =
    !withValue &&
    !without &&
    last !== undefined &&
    (last.k === "Throw" || (last.k === "While" && last.c.k === "Lit"));
  return { voidOk: !withValue, valueOk: withValue ? !without : onlyThrows };
}

/** `a` (de uma subclasse) sobrescreve ou esconde `b`? */
export function overrides(a: MethodSym, b: MethodSym): boolean {
  if (a.name !== b.name || a.params.length !== b.params.length) return false;
  if (a.owner === b.owner || !a.owner.isSubclassOf(b.owner)) {
    // Interfaces sem parentesco com a mesma assinatura não se sobrescrevem.
    return false;
  }
  if (b.flags & F.PRIVATE) return false;
  const site = a.owner.type;
  return sameParams(a, b, site);
}
export function sameParams(a: MethodSym, b: MethodSym, site: Type): boolean {
  const bs = b.params.map((p) => {
    const t = memberType(site, b.owner, p);
    return b.tparams.length > 0 && b.tparams.length === a.tparams.length
      ? subst(t, b.tparams, a.tparams)
      : t;
  });
  const as = a.params.map((p) =>
    a.owner === (site as ClassT).sym ? p : memberType(site, a.owner, p),
  );
  return (
    as.every((p, i) => eqT(p, bs[i] as Type)) || as.every((p, i) => eqT(p, erasure(bs[i] as Type)))
  );
}
export { isObject, isProper };
