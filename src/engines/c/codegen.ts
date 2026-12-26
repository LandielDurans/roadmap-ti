// Árvore → instruções da máquina. Cada expressão vira um closure; só as chamadas de função do
// programa viram instruções separadas, para que a recursão use a pilha da máquina e não a do
// JavaScript. A ordem de avaliação é a do gcc: argumentos da direita para a esquerda; na
// atribuição, o valor antes do destino, menos quando o valor é uma chamada direta de função.
import { binary, bitNot, compare, convert, negate, overflow, promoted, shift } from "./arith";
import type { CallSite, Expr, ExprOf, FnDef, FnSym, Init, Label, Stmt, VarSym } from "./ast";
import { show } from "./ast";
import { Fault, type Loc, Unsupported } from "./diagnostics";
import {
  CALL,
  type Code,
  FLASH,
  type Frame,
  type Ins,
  type Machine,
  type Obj,
  RAM,
  RET,
  S,
} from "./machine";
import type { Parser } from "./parser";
import {
  type CType,
  compatible,
  INT,
  type IntT,
  sizeOf,
  type Target,
  typeName,
  unqual,
} from "./types";

type Ev = (f: Frame) => number;
interface Place {
  slot?: number;
  addr: Ev;
  /** Endereço fixo, quando conhecido. */
  at?: number;
  loose?: boolean;
  bit?: { pos: number; width: number };
  name: string;
}
/** Ciclos por nó da árvore: perto do que um Cortex-M gasta sem otimização. */
const NODE = 2;
const KIDS = ["a", "b", "c", "f", "e", "post"] as const;
type Any = { k: string } & Partial<Record<string, unknown>>;

/** Percorre a árvore; `visit` devolve `false` para não descer. */
function walk(n: unknown, visit: (x: Any) => boolean | undefined) {
  if (!n || typeof n !== "object") return;
  const x = n as Any;
  if (typeof x.k !== "string" || visit(x) === false) return;
  for (const k of KIDS) if (!(k === "f" && x.k === "member")) walk(x[k], visit);
  if (Array.isArray(x.args)) for (const a of x.args) walk(a, visit);
  if (Array.isArray(x.body)) for (const s of x.body) walk(s, visit);
  else walk(x.body, visit);
  const init = (x.k === "decl" ? (x.sym as VarSym).init : x.init) as Init | undefined;
  for (const i of init?.items ?? []) walk(i.e, visit);
}
function hasCall(e: Expr): boolean {
  if (e.hc === undefined) {
    let found = false;
    walk(e, (x) => {
      if (x.k === "call" || x.k === "stmts") found = true;
      return found ? false : undefined;
    });
    e.hc = found;
  }
  return e.hc;
}
function weight(e: Expr | null): number {
  let n = 0;
  walk(e, () => {
    n++;
    return undefined;
  });
  return n;
}

/** Código pronto para rodar: as funções e o que preenche as variáveis estáticas. */
export class Program {
  readonly codes = new Map<FnSym, Code>();
  private inits: ((f: Frame) => void)[] = [];
  private ramSize = 0;
  private roSize = 0;
  private objs: Obj[] = [];

  constructor(
    readonly m: Machine,
    readonly p: Parser,
    readonly tg: Target,
  ) {
    this.layout();
    m.setup(this.roSize, this.ramSize);
    for (const d of p.fns) this.codes.set(d.sym, this.shell(d));
    m.codes = [...this.codes.values()];
    this.bindFunctions();
    for (const d of p.fns) new FnGen(this, d, this.codes.get(d.sym) as Code).compile();
    const g = new FnGen(this, null, null);
    for (const v of p.statics) {
      const init = v.init;
      if (!init) continue;
      const run = g.initCode(() => v.addr, init);
      this.inits.push(run);
    }
    this.reset();
  }

  private shell(def: FnDef): Code {
    return {
      def,
      name: def.sym.name,
      ins: [],
      cost: [],
      locs: [],
      slots: 1,
      memSize: 0,
      vars: [],
      pool: [],
      memPool: [],
      enter: () => {},
    };
  }

  private fnSyms(): FnSym[] {
    const out = new Set<FnSym>();
    for (const d of this.p.fns) out.add(d.sym);
    for (const d of this.p.fns)
      walk(d.body, (x) => {
        if (x.k === "fn") out.add(x.sym as FnSym);
        return undefined;
      });
    for (const v of this.p.statics)
      for (const i of v.init?.items ?? [])
        walk(i.e, (x) => {
          if (x.k === "fn") out.add(x.sym as FnSym);
          return undefined;
        });
    return [...out];
  }

  private layout() {
    // Funções ocupam o começo da flash; o endereço só identifica cada uma.
    let ro = 0x100;
    for (const s of this.fnSyms()) {
      s.addr = FLASH + ro;
      ro += 16;
    }
    let ram = 64;
    for (const v of this.p.statics) {
      const size = Math.max(sizeOf(v.t, this.tg), 1);
      const al = Math.max(8, (v as VarSym & { align?: number }).align ?? 0);
      const gap = Math.min(Math.max(32, size >> 2), 1024);
      if (v.ro) {
        ro = Math.ceil(ro / al) * al;
        v.addr = FLASH + ro;
        ro += size + gap;
      } else {
        ram = Math.ceil(ram / al) * al;
        v.addr = RAM + ram;
        ram += size + gap;
      }
      const name = v.text
        ? `"${String.fromCharCode(...v.text.slice(0, Math.min(v.text.length - 1, 24)))}"`
        : v.name;
      this.objs.push({ addr: v.addr, size, name });
    }
    this.roSize = ro + 1024;
    this.ramSize = ram + 1024;
  }

  private bindFunctions() {
    this.m.byAddr.clear();
    for (const s of this.fnSyms()) {
      const code = this.codes.get(s);
      if (code) this.m.byAddr.set(s.addr, code);
      else if (s.bi) {
        const { bi } = s;
        const types = s.t.params.map((p) => p.t);
        this.m.byAddr.set(s.addr, {
          name: s.name,
          bi: (args, loc, m) => (bi.f(m, args, { loc, types }) ?? 0) as number,
        });
      }
    }
  }

  /** Volta ao estado inicial: memória limpa e variáveis estáticas com o valor de partida. */
  reset() {
    const m = this.m;
    m.setup(this.roSize, this.ramSize);
    m.objs = this.objs;
    const f: Frame = [0];
    for (const v of this.p.statics) {
      const i = m.at(v.addr);
      const n = Math.max(sizeOf(v.t, this.tg), 1);
      m.sh.fill(S.ok, i, i + n);
      if (v.text) m.u8.set(v.text, i);
    }
    for (const run of this.inits) run(f);
    for (const v of this.p.statics)
      if (v.ro) {
        const i = m.at(v.addr);
        m.sh.fill(S.ro, i, i + Math.max(sizeOf(v.t, this.tg), 1));
      }
  }
}

class FnGen {
  private readonly m: Machine;
  private readonly tg: Target;
  private slots = 1;
  private mem = 0;
  private brk: Label[] = [];
  private cont: Label[] = [];
  private vaSlot = 0;
  private vlas: number[] = [];

  constructor(
    private readonly prog: Program,
    private readonly def: FnDef | null,
    private readonly code: Code | null,
  ) {
    this.m = prog.m;
    this.tg = prog.tg;
  }

  private size(t: CType) {
    return sizeOf(t, this.tg);
  }

  // ---------- função ----------

  compile() {
    const { m, def, code } = this;
    if (!def || !code) return;
    for (const v of [...def.params, ...def.locals]) this.alloc(v);
    const ps = def.params.map((v) => {
      if (!v.mem) return { slot: v.slot, set: null, struct: false, v };
      const struct = v.t.k === "struct";
      return { slot: 0, set: struct ? null : m.writer(v.t, v.tok), struct, v };
    });
    if (def.sym.t.variadic) this.vaSlot = this.tmp();
    const { vaSlot } = this;
    const np = ps.length;
    code.enter = (f, args) => {
      for (let i = 0; i < np; i++) {
        const p = ps[i] as (typeof ps)[number];
        const a = args[i];
        if (p.slot) {
          if (f[p.slot] !== a) m.mut++;
          // Grava mesmo quando "igual": para o JavaScript, 0 e -0 são iguais.
          f[p.slot] = a;
        } else {
          const at = (f[0] as number) + p.v.addr;
          m.born(at, this.size(p.v.t), false);
          if (p.struct) m.restore(a as number, at);
          else if (p.set && a !== undefined) p.set(at, a);
        }
      }
      if (vaSlot) {
        m.va.push({ args: args.slice(np), types: this.m.vaTypes });
        f[vaSlot] = m.va.length;
      }
    };
    this.stmt(def.body);
    const main = def.sym.name === "main";
    const back = main ? 0 : undefined;
    this.emit(
      () => () => {
        m.ret = back;
        return RET;
      },
      1,
      def.end,
    );
    code.slots = this.slots;
    code.memSize = (this.mem + 15) & ~15;
    if (this.vlas.length) {
      const { vlas, ins } = { vlas: this.vlas, ins: code.ins };
      code.ins = ins.map((run) => (f) => {
        const n = run(f);
        if (n === RET)
          for (const s of vlas) {
            if (f[s]) m.free(f[s] as number, def.end);
            f[s] = undefined;
          }
        return n;
      });
    }
  }

  private alloc(v: VarSym) {
    if (v.vla) {
      v.mem = true;
      v.slot = this.tmp();
      this.vlas.push(v.slot);
      return;
    }
    if (!v.mem) {
      v.slot = this.tmp();
      return;
    }
    const size = this.size(v.t);
    const al = Math.max(8, (v as VarSym & { align?: number }).align ?? 0);
    const off = Math.ceil((this.mem + 16) / al) * al;
    v.addr = off;
    this.code?.vars.push({ name: v.name || "valor temporário", off, size });
    this.mem = off + size + Math.min(Math.max(16, size >> 2), 512);
  }
  private tmp(): number {
    return this.slots++;
  }

  private emit(make: (next: number) => Ins, cost: number, loc: Loc) {
    const c = this.code;
    if (!c) throw new Error("valor estático com chamada");
    c.ins.push(make(c.ins.length + 1));
    c.cost.push(cost * NODE);
    c.locs.push(loc);
  }
  private get pc() {
    return this.code?.ins.length ?? 0;
  }
  private jump(l: { pc: number }, loc: Loc) {
    this.emit(() => () => l.pc, 1, loc);
  }
  private newLabel(): Label {
    return { name: "", defined: true, tok: null as never, pc: 0 };
  }

  // ---------- comandos ----------

  private stmt(s: Stmt): void {
    switch (s.k) {
      case "empty":
        return;
      case "expr":
        this.effect(s.e, s.tok);
        return;
      case "decl":
        this.decl(s.sym, s.tok);
        return;
      case "block": {
        for (const x of s.body) this.stmt(x);
        const mem = s.syms.filter((v) => v.mem && !v.vla && v.addr);
        const { m } = this;
        if (mem.length && s !== this.def?.body) {
          const list = mem.map((v) => [v.addr, this.size(v.t)] as const);
          this.emit(
            (n) => (f) => {
              for (const [a, z] of list) m.dies((f[0] as number) + a, z);
              return n;
            },
            0,
            s.tok,
          );
        }
        return;
      }
      case "if": {
        const l = this.newLabel();
        this.branch(s.c, l, false);
        this.stmt(s.a);
        if (s.b) {
          const end = this.newLabel();
          this.jump(end, s.tok);
          l.pc = this.pc;
          this.stmt(s.b);
          end.pc = this.pc;
        } else l.pc = this.pc;
        return;
      }
      case "loop":
        this.loop(s);
        return;
      case "switch": {
        const v = this.ev(s.e);
        const end = this.newLabel();
        const map = new Map(
          s.cases.filter((c) => c.v !== null && c.hi === undefined).map((c) => [c.v, c]),
        );
        const ranges = s.cases.filter((c) => c.hi !== undefined);
        const def = s.cases.find((c) => c.v === null) ?? end;
        this.emit(
          () => (f) => {
            const x = v(f);
            const hit = map.get(x);
            if (hit) return hit.pc;
            for (const r of ranges) if (x >= (r.v as number) && x <= (r.hi as number)) return r.pc;
            return def.pc;
          },
          2 + weight(s.e),
          s.tok,
        );
        this.brk.push(end);
        this.stmt(s.body);
        this.brk.pop();
        end.pc = this.pc;
        return;
      }
      case "case":
        s.l.pc = this.pc;
        return;
      case "break":
        this.jump(this.brk[this.brk.length - 1] as Label, s.tok);
        return;
      case "continue":
        this.jump(this.cont[this.cont.length - 1] as Label, s.tok);
        return;
      case "goto":
        this.jump(s.l, s.tok);
        return;
      case "label":
        s.l.pc = this.pc;
        return;
      case "return": {
        const { m } = this;
        if (!s.e) {
          this.emit(
            () => () => {
              m.ret = undefined;
              return RET;
            },
            1,
            s.tok,
          );
          return;
        }
        const v = this.ev(s.e);
        const st = s.e.t.k === "struct" ? this.size(s.e.t) : 0;
        const nothing = s.e.t.k === "void";
        this.emit(
          () =>
            st
              ? (f) => {
                  m.ret = m.snapshot(v(f), st, s.tok);
                  return RET;
                }
              : (f) => {
                  const x = v(f);
                  m.ret = nothing ? undefined : x;
                  return RET;
                },
          1 + weight(s.e),
          s.tok,
        );
        return;
      }
    }
  }

  /** Expressão usada só pelo efeito. */
  private effect(e0: Expr, loc: Loc) {
    let e = e0;
    while (e.k === "cast" && e.t.k === "void") e = e.a;
    if (e.k === "call" && e.t.k !== "struct") {
      this.call(e, -1);
      return;
    }
    if (e.k === "comma") {
      this.effect(e.a, loc);
      this.effect(e.b, loc);
      return;
    }
    const v = this.ev(e);
    this.emit(
      (n) => (f) => {
        v(f);
        return n;
      },
      weight(e),
      loc,
    );
  }

  /** Vai para `l` quando a condição vale `when`; senão segue. */
  private branch(e: Expr, l: { pc: number }, when: boolean) {
    const v = this.ev(e);
    this.emit(
      (n) => (when ? (f) => (v(f) ? l.pc : n) : (f) => (v(f) ? n : l.pc)),
      weight(e),
      e.tok,
    );
  }

  private loop(s: Extract<Stmt, { k: "loop" }>) {
    const { m } = this;
    const seen = this.tmp();
    this.tmp();
    const top = this.newLabel();
    const cond = this.newLabel();
    const cont = this.newLabel();
    const end = this.newLabel();
    const start = s.until ? top : cond;
    this.emit(
      () => (f) => {
        f[seen] = -1;
        return start.pc;
      },
      1,
      s.tok,
    );
    top.pc = this.pc;
    this.brk.push(end);
    this.cont.push(cont);
    this.stmt(s.body);
    this.brk.pop();
    this.cont.pop();
    cont.pc = this.pc;
    if (s.post) this.effect(s.post, s.post.tok);
    cond.pc = this.pc;
    const { watch, names } = this.spinning(s);
    const idle = (f: Frame) => m.idle(f, seen, s.tok, watch, names);
    const same = (f: Frame) => f[seen] === m.mut && f[seen + 1] === m.epoch;
    const mark = (f: Frame) => {
      f[seen] = m.mut;
      f[seen + 1] = m.epoch;
    };
    if (!s.c || hasCall(s.c)) {
      this.emit(
        (n) => (f) => {
          if (same(f)) idle(f);
          else mark(f);
          return s.c ? n : top.pc;
        },
        1,
        s.tok,
      );
      if (s.c) this.branch(s.c, top, true);
    } else {
      const c = this.ev(s.c);
      this.emit(
        (n) => (f) => {
          if (f[seen] === m.mut && f[seen + 1] === m.epoch) idle(f);
          else {
            f[seen] = m.mut;
            f[seen + 1] = m.epoch;
          }
          return c(f) ? top.pc : n;
        },
        1 + weight(s.c),
        s.c.tok,
      );
    }
    end.pc = this.pc;
  }

  /**
   * Laço que só relê variáveis comuns, sem chamar nada: o compilador pode ler uma vez e guardar.
   * Devolve essas variáveis, para acusar a falta de `volatile` se uma interrupção mudar alguma.
   */
  private spinning(s: Stmt): { watch: Ev[] | null; names: string } {
    const vars = new Set<VarSym>();
    let opaque = false;
    walk(s, (x) => {
      const t = (x as unknown as Expr).t as CType | undefined;
      if (x.k === "call" || x.k === "bi" || x.k === "stmts" || x.k === "deref" || t?.vq)
        opaque = true;
      if (x.k === "var") {
        const v = x.sym as VarSym;
        if (v.t.vq) opaque = true;
        else if (v.st === "static" && (v.t.k === "int" || v.t.k === "ptr") && !v.ro) vars.add(v);
      }
      return undefined;
    });
    if (opaque || !vars.size) return { watch: null, names: "" };
    return {
      watch: [...vars].map((v) => {
        const rd = this.m.reader(v.t, v.tok);
        return () => rd(v.addr);
      }),
      names: [...vars].map((v) => v.name).join("`, `"),
    };
  }

  private decl(v: VarSym, loc: Loc) {
    const { m } = this;
    if (v.vla) {
      const n = this.ev(v.vla);
      const el = this.size((v.t as Extract<CType, { k: "arr" }>).of);
      const s = v.slot;
      const sz = this.vlaSize(v);
      this.emit(
        (next) => (f) => {
          const len = Number(n(f));
          if (len <= 0)
            throw new Fault(
              `\`${v.name}\` foi criado com tamanho ${len}. O tamanho de um vetor precisa ser maior que zero.`,
              `runtime error: variable length array bound evaluates to non-positive value ${len}`,
              loc,
            );
          if (f[s]) m.free(f[s] as number, loc);
          f[sz] = len * el;
          f[s] = m.malloc(len * el, loc);
          return next;
        },
        4,
        loc,
      );
      return;
    }
    if (!v.mem) {
      const s = v.slot;
      const it = v.init?.items[0];
      if (!it) {
        this.emit(
          (n) => (f) => {
            if (f[s] !== undefined) {
              f[s] = undefined;
              m.mut++;
            }
            return n;
          },
          0,
          loc,
        );
        return;
      }
      const e = this.ev(it.e);
      this.emit(
        (n) => (f) => {
          const x = e(f);
          if (f[s] !== x) {
            f[s] = x;
            m.mut++;
          }
          return n;
        },
        1 + weight(it.e),
        loc,
      );
      return;
    }
    const size = this.size(v.t);
    const at = v.addr;
    const addr: Ev = (f) => (f[0] as number) + at;
    const zero = !!v.init?.zero;
    if (!v.init) {
      this.emit(
        (n) => (f) => {
          m.born(addr(f), size, false);
          return n;
        },
        0,
        loc,
      );
      return;
    }
    if (v.init.items.some((i) => hasCall(i.e))) {
      this.emit(
        (n) => (f) => {
          m.born(addr(f), size, zero);
          return n;
        },
        1,
        loc,
      );
      for (const it of v.init.items) {
        const run = this.initItem(addr, it);
        this.emit(
          (n) => (f) => {
            run(f);
            return n;
          },
          1 + weight(it.e),
          loc,
        );
      }
      return;
    }
    const run = this.initCode(addr, v.init);
    const cost = 1 + (zero ? size >> 2 : 0) + v.init.items.reduce((a, i) => a + 1 + weight(i.e), 0);
    this.emit(
      (n) => (f) => {
        m.born(addr(f), size, zero);
        run(f);
        return n;
      },
      cost,
      loc,
    );
  }
  private vlaSlots = new Map<VarSym, number>();
  private vlaSize(v: VarSym): number {
    let s = this.vlaSlots.get(v);
    if (s === undefined) {
      s = this.tmp();
      this.vlaSlots.set(v, s);
    }
    return s;
  }

  // ---------- inicialização ----------

  private initItem(addr: Ev, it: Init["items"][number]): (f: Frame) => void {
    const { m } = this;
    const { off, t, e, bit } = it;
    if (e.k === "var" && e.sym.text && t.k === "arr") {
      const n = Math.max(t.len ?? 0, 0);
      const bytes = e.sym.text.slice(0, n);
      return (f) => m.poke(addr(f) + off, bytes, e.tok);
    }
    const v = this.ev(e);
    if (t.k === "struct") {
      const size = this.size(t);
      return (f) => {
        const src = v(f);
        m.copy(addr(f) + off, src, size, e.tok);
      };
    }
    if (bit)
      return (f) =>
        m.writeBits(addr(f), bit.pos + (off - Math.floor(bit.pos / 8)) * 8, bit.width, v(f), e.tok);
    const wr = m.writer(t, e.tok, true);
    return (f) => wr(addr(f) + off, v(f));
  }
  initCode(addr: Ev, init: Init): (f: Frame) => void {
    const runs = init.items.map((it) => this.initItem(addr, it));
    if (runs.length === 1) return runs[0] as (f: Frame) => void;
    return (f) => {
      for (const r of runs) r(f);
    };
  }

  // ---------- lugares ----------

  /** Onde mora um lvalue. `past`: aceita uma posição depois do fim (para `&v[n]`). */
  private place(e: Expr, past = false): Place {
    const { m } = this;
    switch (e.k) {
      case "var": {
        const v = e.sym;
        const { name } = v;
        if (v.st === "static") {
          const at = v.addr;
          return { at, addr: () => at, name };
        }
        if (v.vla) {
          const s = v.slot;
          return { addr: (f) => f[s] as number, name };
        }
        if (!v.mem) return { slot: v.slot, addr: () => 0, name };
        const off = v.addr;
        return { addr: (f) => (f[0] as number) + off, name };
      }
      case "deref": {
        const a = this.ev(e.a);
        const at = e.a.k === "num" ? (e.a.v as number) : undefined;
        return { addr: a, at, name: show(e) };
      }
      case "index": {
        const arr = e.a.t as Extract<CType, { k: "arr" }>;
        const len = (arr.len as number) + (past ? 1 : 0);
        const size = this.size(arr.of);
        const base = this.isPlace(e.a) ? this.place(e.a) : { addr: this.ev(e.a), name: show(e.a) };
        let b = base.addr;
        if (hasCall(e.b)) b = this.spill(b);
        const i = this.ev(e.b);
        const name = show(e);
        const bad = (n: number): never => {
          const real = arr.len as number;
          throw new Fault(
            `Índice ${n} fora do vetor \`${base.name}\`, que tem ${real} posiç${real === 1 ? "ão (só o índice 0)" : `ões (0 a ${real - 1})`}.`,
            `runtime error: index ${n} out of bounds for type '${typeName(unqual(arr.of))} [${real}]'`,
            e.tok,
          );
        };
        const at = base.at;
        return {
          addr:
            at !== undefined
              ? (f) => {
                  const n = i(f);
                  return n >= 0 && n < len ? at + Number(n) * size : bad(n);
                }
              : (f) => {
                  const p = b(f);
                  const n = i(f);
                  return n >= 0 && n < len ? p + Number(n) * size : bad(n);
                },
          loose: base.loose,
          name,
        };
      }
      case "member": {
        const { off, bit } = e.f;
        const st = (e.arrow ? (e.a.t as Extract<CType, { k: "ptr" }>).to : e.a.t) as Extract<
          CType,
          { k: "struct" }
        >;
        const name = show(e);
        if (e.arrow) {
          const p = this.ev(e.a);
          const fixed = e.a.k === "num" ? (e.a.v as number) : undefined;
          const who = show(e.a);
          return {
            at: fixed === undefined || bit ? undefined : fixed + off,
            addr: (f) => {
              const a = p(f);
              if (a === 0) this.nullArrow(who, e.f.name, e.tok);
              return bit ? a : a + off;
            },
            bit,
            loose: st.def.packed,
            name,
          };
        }
        const base = this.isPlace(e.a) ? this.place(e.a) : { addr: this.ev(e.a), name: "" };
        const a = base.addr;
        const pos = bit;
        return {
          at: base.at === undefined || bit ? undefined : base.at + off,
          addr: pos ? a : (f) => a(f) + off,
          // Struct dentro de struct: a posição do bit é relativa à de dentro.
          bit: pos,
          loose: base.loose || st.def.packed,
          name,
        };
      }
      case "lit": {
        const off = e.sym.addr;
        if (e.sym.st === "static") return { at: off, addr: () => off, name: "" };
        const size = this.size(e.t);
        const zero = e.init.zero;
        const addr: Ev = (f) => (f[0] as number) + off;
        if (e.init.items.some((i) => hasCall(i.e))) {
          this.emit(
            (n) => (f) => {
              m.born(addr(f), size, zero);
              return n;
            },
            1,
            e.tok,
          );
          for (const it of e.init.items) {
            const run = this.initItem(addr, it);
            this.emit(
              (n) => (f) => {
                run(f);
                return n;
              },
              1,
              e.tok,
            );
          }
          return { addr, name: "" };
        }
        const run = this.initCode(addr, e.init);
        return {
          addr: (f) => {
            m.born(addr(f), size, zero);
            run(f);
            return addr(f);
          },
          name: "",
        };
      }
      default:
        return { addr: this.ev(e), name: show(e) };
    }
  }
  private isPlace(e: Expr): boolean {
    return e.k === "var" || e.k === "deref" || e.k === "index" || e.k === "member" || e.k === "lit";
  }
  private nullArrow(who: string, field: string, loc: Loc): never {
    throw new Fault(
      `\`${who}\` é \`NULL\` (não aponta para nada), então \`${who}->${field}\` não existe. Teste \`if (${who} != NULL)\` antes.`,
      `runtime error: member access within null pointer`,
      loc,
    );
  }

  private noValue(name: string, loc: Loc): never {
    throw new Fault(
      `\`${name}\` foi usada antes de receber um valor. Uma variável local começa com o lixo que havia na memória: dê um valor inicial.`,
      `'${name}' is used uninitialized [-Wuninitialized]`,
      loc,
    );
  }

  private load(p: Place, t: CType, loc: Loc): Ev {
    const { m } = this;
    if (p.slot !== undefined) {
      const s = p.slot;
      const { name } = p;
      return (f) => {
        const v = f[s];
        return v === undefined ? this.noValue(name, loc) : v;
      };
    }
    const a = p.addr;
    if (t.k === "struct" || t.k === "arr" || t.k === "func") return a;
    if (p.bit) {
      const { pos, width } = p.bit;
      return (f) => m.readBits(a(f), pos, width, t as IntT, loc);
    }
    const rd = m.reader(t, loc, p.loose);
    if (p.at !== undefined) {
      const at = p.at;
      if (t.k === "int" && t.size === 4 && at >= RAM && at < 0x40000000 && !(at & 3)) {
        const i = m.at(at) >> 2;
        return t.sg
          ? () => (m.sh32[i] === 0x02020202 ? (m.i32[i] as number) : rd(at))
          : () => (m.sh32[i] === 0x02020202 ? (m.u32[i] as number) : rd(at));
      }
      return () => rd(at);
    }
    return (f) => rd(a(f));
  }

  /** Grava o que `v` calcula e devolve o valor gravado. */
  private store(p: Place, t: CType, v: Ev, loc: Loc): Ev {
    const { m } = this;
    if (p.slot !== undefined) {
      const s = p.slot;
      return (f) => {
        const x = v(f);
        if (f[s] !== x) {
          f[s] = x;
          m.mut++;
        }
        return x;
      };
    }
    const a = p.addr;
    if (t.k === "struct") {
      const n = this.size(t);
      return (f) => {
        const d = a(f);
        const s = v(f);
        if (s !== d) m.copy(d, s, n, loc);
        return d;
      };
    }
    const set = this.setter(p, t, loc);
    return (f) => {
      const d = a(f);
      const x = v(f);
      set(d, x);
      return x;
    };
  }
  private setter(p: Place, t: CType, loc: Loc): (a: number, v: number) => void {
    const { m } = this;
    if (p.bit) {
      const { pos, width } = p.bit;
      return (a, v) => m.writeBits(a, pos, width, v, loc);
    }
    return m.writer(t, loc, p.loose);
  }
  private getter(p: Place, t: CType, loc: Loc): (a: number) => number {
    const { m } = this;
    if (p.bit) {
      const { pos, width } = p.bit;
      return (a) => m.readBits(a, pos, width, t as IntT, loc);
    }
    return m.reader(t, loc, p.loose);
  }

  // ---------- expressões ----------

  /** Guarda o valor num temporário, já nesta altura da execução. */
  private spill(v: Ev, loc?: Loc): Ev {
    const t = this.tmp();
    this.emit(
      (n) => (f) => {
        f[t] = v(f);
        return n;
      },
      0,
      loc ?? this.code?.locs[this.pc - 1] ?? (this.def?.sym.tok as Loc),
    );
    return (f) => f[t] as number;
  }
  /** Avalia na ordem dada; o que vem antes de uma chamada é guardado antes dela. */
  private inOrder(list: Expr[]): Ev[] {
    return list.map((e, i) => {
      const v = this.ev(e);
      return list.slice(i + 1).some(hasCall) && e.k !== "num" && e.k !== "fn"
        ? this.spill(v, e.tok)
        : v;
    });
  }

  /**
   * Closure que calcula `e`. As chamadas de função dentro dela já foram emitidas como instruções;
   * o closure precisa ser usado na próxima instrução.
   */
  ev(e: Expr): Ev {
    const { m } = this;
    const loc = e.tok;
    switch (e.k) {
      case "num": {
        const v = e.v as number;
        return () => v;
      }
      case "fn": {
        const { sym } = e;
        if (!sym.def && !sym.bi) throw new UndefinedRef(sym, e.tok);
        return () => sym.addr;
      }
      case "var":
      case "deref":
      case "index":
        return this.load(this.place(e), e.t, loc);
      case "member":
        return this.load(this.place(e), e.t, loc);
      case "lit": {
        const p = this.place(e);
        return this.load(p, e.t, loc);
      }
      case "decay":
        return this.isPlace(e.a) ? this.place(e.a).addr : this.ev(e.a);
      case "addr":
        return this.place(e.a, true).addr;
      case "neg":
      case "not": {
        const a = this.ev(e.a);
        const g = e.k === "neg" ? negate(e.t, loc) : bitNot(e.t);
        return (f) => g(a(f));
      }
      case "lnot": {
        const a = this.ev(e.a);
        return (f) => (a(f) ? 0 : 1);
      }
      case "bin":
      case "shift":
      case "cmp": {
        const [a, b] = this.inOrder([e.a, e.b]) as [Ev, Ev];
        return e.k === "cmp" ? this.cmp(e, a, b) : this.arith(e, a, b);
      }
      case "padd": {
        const [a, b] = this.inOrder([e.a, e.b]) as [Ev, Ev];
        const k = e.neg ? -e.scale : e.scale;
        const big = e.b.t.k === "int" && e.b.t.size === 8;
        if (e.b.k === "num") {
          const d = Number(e.b.v) * k;
          return (f) => a(f) + d;
        }
        if (big) return (f) => a(f) + Number(b(f)) * k;
        return (f) => a(f) + b(f) * k;
      }
      case "pdiff": {
        const [a, b] = this.inOrder([e.a, e.b]) as [Ev, Ev];
        const k = e.scale;
        return (f) => Math.trunc((a(f) - b(f)) / k);
      }
      case "and":
      case "or":
        return this.logic(e);
      case "cond": {
        if (!hasCall(e.a) && !hasCall(e.b)) {
          const c = this.ev(e.c);
          const a = this.ev(e.a);
          const b = this.ev(e.b);
          return (f) => (c(f) ? a(f) : b(f));
        }
        const t = this.tmp();
        const other = this.newLabel();
        const end = this.newLabel();
        this.branch(e.c, other, false);
        this.setTmp(t, e.a);
        this.jump(end, loc);
        other.pc = this.pc;
        this.setTmp(t, e.b);
        end.pc = this.pc;
        return (f) => f[t] as number;
      }
      case "comma": {
        if (!hasCall(e.b)) {
          const a = this.ev(e.a);
          const b = this.ev(e.b);
          return (f) => {
            a(f);
            return b(f);
          };
        }
        this.effect(e.a, loc);
        return this.ev(e.b);
      }
      case "assign":
        return this.assign(e);
      case "opassign":
        return this.opassign(e);
      case "incdec":
        return this.incdec(e);
      case "cast": {
        const a = this.ev(e.a);
        if (e.t.k === "void") return a;
        const g = convert(e.a.t, e.t, loc);
        return g ? (f) => g(a(f)) : a;
      }
      case "call":
        return this.call(e, this.tmp());
      case "bi":
        return this.builtin(e);
      case "stmts": {
        const last = e.body[e.body.length - 1];
        const t = this.tmp();
        for (const s of e.body)
          if (s === last && s.k === "expr" && e.t.k !== "void") this.setTmp(t, s.e);
          else this.stmt(s);
        return (f) => f[t] as number;
      }
      case "vlasize": {
        const s = this.vlaSize(e.sym);
        return (f) => f[s] as number;
      }
      case "vaarg": {
        const a = this.ev(e.a);
        const { t } = e;
        return (f) => m.nextArg(a(f), t, loc);
      }
      case "trap":
        return () => {
          throw new Fault(e.message, e.original, loc);
        };
    }
  }
  private setTmp(t: number, e: Expr) {
    const v = this.ev(e);
    this.emit(
      (n) => (f) => {
        f[t] = v(f);
        return n;
      },
      weight(e),
      e.tok,
    );
  }

  private arith(e: ExprOf<"bin" | "shift">, a: Ev, b: Ev): Ev {
    const { op, t, tok } = e;
    const g = e.k === "shift" ? shift(op as "<<", t as IntT, tok) : binary(op, t, tok);
    if (t.k === "int" && t.size === 4 && e.k === "bin") {
      // As contas mais comuns, sem a chamada extra.
      const it = t;
      if (t.sg)
        switch (op) {
          case "+":
            return (f) => {
              const x = a(f);
              const y = b(f);
              const r = x + y;
              return r === (r | 0) ? r : overflow(x, op, y, it, tok);
            };
          case "-":
            return (f) => {
              const x = a(f);
              const y = b(f);
              const r = x - y;
              return r === (r | 0) ? r : overflow(x, op, y, it, tok);
            };
          case "&":
            return (f) => a(f) & b(f);
          default:
        }
      else
        switch (op) {
          case "+":
            return (f) => (a(f) + b(f)) >>> 0;
          case "-":
            return (f) => (a(f) - b(f)) >>> 0;
          case "&":
            return (f) => (a(f) & b(f)) >>> 0;
          default:
        }
    }
    return (f) => {
      const x = a(f);
      return g(x, b(f));
    };
  }

  private cmp(e: ExprOf<"cmp">, a: Ev, b: Ev): Ev {
    switch (e.op) {
      case "<":
        return (f) => (a(f) < b(f) ? 1 : 0);
      case ">":
        return (f) => (a(f) > b(f) ? 1 : 0);
      case "==":
        return (f) => (a(f) === b(f) ? 1 : 0);
      case "!=":
        return (f) => (a(f) !== b(f) ? 1 : 0);
      default: {
        const g = compare(e.op);
        return (f) => {
          const x = a(f);
          return g(x, b(f));
        };
      }
    }
  }

  private logic(e: ExprOf<"and" | "or">): Ev {
    const and = e.k === "and";
    if (!hasCall(e.b)) {
      const a = this.ev(e.a);
      const b = this.ev(e.b);
      return and ? (f) => (a(f) && b(f) ? 1 : 0) : (f) => (a(f) || b(f) ? 1 : 0);
    }
    const t = this.tmp();
    const a = this.ev(e.a);
    const end = this.newLabel();
    this.emit(
      (n) => (f) => {
        const x = a(f) ? 1 : 0;
        f[t] = x;
        return !!x === and ? n : end.pc;
      },
      weight(e.a),
      e.tok,
    );
    const b = this.ev(e.b);
    this.emit(
      (n) => (f) => {
        f[t] = b(f) ? 1 : 0;
        return n;
      },
      weight(e.b),
      e.tok,
    );
    end.pc = this.pc;
    return (f) => f[t] as number;
  }

  private assign(e: ExprOf<"assign">): Ev {
    let y: Ev | null = null;
    if (e.b.k !== "call") {
      y = this.ev(e.b);
      if (hasCall(e.a)) y = this.spill(y, e.tok);
    }
    let p = this.place(e.a);
    if (!y && p.slot === undefined && p.at === undefined)
      p = { ...p, addr: this.spill(p.addr, e.tok) };
    const v = this.store(p, e.a.t, y ?? this.ev(e.b), e.tok);
    if (!p.bit) return v;
    // O valor da atribuição a um campo de bits é o que coube nele.
    const rd = this.getter(p, e.a.t, e.tok);
    const a = p.addr;
    return (f) => {
      v(f);
      return rd(a(f));
    };
  }

  private opassign(e: ExprOf<"opassign">): Ev {
    const { m } = this;
    const { tok, ct, scale } = e;
    const t = e.a.t;
    let y = this.ev(e.b);
    if (hasCall(e.a)) y = this.spill(y, tok);
    const p = this.place(e.a);
    const up = scale ? null : convert(unqual(t), ct, tok);
    const down = scale ? null : convert(ct, unqual(t), tok);
    const k = e.op === "-" ? -scale : scale;
    const g = scale
      ? (a: number, b: number) => a + Number(b) * k
      : e.op === "<<" || e.op === ">>"
        ? shift(e.op, ct as IntT, tok)
        : binary(e.op, ct, tok);
    const calc =
      up || down
        ? (old: number, b: number) => {
            const r = g(up ? up(old) : old, b);
            return down ? down(r) : r;
          }
        : g;
    if (p.slot !== undefined) {
      const s = p.slot;
      const { name } = p;
      return (f) => {
        const b = y(f);
        const old = f[s];
        if (old === undefined) return this.noValue(name, tok);
        const v = calc(old, b);
        if (v !== old) m.mut++;
        f[s] = v;
        return v;
      };
    }
    const rd = this.getter(p, t, tok);
    const wr = this.setter(p, t, tok);
    const a = p.addr;
    return (f) => {
      const b = y(f);
      const at = a(f);
      const v = calc(rd(at), b);
      wr(at, v);
      return v;
    };
  }

  private incdec(e: ExprOf<"incdec">): Ev {
    const { m } = this;
    const { tok, d, post, scale } = e;
    const t = unqual(e.a.t);
    const p = this.place(e.a);
    let step: (x: number) => number;
    if (scale) step = (x) => x + d * scale;
    else if (t.k === "int" && t.bool) step = d > 0 ? () => 1 : (x) => (x ? 0 : 1);
    else {
      const ct = promoted(t, INT);
      const g = binary(d > 0 ? "+" : "-", ct, tok);
      const up = convert(t, ct, tok);
      const down = convert(ct, t, tok);
      step =
        up || down
          ? (x) => {
              const r = g(up ? up(x) : x, 1);
              return down ? down(r) : r;
            }
          : (x) => g(x, 1);
    }
    if (p.slot !== undefined) {
      const s = p.slot;
      const { name } = p;
      return (f) => {
        const old = f[s];
        if (old === undefined) return this.noValue(name, tok);
        const v = step(old);
        f[s] = v;
        m.mut++;
        return post ? old : v;
      };
    }
    const rd = this.getter(p, e.a.t, tok);
    const wr = this.setter(p, e.a.t, tok);
    const a = p.addr;
    return (f) => {
      const at = a(f);
      const old = rd(at);
      const v = step(old);
      wr(at, v);
      return post ? old : v;
    };
  }

  // ---------- chamadas ----------

  /** Argumentos da direita para a esquerda, como o gcc faz. */
  private args(list: Expr[]): Ev[] {
    const evs = this.inOrder([...list].reverse()).reverse();
    return evs.map((v, i) => {
      const t = (list[i] as Expr).t;
      if (t.k !== "struct") return v;
      const n = this.size(t);
      const tok = (list[i] as Expr).tok;
      return (f) => this.m.snapshot(v(f), n, tok);
    });
  }

  private call(e: ExprOf<"call">, dst: number): Ev {
    const { m } = this;
    const loc = e.tok;
    const n = e.args.length;
    let target: Ev | null = null;
    let direct: Code | undefined;
    if (e.f.k === "fn") {
      direct = this.prog.codes.get(e.f.sym);
      if (!direct) throw new UndefinedRef(e.f.sym, loc);
    } else {
      target = this.ev(e.f);
      if (e.args.some(hasCall)) target = this.spill(target, loc);
    }
    const args = this.args(e.args);
    const types = e.args.slice(e.ft.params.length).map((a) => a.t);
    const { ft } = e;
    const name = show(e.f);
    this.emit(
      (next) => (f) => {
        const vals = new Array<number>(n);
        for (let i = n - 1; i >= 0; i--) vals[i] = (args[i] as Ev)(f);
        let code = direct;
        if (!code) {
          const at = (target as Ev)(f);
          const c = m.byAddr.get(at);
          if (!c) return m.badCall(at, loc);
          if (!("ins" in c)) {
            const r = c.bi(vals, loc, m);
            if (dst >= 0) f[dst] = r;
            return next;
          }
          if (!compatible(c.def.sym.t, ft))
            throw new Fault(
              `\`${name}\` aponta para \`${c.name}\`, que é \`${typeName(c.def.sym.t)}\`, mas é chamada como \`${typeName(ft)}\`. Chamar uma função com o tipo errado é comportamento indefinido.`,
              `runtime error: call to function ${c.name} through pointer to incorrect function type '${typeName(ft)}'`,
              loc,
            );
          code = c;
        }
        m.callee = code;
        m.args = vals;
        m.dst = dst;
        m.vaTypes = types;
        return CALL;
      },
      3 + n + e.args.reduce((s, a) => s + weight(a), 0),
      loc,
    );
    if (dst < 0) return () => 0;
    if (e.t.k === "struct") {
      const t = e.t;
      const tmp: VarSym = {
        k: "var",
        name: `${name}(…)`,
        t,
        st: "auto",
        mem: true,
        addr: 0,
        slot: -1,
        ro: false,
        defined: true,
        extern: false,
        tok: loc,
        used: true,
      };
      this.alloc(tmp);
      const size = this.size(t);
      const off = tmp.addr;
      this.emit(
        (next) => (f) => {
          const at = (f[0] as number) + off;
          m.born(at, size, false);
          if (f[dst] === undefined) return this.noReturn(e, name);
          m.restore(f[dst] as number, at);
          return next;
        },
        1,
        loc,
      );
      return (f) => (f[0] as number) + off;
    }
    if (e.t.k === "void") return () => 0;
    return (f) => {
      const v = f[dst];
      return v === undefined ? this.noReturn(e, name) : v;
    };
  }
  private noReturn(e: ExprOf<"call">, name: string): never {
    const def = e.f.k === "fn" ? e.f.sym.def : undefined;
    const used = e.tok.from === "pessoa" ? ` na linha ${e.tok.line}` : "";
    throw new Fault(
      `\`${name}\` chegou ao fim sem passar por um \`return\` com valor, e o resultado foi usado${used}. Todo caminho da função precisa devolver algo.`,
      "control reaches end of non-void function [-Wreturn-type]",
      def ? def.end : e.tok,
    );
  }

  private builtin(e: ExprOf<"bi">): Ev {
    const { m } = this;
    const { bi } = e;
    const site = { loc: e.tok, types: e.args.map((a) => a.t) };
    if (e.name === "__builtin_va_start") {
      const s = this.vaSlot;
      if (!s)
        throw new Unsupported(
          "`va_start` só funciona numa função com `...` nos parâmetros.",
          e.tok,
        );
      return (f) => m.openArgs(f[s] as number);
    }
    const args = this.args(e.args);
    const cost = bi.cost ?? 20;
    const run = bi.f as (m: Machine, a: number[], c: CallSite) => number | undefined;
    if (args.length === 0)
      return () => {
        m.cyc += cost;
        return run(m, [], site) ?? 0;
      };
    if (args.length === 1) {
      const a = args[0] as Ev;
      return (f) => {
        const x = a(f);
        m.cyc += cost;
        return run(m, [x], site) ?? 0;
      };
    }
    const n = args.length;
    return (f) => {
      const v = new Array<number>(n);
      for (let i = n - 1; i >= 0; i--) v[i] = (args[i] as Ev)(f);
      m.cyc += cost;
      return run(m, v, site) ?? 0;
    };
  }
}

/** Função declarada e usada, mas nunca escrita: erro de ligação no gcc. */
export class UndefinedRef extends Error {
  constructor(
    readonly sym: FnSym,
    readonly loc: Loc,
  ) {
    super(sym.name);
  }
}
