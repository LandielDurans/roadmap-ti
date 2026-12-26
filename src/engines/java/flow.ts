// Análise de fluxo (JLS 14.22, 16 e 11.2), na ordem do `javac`: alcançabilidade, atribuição
// definitiva, exceções verificadas e captura de variáveis.
import type { ClassDecl, Expr, Lambda, MethodDecl, Pattern, Stmt, SwitchE, Try } from "./ast";
import { F } from "./ast";
import type { Log, Source } from "./source";
import {
  asSuper,
  type ClassSym,
  classOf,
  core,
  descriptor,
  eqT,
  erasure,
  isPrim,
  isSubtype,
  type MethodSym,
  memberType,
  show,
  type Type,
  unboxed,
  type VarSym,
  VOID,
} from "./types";

export type Node = Expr | Stmt | ClassDecl;

/** Filhos executáveis, na ordem de avaliação. */
export function kids(n: Node): (Node | undefined)[] {
  switch (n.k) {
    case "Lit":
    case "Name":
    case "This":
    case "Super":
    case "ClassLit":
    case "Empty":
    case "Break":
    case "Continue":
      return [];
    case "Field":
      return n.cls || n.obj.k === "Super" ? [] : [n.obj];
    case "Index":
      return [n.arr, n.idx];
    case "Call":
      return n.obj && n.obj.k !== "Super" ? [n.obj, ...n.args] : n.args;
    case "New":
      return [n.outer, ...n.args, n.body];
    case "NewArr":
      return [...n.dims, n.init];
    case "ArrInit":
      return n.elems;
    case "Unary":
    case "IncDec":
    case "Paren":
    case "Cast":
    case "InstOf":
      return [n.e];
    case "Binary":
      return [n.l, n.r];
    case "Assign":
      return [n.l, n.r];
    case "Cond":
      return [n.c, n.a, n.b];
    case "MRef":
      return n.obj && n.obj.k !== "Super" && !(n.obj.k === "Name" && n.obj.cls) ? [n.obj] : [];
    case "Lambda":
      return [n.body];
    case "Switch":
      return [n.sel, ...n.cases.flatMap((c) => [c.guard, c.expr, ...c.body])];
    case "Block":
      return n.body;
    case "LocalVar":
      return [n.init];
    case "LocalClass":
      return [n.decl];
    case "ExprStmt":
    case "Throw":
    case "Yield":
      return [n.e];
    case "Return":
      return [n.e];
    case "If":
      return [n.c, n.a, n.b];
    case "While":
      return [n.c, n.body];
    case "DoWhile":
      return [n.body, n.c];
    case "For":
      return [...n.init, n.c, n.body, ...n.upd];
    case "ForEach":
      return [n.e, n.body];
    case "Try":
      return [...n.res, n.body, ...n.catches.map((c) => c.body), n.fin];
    case "Labeled":
      return [n.body];
    case "Assert":
      return [n.c, n.msg];
    case "Sync":
      return [n.e, n.body];
    case "ClassDecl":
      return [];
  }
}

const isTrue = (e: Expr | undefined): boolean => !e || e.cv === true;
const isFalse = (e: Expr | undefined): boolean => e?.cv === false;

// =====================================================================================
// Alcançabilidade
// =====================================================================================
interface Target {
  kind: "loop" | "switch" | "label" | "swexpr";
  label?: string;
  brk: boolean;
  cont: boolean;
}
class Alive {
  private readonly stack: Target[] = [];
  constructor(
    private readonly log?: Log,
    private src?: Source,
  ) {}
  private err(pos: number, original: string, pt: string): void {
    if (this.log && this.src) this.log.add(this.src, pos, original, pt);
  }
  private in(t: Target, f: () => void): void {
    this.stack.push(t);
    f();
    this.stack.pop();
  }
  private find(kinds: Target["kind"][], label?: string): Target | undefined {
    for (let i = this.stack.length - 1; i >= 0; i--) {
      const t = this.stack[i] as Target;
      if (label ? t.kind === "label" && t.label === label : kinds.includes(t.kind)) return t;
    }
    return undefined;
  }
  list(body: readonly Stmt[], alive: boolean): boolean {
    let a = alive;
    let told = false;
    for (const s of body) {
      if (!a && !told) {
        told = true;
        this.err(
          s.k === "ExprStmt" ? s.start : s.pos,
          "unreachable statement",
          "esta linha nunca é executada: o comando anterior já saiu (com `return`, `break`, `throw` ou um laço que não termina).",
        );
        a = true;
      }
      a = this.stat(s, a);
    }
    return a;
  }
  private body(s: Stmt, alive: boolean): boolean {
    if (!alive)
      this.err(
        s.pos,
        "unreachable statement",
        "este corpo nunca é executado, porque a condição é sempre falsa.",
      );
    return this.stat(s, true);
  }
  stat(s: Stmt, alive: boolean): boolean {
    switch (s.k) {
      case "Block":
        return this.list(s.body, alive);
      case "LocalVar":
        this.expr(s.init);
        return alive;
      case "LocalClass":
        this.cls(s.decl);
        return alive;
      case "ExprStmt":
        this.expr(s.e);
        return alive;
      case "Empty":
        return alive;
      case "Assert":
        this.expr(s.c);
        this.expr(s.msg);
        return alive;
      case "If": {
        this.expr(s.c);
        const a = this.stat(s.a, true);
        const b = s.b ? this.stat(s.b, true) : true;
        return a || b;
      }
      case "While": {
        const t: Target = { kind: "loop", brk: false, cont: false };
        this.expr(s.c);
        this.in(t, () => this.body(s.body, !isFalse(s.c)));
        return t.brk || !isTrue(s.c);
      }
      case "DoWhile": {
        const t: Target = { kind: "loop", brk: false, cont: false };
        let end = false;
        this.in(t, () => {
          end = this.stat(s.body, true);
        });
        this.expr(s.c);
        return ((end || t.cont) && !isTrue(s.c)) || t.brk;
      }
      case "For": {
        const t: Target = { kind: "loop", brk: false, cont: false };
        for (const i of s.init) this.stat(i, true);
        this.expr(s.c);
        this.in(t, () => this.body(s.body, !isFalse(s.c)));
        for (const u of s.upd) this.expr(u);
        return t.brk || !isTrue(s.c);
      }
      case "ForEach": {
        const t: Target = { kind: "loop", brk: false, cont: false };
        this.expr(s.e);
        this.in(t, () => this.stat(s.body, true));
        return true;
      }
      case "Labeled": {
        const t: Target = { kind: "label", label: s.label, brk: false, cont: false };
        let a = false;
        this.in(t, () => {
          a = this.stat(s.body, alive);
        });
        return a || t.brk;
      }
      case "Break": {
        const t = this.find(["loop", "switch"], s.label);
        if (t) t.brk = true;
        return false;
      }
      case "Continue": {
        const t = this.find(["loop"], s.label);
        if (t) t.cont = true;
        if (s.label) {
          const i = this.stack.findIndex((x) => x.label === s.label);
          const l = this.stack[i + 1];
          if (l) l.cont = true;
        }
        return false;
      }
      case "Return":
        this.expr(s.e);
        return false;
      case "Throw":
        this.expr(s.e);
        return false;
      case "Yield": {
        this.expr(s.e);
        const t = this.find(["swexpr"]);
        if (t) t.brk = true;
        return false;
      }
      case "Sync":
        this.expr(s.e);
        return this.stat(s.body, alive);
      case "Try": {
        for (const r of s.res) this.stat(r, true);
        let a = this.stat(s.body, true);
        for (const c of s.catches) a = this.stat(c.body, true) || a;
        if (s.fin && !this.stat(s.fin, true)) return false;
        return a;
      }
      case "Switch":
        return this.switchS(s);
    }
  }
  private switchS(s: SwitchE): boolean {
    this.expr(s.sel);
    const t: Target = { kind: "switch", brk: false, cont: false };
    let a = true;
    let anyArrow = false;
    let out = false;
    this.in(t, () => {
      for (const [i, c] of s.cases.entries()) {
        this.expr(c.guard);
        a = this.list(c.body, true);
        if (c.arrow) {
          anyArrow = true;
          if (a) out = true;
        }
        void i;
      }
    });
    const needs =
      s.mode === "pattern" ||
      s.cases.some((c) => c.labels.some((l) => l.k === "null" || l.k === "pat"));
    const total = s.exhaustive || covers(s);
    if (needs && !total)
      this.err(
        s.pos,
        "the switch statement does not cover all possible input values",
        missingCases(s, "este `switch`"),
      );
    const exh = s.exhaustive || (needs && total);
    if (s.cases.length === 0) return true;
    return t.brk || (anyArrow ? out : a) || !exh;
  }
  expr(e: Expr | undefined): void {
    if (!e) return;
    if (e.k === "Lambda") {
      this.lambda(e);
      return;
    }
    if (e.k === "Switch") {
      this.expr(e.sel);
      const t: Target = { kind: "swexpr", brk: false, cont: false };
      this.in(t, () => {
        let last = false;
        for (const c of e.cases) {
          this.expr(c.guard);
          if (c.expr) this.expr(c.expr);
          else {
            const a = this.list(c.body, true);
            if (c.arrow && a)
              this.err(
                c.body[0]?.k === "Block" ? c.body[0].end - 1 : c.pos,
                "switch rule completes without providing a value\n  (switch rules in switch expressions must either provide a value or throw)",
                "este caso termina sem devolver valor. Use `yield valor;` antes de fechar a chave.",
              );
            last = a && !c.arrow;
          }
        }
        if (last)
          this.err(
            e.bodyEnd,
            "switch expression completes without providing a value\n  (switch expressions must either provide a value or throw for all possible input values)",
            "o último caso termina sem devolver valor. Use `yield`.",
          );
      });
      if (!e.exhaustive && !covers(e))
        this.err(
          e.pos,
          "the switch expression does not cover all possible input values",
          missingCases(e, "este `switch` devolve valor, então"),
        );
      return;
    }
    if (e.k === "New" && e.body) {
      for (const a of e.args) this.expr(a);
      this.cls(e.body);
      return;
    }
    for (const c of kids(e)) if (c) this.expr(c as Expr);
  }
  private lambda(e: Lambda): void {
    const inner = new Alive(this.log, this.src);
    if (e.body.k === "Block") inner.stat(e.body, true);
    else inner.expr(e.body);
  }
  cls(d: ClassDecl): void {
    const c = d.sym;
    if (!c) return;
    const inner = new Alive(this.log, c.src);
    for (const k of d.consts) {
      for (const a of k.args) inner.expr(a);
      if (k.body) inner.cls(k.body);
    }
    for (const m of d.members) {
      if (m.k === "FieldDecl") inner.expr(m.init);
      else if (m.k === "ClassDecl") inner.cls(m);
      else if (m.k === "Init") {
        if (!inner.stat(m.body, true))
          inner.err(
            m.body.pos,
            "initializer must be able to complete normally",
            "o bloco de inicialização precisa chegar ao fim.",
          );
      } else inner.method(m);
    }
  }
  method(m: MethodDecl): void {
    if (!m.body || !m.sym) return;
    if (this.stat(m.body, true) && m.sym.ret !== VOID)
      this.err(
        m.body.end - 1,
        "missing return statement",
        `o método \`${m.name}\` promete devolver um \`${show(m.sym.ret)}\`, mas existe um caminho que chega ao fim sem \`return\`. Confira o que acontece quando nenhum \`if\` é verdadeiro.`,
      );
  }
}
export function canComplete(s: Stmt): boolean {
  return new Alive().stat(s, true);
}
/** O laço tem um `break` que sai dele? */
export function hasBreak(body: Stmt): boolean {
  let found = false;
  const visit = (n: Node | undefined, depth: number): void => {
    if (!n || found || n.k === "Lambda" || n.k === "ClassDecl") return;
    if (n.k === "Break" && (n.label || depth === 0)) {
      found = true;
      return;
    }
    const d =
      n.k === "While" || n.k === "DoWhile" || n.k === "For" || n.k === "ForEach" || n.k === "Switch"
        ? depth + 1
        : depth;
    for (const c of kids(n)) visit(c, d);
  };
  visit(body, 0);
  return found;
}

// ---------- Cobertura de switch ----------
type Row = Pattern[];
function patType(p: Pattern): Type {
  return erasure(p.tt as Type);
}
/** As linhas de padrões cobrem todos os valores dos tipos? */
function exhaustive(rows: Row[], types: readonly Type[], depth = 0): boolean {
  if (types.length === 0) return rows.length > 0;
  if (rows.length === 0) return false;
  if (depth > 40) return false;
  const [t0, ...rest] = types as [Type, ...Type[]];
  const t = erasure(t0);
  const total = rows.filter(
    (r) =>
      (r[0] as Pattern).k === "TypePat" && (isPrim(t) || isSubtype(t, patType(r[0] as Pattern))),
  );
  if (
    total.length > 0 &&
    exhaustive(
      total.map((r) => r.slice(1)),
      rest,
      depth + 1,
    )
  )
    return true;
  const c = classOf(t);
  if (!c || isPrim(t)) return false;
  // Record: abre os componentes.
  if (
    c.kind === "record" &&
    rows.some((r) => (r[0] as Pattern).k === "RecPat" && classOf(patType(r[0] as Pattern)) === c)
  ) {
    const model = rows.find(
      (r) => (r[0] as Pattern).k === "RecPat" && classOf(patType(r[0] as Pattern)) === c,
    ) as Row;
    const comps = (model[0] as Extract<Pattern, { k: "RecPat" }>).comps ?? [];
    const next: Row[] = [];
    for (const r of rows) {
      const p = r[0] as Pattern;
      if (p.k === "RecPat") {
        if (classOf(patType(p)) === c) next.push([...p.subs, ...r.slice(1)]);
      } else if (isSubtype(t, patType(p)))
        next.push([
          ...comps.map(
            (ct): Pattern => ({
              k: "TypePat",
              tn: { k: "TVar", pos: 0, start: 0, end: 0 },
              name: "_",
              tt: ct,
              pos: 0,
              start: 0,
              end: 0,
            }),
          ),
          ...r.slice(1),
        ]);
    }
    if (exhaustive(next, [...comps, ...rest], depth + 1)) return true;
  }
  if (c.flags & F.SEALED && c.isAbstract)
    return c.permits.every((p) => exhaustive(rows, [p.type, ...rest], depth + 1));
  return false;
}
function covers(s: SwitchE): boolean {
  const st = s.sel.type;
  if (!st || st.tag === "err") return true;
  const c = classOf(st);
  const names = new Set<string>();
  for (const k of s.cases)
    for (const l of k.labels)
      if (l.k === "expr" && l.sym) names.add(`${l.sym.owner?.id}.${l.sym.name}`);
  const allConsts = (e: ClassSym) =>
    e.kind === "enum" &&
    e.consts.length > 0 &&
    e.consts.every((k) => names.has(`${e.id}.${k.name}`));
  if (c?.kind === "enum" && allConsts(c)) return true;
  if (unboxed(st)?.name === "boolean") return false;
  const rows: Row[] = [];
  for (const k of s.cases) {
    if (k.guard && k.guard.cv !== true) continue;
    for (const l of k.labels) if (l.k === "pat") rows.push([l.p]);
  }
  // Enum dentro de hierarquia selada, coberto constante a constante.
  if (c?.flags && c.flags & F.SEALED)
    for (const p of c.permits)
      if (allConsts(p))
        rows.push([
          {
            k: "TypePat",
            tn: { k: "TVar", pos: 0, start: 0, end: 0 },
            name: "_",
            tt: p.type,
            pos: 0,
            start: 0,
            end: 0,
          },
        ]);
  return exhaustive(rows, [st]);
}
function missingCases(s: SwitchE, who: string): string {
  const c = s.sel.type ? classOf(s.sel.type) : null;
  let miss: string[] = [];
  if (c?.kind === "enum") {
    const got = new Set(
      s.cases.flatMap((k) =>
        k.labels.flatMap((l) => (l.k === "expr" && l.sym ? [l.sym.name] : [])),
      ),
    );
    miss = c.consts.map((k) => k.name).filter((n) => !got.has(n));
  } else if (c && c.flags & F.SEALED) {
    const pats = s.cases.flatMap((k) =>
      k.guard ? [] : k.labels.flatMap((l) => (l.k === "pat" && l.p.tt ? [erasure(l.p.tt)] : [])),
    );
    miss = c.permits
      .filter((p) => !pats.some((t) => isSubtype(erasure(p.type), t)))
      .map((p) => p.name);
  }
  const what =
    miss.length > 0
      ? ` Falta tratar: ${miss.map((m) => `\`${m}\``).join(", ")}.`
      : " Acrescente um `default`.";
  return `${who} precisa cobrir todos os valores possíveis.${what}`;
}

// =====================================================================================
// Atribuição definitiva
// =====================================================================================
interface St {
  i: bigint;
  u: bigint;
}
const DEAD: St = { i: -1n, u: -1n };
const meet = (a: St, b: St): St => ({ i: a.i & b.i, u: a.u & b.u });
interface Jump {
  kind: "loop" | "switch" | "label" | "swexpr";
  label?: string;
  brk: St;
  cont: St;
  /** switch de expressão boolean: estados quando verdadeiro e falso. */
}

class Assign {
  private bits = new Map<VarSym, bigint>();
  private n = 0;
  private st: St = { i: 0n, u: 0n };
  private jumps: Jump[] = [];
  private second = false;
  private retSt: St | null = null;
  /** Campos finais em branco da classe atual. */
  private blanks = new Set<VarSym>();
  private self: ClassSym | null = null;
  private lambdaDepth = 0;
  private lambdaVars: Set<VarSym> | null = null;
  constructor(
    private readonly log: Log,
    private src: Source,
  ) {}
  private err(pos: number, original: string, pt: string): void {
    this.log.add(this.src, pos, original, pt);
  }
  private track(v: VarSym): bigint {
    let b = this.bits.get(v);
    if (b === undefined) {
      b = 1n << BigInt(this.n++);
      this.bits.set(v, b);
    }
    return b;
  }
  private declare(v: VarSym, init: boolean): void {
    const b = this.track(v);
    this.lambdaVars?.add(v);
    if (init) this.st = { i: this.st.i | b, u: this.st.u & ~b };
    else this.st = { i: this.st.i & ~b, u: this.st.u | b };
  }
  private use(v: VarSym, pos: number): void {
    const b = this.bits.get(v);
    if (b === undefined || (this.st.i & b) !== 0n) return;
    this.err(
      pos,
      `variable ${v.name} might not have been initialized`,
      v.kind === "field"
        ? `\`${v.name}\` é \`final\` e pode ainda não ter recebido valor aqui.`
        : `\`${v.name}\` foi declarada, mas existe um caminho em que ela chega aqui sem valor. Dê um valor inicial, ou garanta que todos os \`if\` atribuem um.`,
    );
    this.st = { ...this.st, i: this.st.i | b };
  }
  private assign(v: VarSym, pos: number): void {
    const b = this.bits.get(v);
    if (this.lambdaVars && v.kind !== "field" && !this.lambdaVars.has(v)) v.mutated = true;
    if (v.kind === "param" && v.flags & F.FINAL) {
      this.err(
        pos,
        `final parameter ${v.name} may not be assigned`,
        `o parâmetro \`${v.name}\` é \`final\` e não pode mudar.`,
      );
      return;
    }
    if (b === undefined) return;
    if ((this.st.u & b) === 0n) {
      if (v.flags & F.FINAL && !v.resource) {
        this.err(
          pos,
          this.second
            ? `variable ${v.name} might be assigned in loop`
            : `variable ${v.name} might already have been assigned`,
          `\`${v.name}\` é \`final\` e pode estar recebendo valor pela segunda vez aqui.`,
        );
      } else v.mutated = true;
    }
    this.st = { i: this.st.i | b, u: this.st.u & ~b };
  }

  // ---------- Expressões ----------
  private cond(e: Expr): [St, St] {
    if (e.cv === true) {
      this.expr(e);
      return [this.st, { i: -1n, u: -1n }];
    }
    if (e.cv === false) {
      this.expr(e);
      return [{ i: -1n, u: -1n }, this.st];
    }
    switch (e.k) {
      case "Paren":
        return this.cond(e.e);
      case "Unary":
        if (e.op === "!") {
          const [t, f] = this.cond(e.e);
          return [f, t];
        }
        break;
      case "Binary":
        if (e.op === "&&") {
          const [t1, f1] = this.cond(e.l);
          this.st = t1;
          const [t2, f2] = this.cond(e.r);
          return [t2, meet(f1, f2)];
        }
        if (e.op === "||") {
          const [t1, f1] = this.cond(e.l);
          this.st = f1;
          const [t2, f2] = this.cond(e.r);
          return [meet(t1, t2), f2];
        }
        break;
      case "Cond": {
        const [t, f] = this.cond(e.c);
        this.st = t;
        const [at, af] = this.cond(e.a);
        this.st = f;
        const [bt, bf] = this.cond(e.b);
        return [meet(at, bt), meet(af, bf)];
      }
      default:
    }
    this.expr(e);
    return [this.st, this.st];
  }
  private target(e: Expr): VarSym | null {
    let x = e;
    while (x.k === "Paren") x = x.e;
    if (x.k === "Name") return x.sym ?? null;
    if (x.k === "Field" && x.obj.k === "This" && !x.obj.q) return x.sym ?? null;
    return null;
  }
  expr(e: Expr | undefined): void {
    if (!e) return;
    switch (e.k) {
      case "Name":
        if (e.sym && e.cv === undefined) this.use(e.sym, e.pos);
        return;
      case "Field":
        if (e.obj.k === "This" && e.sym && this.blanks.has(e.sym)) {
          this.use(e.sym, e.pos);
          return;
        }
        break;
      case "Paren":
        this.expr(e.e);
        return;
      case "Binary":
        if (e.op === "&&" || e.op === "||") {
          const [t, f] = this.cond2(e);
          this.st = meet(t, f);
          return;
        }
        break;
      case "Unary":
        if (e.op === "!") {
          const [t, f] = this.cond(e.e);
          this.st = meet(t, f);
          return;
        }
        break;
      case "Cond": {
        const [t, f] = this.cond(e.c);
        this.st = t;
        this.expr(e.a);
        const a = this.st;
        this.st = f;
        this.expr(e.b);
        this.st = meet(a, this.st);
        return;
      }
      case "Assign": {
        const v = this.target(e.l);
        if (!v) this.expr(e.l);
        else if (e.op !== "=") this.expr(e.l);
        this.expr(e.r);
        if (v) this.assign(v, this.lpos(e.l));
        return;
      }
      case "IncDec": {
        this.expr(e.e);
        const v = this.target(e.e);
        if (v) this.assign(v, this.lpos(e.e));
        return;
      }
      case "Lambda": {
        const save = this.st;
        const sj = this.jumps;
        const lv = this.lambdaVars;
        this.lambdaVars = new Set();
        this.jumps = [];
        this.lambdaDepth++;
        for (const s of e.syms ?? []) this.declare(s, true);
        if (e.body.k === "Block") this.stat(e.body);
        else this.expr(e.body);
        this.lambdaDepth--;
        this.lambdaVars = lv;
        this.jumps = sj;
        this.st = save;
        return;
      }
      case "Switch":
        this.switchAny(e);
        return;
      case "New":
        this.expr(e.outer);
        for (const a of e.args) this.expr(a);
        if (e.body) this.nested(e.body);
        return;
      case "InstOf":
        this.expr(e.e);
        if (e.pat) this.pat(e.pat);
        return;
      default:
    }
    for (const c of kids(e)) if (c) this.expr(c as Expr);
  }
  private lpos(e: Expr): number {
    let x = e;
    while (x.k === "Paren") x = x.e;
    return x.pos;
  }
  private cond2(e: Expr): [St, St] {
    if (e.k !== "Binary") return this.cond(e);
    const [t1, f1] = this.cond(e.l);
    this.st = e.op === "&&" ? t1 : f1;
    const [t2, f2] = this.cond(e.r);
    return e.op === "&&" ? [t2, meet(f1, f2)] : [meet(t1, t2), f2];
  }
  private pat(p: Pattern): void {
    if (p.k === "TypePat") {
      if (p.sym) this.declare(p.sym, true);
    } else for (const s of p.subs) this.pat(s);
  }

  // ---------- Comandos ----------
  private list(b: readonly Stmt[]): void {
    for (const s of b) this.stat(s);
  }
  private find(kinds: Jump["kind"][], label?: string): Jump | undefined {
    for (let i = this.jumps.length - 1; i >= 0; i--) {
      const j = this.jumps[i] as Jump;
      if (label ? j.kind === "label" && j.label === label : kinds.includes(j.kind)) return j;
    }
    return undefined;
  }
  private loop(run: (j: Jump) => { back: St; out: St }): void {
    const entry = this.st;
    const old = this.second;
    let j: Jump = { kind: "loop", brk: DEAD, cont: DEAD };
    this.jumps.push(j);
    let r = run(j);
    this.jumps.pop();
    // O que o laço atribui deixa de ser "certamente não atribuído" na volta seguinte.
    const u2 = entry.u & r.back.u;
    if (u2 !== entry.u) {
      this.second = true;
      this.st = { i: entry.i, u: u2 };
      j = { kind: "loop", brk: DEAD, cont: DEAD };
      this.jumps.push(j);
      r = run(j);
      this.jumps.pop();
      this.second = old;
    }
    this.st = meet(r.out, j.brk);
  }
  stat(s: Stmt): void {
    switch (s.k) {
      case "Block":
        this.list(s.body);
        return;
      case "LocalVar":
        if (s.sym) {
          this.declare(s.sym, false);
          if (s.init) {
            this.expr(s.init);
            this.declare(s.sym, true);
          }
        }
        return;
      case "LocalClass":
        this.nested(s.decl);
        return;
      case "ExprStmt":
        this.expr(s.e);
        return;
      case "Empty":
        return;
      case "If": {
        const [t, f] = this.cond(s.c);
        this.st = t;
        this.stat(s.a);
        const a = this.st;
        this.st = f;
        if (s.b) this.stat(s.b);
        this.st = meet(a, this.st);
        return;
      }
      case "While":
        this.loop((j) => {
          const [t, f] = this.cond(s.c);
          this.st = t;
          this.stat(s.body);
          return { back: meet(this.st, j.cont), out: f };
        });
        return;
      case "DoWhile":
        this.loop((j) => {
          this.stat(s.body);
          this.st = meet(this.st, j.cont);
          const [t, f] = this.cond(s.c);
          return { back: t, out: f };
        });
        return;
      case "For":
        this.list(s.init);
        this.loop((j) => {
          let f: St = DEAD;
          if (s.c) {
            const r = this.cond(s.c);
            this.st = r[0];
            f = r[1];
          }
          this.stat(s.body);
          this.st = meet(this.st, j.cont);
          for (const u of s.upd) this.expr(u);
          return { back: this.st, out: f };
        });
        return;
      case "ForEach":
        this.expr(s.e);
        this.loop((j) => {
          const out = this.st;
          if (s.v.sym) this.declare(s.v.sym, true);
          this.stat(s.body);
          return { back: meet(this.st, j.cont), out };
        });
        return;
      case "Labeled": {
        const j: Jump = { kind: "label", label: s.label, brk: DEAD, cont: DEAD };
        this.jumps.push(j);
        this.stat(s.body);
        this.jumps.pop();
        this.st = meet(this.st, j.brk);
        return;
      }
      case "Break": {
        const j = this.find(["loop", "switch"], s.label);
        if (j) j.brk = meet(j.brk, this.st);
        this.st = DEAD;
        return;
      }
      case "Continue": {
        let j = this.find(["loop"], s.label);
        if (s.label) {
          const i = this.jumps.findIndex((x) => x.label === s.label);
          j = this.jumps[i + 1] ?? j;
        }
        if (j) j.cont = meet(j.cont, this.st);
        this.st = DEAD;
        return;
      }
      case "Return":
        this.expr(s.e);
        if (this.retSt && this.lambdaDepth === 0) this.retSt = meet(this.retSt, this.st);
        this.st = DEAD;
        return;
      case "Throw":
        this.expr(s.e);
        this.st = DEAD;
        return;
      case "Yield": {
        this.expr(s.e);
        const j = this.find(["swexpr"]);
        if (j) j.brk = meet(j.brk, this.st);
        this.st = DEAD;
        return;
      }
      case "Assert": {
        const save = this.st;
        const [, f] = this.cond(s.c);
        this.st = f;
        this.expr(s.msg);
        this.st = save;
        return;
      }
      case "Sync":
        this.expr(s.e);
        this.stat(s.body);
        return;
      case "Try":
        this.tryS(s);
        return;
      case "Switch":
        this.switchAny(s);
        return;
    }
  }
  private tryS(s: Try): void {
    for (const r of s.res) {
      if (r.k === "LocalVar") {
        this.stat(r);
      } else this.expr(r.e);
    }
    const start = this.st;
    const uBefore = this.st.u;
    // Dentro do bloco, tudo o que ele atribui pode ter acontecido (ou não) quando o catch começa.
    const probe = new AssignedIn();
    probe.visit(s.body);
    let mask = 0n;
    for (const v of probe.out) {
      const b = this.bits.get(v);
      if (b !== undefined) mask |= b;
    }
    this.stat(s.body);
    let end = this.st;
    const entry: St = { i: start.i, u: uBefore & ~mask };
    for (const c of s.catches) {
      this.st = entry;
      if (c.v.sym) this.declare(c.v.sym, true);
      this.stat(c.body);
      const p2 = new AssignedIn();
      p2.visit(c.body);
      for (const v of p2.out) {
        const b = this.bits.get(v);
        if (b !== undefined) mask |= b;
      }
      end = meet(end, this.st);
    }
    if (s.fin) {
      this.st = { i: start.i, u: uBefore & ~mask };
      const before = this.st;
      this.stat(s.fin);
      if (this.st.i === -1n) return;
      const gained = this.st.i & ~before.i;
      const lost = before.u & ~this.st.u;
      this.st = { i: end.i | gained, u: end.u & ~lost };
      return;
    }
    this.st = end;
  }
  private switchAny(s: SwitchE): void {
    this.expr(s.sel);
    const start = this.st;
    const j: Jump = { kind: s.isExpr ? "swexpr" : "switch", brk: DEAD, cont: DEAD };
    this.jumps.push(j);
    this.st = DEAD;
    for (const c of s.cases) {
      this.st = c.arrow ? start : { i: start.i & this.st.i, u: start.u & this.st.u };
      for (const l of c.labels) if (l.k === "pat") this.pat(l.p);
      if (c.guard) {
        const [t] = this.cond(c.guard);
        this.st = t;
      }
      if (c.expr) {
        this.expr(c.expr);
        j.brk = meet(j.brk, this.st);
        this.st = DEAD;
      } else {
        this.list(c.body);
        if (c.arrow) {
          j.brk = meet(j.brk, this.st);
          this.st = DEAD;
        }
      }
    }
    this.jumps.pop();
    const needs =
      s.mode === "pattern" ||
      s.cases.some((c) => c.labels.some((l) => l.k === "null" || l.k === "pat"));
    let out = meet(this.st, j.brk);
    if (!s.isExpr && !s.exhaustive && !(needs && covers(s))) out = meet(out, start);
    this.st = out;
  }

  // ---------- Classes ----------
  private nested(d: ClassDecl): void {
    const save = {
      st: this.st,
      jumps: this.jumps,
      blanks: this.blanks,
      self: this.self,
      ret: this.retSt,
      ld: this.lambdaDepth,
      lv: this.lambdaVars,
    };
    this.jumps = [];
    this.lambdaDepth = 0;
    this.lambdaVars = new Set();
    this.cls(d);
    this.st = save.st;
    this.jumps = save.jumps;
    this.blanks = save.blanks;
    this.self = save.self;
    this.retSt = save.ret;
    this.lambdaDepth = save.ld;
    this.lambdaVars = save.lv;
  }
  cls(d: ClassDecl): void {
    const c = d.sym;
    if (!c) return;
    const srcSave = this.src;
    this.src = c.src;
    this.self = c;
    const outer = this.st;
    this.blanks = new Set();
    const isBlank = (f: VarSym, st: boolean): boolean =>
      (f.flags & F.FINAL) !== 0 && !f.init && ((f.flags & F.STATIC) !== 0) === st;
    const all = [...c.fields.values()];
    for (const k of d.consts) {
      for (const a of k.args) this.expr(a);
      if (k.body) this.nested(k.body);
    }
    // Estáticos.
    const stat = all.filter((f) => isBlank(f, true));
    for (const f of stat) {
      this.blanks.add(f);
      this.declare(f, false);
    }
    for (const m of d.members) {
      if (m.k === "FieldDecl" && m.sym && m.sym.flags & F.STATIC) this.expr(m.init);
      else if (m.k === "Init" && m.isStatic) this.stat(m.body);
    }
    for (const f of stat) this.end(f, f.pos);
    // De objeto.
    const inst = all.filter((f) => isBlank(f, false));
    if (d.kind !== "record")
      for (const f of inst) {
        this.blanks.add(f);
        this.declare(f, false);
      }
    for (const m of d.members) {
      if (m.k === "FieldDecl" && m.sym && !(m.sym.flags & F.STATIC)) this.expr(m.init);
      else if (m.k === "Init" && !m.isStatic) this.stat(m.body);
    }
    const afterInit = this.st;
    if (c.ctors[0]?.auto === "ctor" && d.kind !== "record")
      for (const f of inst) {
        const b = this.bits.get(f) as bigint;
        if ((this.st.i & b) === 0n)
          this.err(
            c.anon ? f.pos : f.pos,
            c.anon
              ? `variable ${f.name} might not have been initialized`
              : `variable ${f.name} not initialized in the default constructor`,
            `\`${f.name}\` é \`final\` e nunca recebe valor. Atribua na declaração ou num construtor.`,
          );
      }
    for (const m of d.members) {
      if (m.k === "MethodDecl") this.method(m, inst, afterInit, d.kind === "record");
    }
    for (const m of d.members)
      if (m.k === "ClassDecl") {
        this.st = { i: outer.i | this.allBits(inst), u: outer.u };
        this.nested(m);
      }
    this.src = srcSave;
  }
  private allBits(fs: readonly VarSym[]): bigint {
    let r = 0n;
    for (const f of fs) r |= this.bits.get(f) ?? 0n;
    return r;
  }
  private end(f: VarSym, pos: number): void {
    const b = this.bits.get(f) as bigint;
    if ((this.st.i & b) !== 0n) return;
    this.err(
      pos,
      `variable ${f.name} ${f.flags & F.STATIC ? "not initialized in the default constructor" : "might not have been initialized"}`.replace(
        "not initialized in the default constructor",
        "might not have been initialized",
      ),
      `\`${f.name}\` é \`final\`, então precisa receber valor ${f.flags & F.STATIC ? "na declaração ou num bloco `static`" : "em todos os caminhos do construtor"}.`,
    );
    this.st = { ...this.st, i: this.st.i | b };
  }
  method(
    m: MethodDecl,
    inst: readonly VarSym[] = [],
    afterInit: St = { i: 0n, u: 0n },
    inRecord = false,
  ): void {
    const { sym, body } = m;
    if (!sym || !body) return;
    const first = body.body[0];
    const chained =
      first?.k === "ExprStmt" && first.e.k === "Call" && !first.e.obj && first.e.name === "this";
    const asCtor = sym.isCtor && !chained;
    const bits = this.allBits(inst);
    this.st = asCtor ? afterInit : { i: afterInit.i | bits, u: afterInit.u & ~bits };
    if (inRecord && sym.isCtor && !m.compact && !chained)
      for (const f of inst) {
        this.blanks.add(f);
        this.declare(f, false);
      }
    this.retSt = DEAD;
    for (const p of m.params) if (p.sym) this.declare(p.sym, true);
    this.stat(body);
    if (asCtor && !m.compact) {
      this.st = meet(this.st, this.retSt);
      for (const f of inst) this.end(f, body.end - 1);
    }
    this.retSt = null;
  }
}
/** Variáveis atribuídas num trecho. */
class AssignedIn {
  readonly out = new Set<VarSym>();
  visit(n: Node | undefined): void {
    if (!n) return;
    if (n.k === "Assign" || n.k === "IncDec") {
      let x: Expr = n.k === "Assign" ? n.l : n.e;
      while (x.k === "Paren") x = x.e;
      if ((x.k === "Name" || x.k === "Field") && x.sym) this.out.add(x.sym);
    }
    if (n.k === "Lambda" || n.k === "ClassDecl") return;
    for (const c of kids(n)) this.visit(c);
  }
}

// =====================================================================================
// Exceções verificadas
// =====================================================================================
const unchecked = (t: Type): boolean => {
  const c = core();
  return (
    t.tag === "err" ||
    t.tag === "null" ||
    asSuper(t, c.RuntimeException) !== null ||
    asSuper(t, c.Error) !== null
  );
};
interface Thrown {
  t: Type;
  pos: number;
  close?: string;
}
class Exceptions {
  private thrown: Thrown[] = [];
  /** Tipos exatos que chegam a um `catch` cuja variável não muda (relançar é preciso). */
  private readonly precise = new Map<VarSym, Type[]>();
  constructor(
    private readonly log: Log,
    private src: Source,
  ) {}
  private mark(t: Type, pos: number, close?: string): void {
    if (t.tag === "inter") {
      this.mark(erasure(t), pos, close);
      return;
    }
    this.thrown.push({ t, pos, close });
  }
  private collect(f: () => void): Thrown[] {
    const save = this.thrown;
    this.thrown = [];
    f();
    const r = this.thrown;
    this.thrown = save;
    return r;
  }
  private report(
    list: readonly Thrown[],
    allowed: readonly Type[],
    where: "metodo" | "lambda" | "campo",
  ): void {
    for (const x of list) {
      if (unchecked(x.t) || allowed.some((a) => isSubtype(x.t, a))) continue;
      const n = show(x.t);
      const extra = x.close
        ? `\n  exception thrown from implicit call to close() on resource variable '${x.close}'`
        : "";
      this.log.add(
        this.src,
        x.pos,
        `unreported exception ${n}; must be caught or declared to be thrown${extra}`,
        where === "lambda"
          ? `esta chamada pode lançar \`${n}\`, e a interface da lambda não permite exceção verificada. Trate com \`try\`/\`catch\` dentro da lambda.`
          : `${x.close ? "fechar o recurso" : "esta linha"} pode lançar \`${n}\`, uma exceção verificada. Trate com \`try\`/\`catch\`, ou avise quem chama com \`throws ${n}\` na assinatura.`,
      );
    }
  }
  visit(n: Node | undefined): void {
    if (!n) return;
    switch (n.k) {
      case "Call":
        for (const c of kids(n)) this.visit(c);
        for (const t of n.thr ?? []) this.mark(t, n.pos);
        return;
      case "New":
        for (const c of [n.outer, ...n.args]) this.visit(c);
        for (const t of n.thr ?? []) this.mark(t, n.pos);
        if (n.body) this.cls(n.body);
        return;
      case "Throw": {
        this.visit(n.e);
        let e: Expr = n.e;
        while (e.k === "Paren") e = e.e;
        const p = e.k === "Name" && e.sym && !e.sym.mutated ? this.precise.get(e.sym) : undefined;
        if (p) for (const t of p) this.mark(t, n.pos);
        else if (n.e.type) this.mark(n.e.type, n.pos);
        return;
      }
      case "Lambda": {
        const list = this.collect(() => this.visit(n.body));
        const d = n.type ? descriptor(n.type) : null;
        this.report(list, d?.throws ?? [], "lambda");
        return;
      }
      case "MRef": {
        for (const c of kids(n)) this.visit(c);
        const d = n.type ? descriptor(n.type) : null;
        const bad = (n.sym?.throws ?? []).filter(
          (t) => !unchecked(t) && !(d?.throws ?? []).some((a) => isSubtype(t, a)),
        );
        const b0 = bad[0];
        if (b0 && n.type?.tag !== "err")
          this.log.add(
            this.src,
            n.pos,
            `incompatible thrown types ${bad.map(show).join(",")} in functional expression`,
            `o método pode lançar \`${show(b0)}\`, e a interface esperada aqui não permite. Troque por uma lambda com \`try\`/\`catch\`.`,
          );
        return;
      }
      case "Try":
        this.tryS(n);
        return;
      case "ClassDecl":
        this.cls(n);
        return;
      case "LocalClass":
        this.cls(n.decl);
        return;
      default:
        for (const c of kids(n)) this.visit(c);
    }
  }
  private tryS(s: Try): void {
    const body = this.collect(() => {
      for (const r of s.res) {
        this.visit(r);
        const t = r.k === "LocalVar" ? r.sym?.type : r.e.type;
        const c = t ? classOf(t) : null;
        if (!t || !c) continue;
        const close = findClose(c);
        for (const x of close?.throws ?? [])
          this.mark(
            memberType(t, (close as MethodSym).owner, x),
            r.k === "LocalVar" ? r.pos : r.e.pos,
            r.k === "LocalVar" ? r.name : "",
          );
      }
      this.visit(s.body);
    });
    const caught: Type[] = [];
    let left = body;
    const after: Thrown[] = [];
    for (const c of s.catches) {
      const types = c.types ?? [];
      const precise: Type[] = [];
      for (const t of types) {
        if (t.tag === "err") continue;
        const isTop = eqT(t, core().Exception.type) || eqT(t, core().Throwable.type);
        if (caught.some((k) => isSubtype(t, k)))
          this.log.add(
            this.src,
            c.pos,
            `exception ${show(t)} has already been caught`,
            `um \`catch\` acima já captura \`${show(t)}\`. Coloque o tipo mais específico primeiro.`,
          );
        else if (
          !unchecked(t) &&
          !isTop &&
          !body.some((x) => isSubtype(x.t, t) || isSubtype(t, x.t))
        )
          this.log.add(
            this.src,
            c.pos,
            `exception ${show(t)} is never thrown in body of corresponding try statement`,
            `nada dentro do \`try\` lança \`${show(t)}\`, então este \`catch\` nunca seria usado.`,
          );
        for (const x of left) if (isSubtype(x.t, t)) precise.push(x.t);
        for (const x of left) if (!isSubtype(x.t, t) && isSubtype(t, x.t)) precise.push(t);
        left = left.filter((x) => !isSubtype(x.t, t));
        caught.push(t);
      }
      if (c.v.sym)
        this.precise.set(
          c.v.sym,
          precise.filter((t) => !unchecked(t)),
        );
      after.push(...this.collect(() => this.visit(c.body)));
    }
    if (s.fin) {
      const fin = s.fin;
      const f = this.collect(() => this.visit(fin));
      this.thrown.push(...f);
      if (!canComplete(fin)) return;
    }
    this.thrown.push(...left, ...after);
  }
  cls(d: ClassDecl): void {
    const c = d.sym;
    if (!c) return;
    const save = this.src;
    this.src = c.src;
    const statics = this.collect(() => {
      for (const k of d.consts) if (k.init) this.visit(k.init);
      for (const m of d.members) {
        if (m.k === "FieldDecl" && m.sym && m.sym.flags & F.STATIC) this.visit(m.init);
        if (m.k === "Init" && m.isStatic) this.visit(m.body);
      }
    });
    this.report(statics, [], "campo");
    const inits = this.collect(() => {
      for (const m of d.members) {
        if (m.k === "FieldDecl" && m.sym && !(m.sym.flags & F.STATIC)) this.visit(m.init);
        if (m.k === "Init" && !m.isStatic) this.visit(m.body);
      }
    });
    const ctors = c.ctors.filter((k) => !k.auto);
    if (!c.anon)
      this.report(
        inits,
        ctors.length > 0
          ? (ctors[0] as MethodSym).throws.filter((t) =>
              ctors.every((k) => k.throws.some((x) => isSubtype(t, x))),
            )
          : [],
        "campo",
      );
    for (const m of d.members) {
      if (m.k === "MethodDecl") this.method(m);
      else if (m.k === "ClassDecl") this.cls(m);
    }
    this.src = save;
  }
  method(m: MethodDecl): void {
    const { body, sym } = m;
    if (!body || !sym) return;
    this.report(
      this.collect(() => this.visit(body)),
      sym.throws,
      "metodo",
    );
  }
}
function findClose(c: ClassSym): MethodSym | null {
  for (let k: ClassSym | null = c; k; k = k.sup?.sym ?? null) {
    const m = k
      .members()
      .methods.get("close")
      ?.find((x) => x.params.length === 0);
    if (m) return m;
  }
  for (const s of c.allSupers()) {
    const m = s
      .members()
      .methods.get("close")
      ?.find((x) => x.params.length === 0);
    if (m) return m;
  }
  return null;
}

type Captures = readonly { sym: VarSym; pos: number; inner: boolean }[];
/** Roda as quatro análises numa classe de topo. */
export function flowClass(d: ClassDecl, log: Log, src: Source, captures: Captures): void {
  flow(log, src, captures, (x) => x.cls(d));
}
/** As mesmas análises num método avulso, como o que guarda a expressão de um teste. */
export function flowMethod(m: MethodDecl, log: Log, src: Source, captures: Captures): void {
  flow(log, src, captures, (x) => x.method(m));
}
function flow(
  log: Log,
  src: Source,
  captures: Captures,
  visit: (x: Alive | Assign | Exceptions) => void,
): void {
  visit(new Alive(log, src));
  visit(new Assign(log, src));
  const n = log.diags.length;
  visit(new Exceptions(log, src));
  // O `javac` confere as referências a método antes das outras exceções.
  const refs = log.diags.slice(n).filter((x) => x.original.startsWith("incompatible thrown"));
  if (refs.length > 0) log.diags.splice(n, log.diags.length, ...refs);
  for (const c of captures) {
    if (!c.sym.mutated || c.sym.flags & F.FINAL) continue;
    log.add(
      src,
      c.pos,
      `local variables referenced from ${c.inner ? "an inner class" : "a lambda expression"} must be final or effectively final`,
      `\`${c.sym.name}\` muda de valor em algum ponto, e ${c.inner ? "uma classe interna" : "uma lambda"} só pode usar variável local que nunca muda depois de receber valor. Guarde o valor numa variável nova antes, ou transforme a conta num \`reduce\`/\`sum\`.`,
    );
  }
}
