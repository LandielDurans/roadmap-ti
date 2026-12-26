// Máquina virtual: executa as instruções com pilha própria, para poder parar no meio (ceder a vez
// à página, limite de passos) e para tratar recursão infinita como a JVM trata.
import { type Expr, F } from "./ast";
import { implOf } from "./attr";
import { ClassRef, clinitOf, codeOf, extSig, type Rt, resetStatics, rt } from "./codegen";
import {
  d2i,
  d2l,
  doubleText,
  floatText,
  type Long,
  l2f,
  l2i,
  ladd,
  lbit,
  ldiv,
  lmul,
  lrem,
  lshl,
  lshr,
  lsub,
  lushr,
} from "./consts";
import {
  type Code,
  type LambdaProto,
  type NpeInfo,
  OP,
  type StaticRef,
  type SwitchTable,
} from "./ops";
import { Unsupported } from "./source";
import {
  type ClassSym,
  core,
  eqT,
  erasure,
  isPrim,
  type MethodSym,
  show,
  type Type,
  type VarSym,
} from "./types";
import { libClass } from "./universe";
import {
  Arr,
  type Box,
  box,
  intern,
  JStr,
  newCells,
  Obj,
  type Ref,
  resetHash,
  type Value,
} from "./values";

/** Exceção Java lançada por código nativo. */
export class JavaThrow {
  // Não herda de Error: guardar a pilha do JavaScript a cada exceção custaria caro num laço.
  constructor(
    readonly cls: string,
    readonly msg: string | null = null,
    readonly obj: Obj | null = null,
  ) {}
}
/** Exceção que ninguém tratou. */
export class Uncaught extends Error {
  constructor(readonly ex: Obj) {
    super("uncaught");
  }
}
export class ExitSignal extends Error {
  constructor(readonly code: number) {
    super("exit");
  }
}
/** Limite do motor (passos, memória, saída), diferente de um erro de Java. */
export class LimitSignal extends Error {
  constructor(readonly kind: "passos" | "memoria" | "saida") {
    super(kind);
  }
}

export interface Trace {
  codes: Code[];
  pcs: number[];
  /** Criada com `new` no código da pessoa, e não por uma classe do Java nem pela máquina virtual. */
  own?: boolean;
}
const MAX_DEPTH = 20_000;
const MAX_OBJECTS = 6_000_000;
const MAX_CELLS = 100_000_000;
const MAX_OUTPUT = 200_000;

type Op = (typeof OP)[keyof typeof OP];

export let current: VM;

export function typeName(t: Type): string {
  // Nome de Class.getName()
  if (t.tag === "array") {
    let d = "";
    let x: Type = t;
    while (x.tag === "array") {
      d += "[";
      x = x.elem;
    }
    if (x.tag === "prim")
      return (
        d +
        (
          {
            int: "I",
            long: "J",
            double: "D",
            float: "F",
            boolean: "Z",
            char: "C",
            byte: "B",
            short: "S",
          } as Record<string, string>
        )[x.name]
      );
    return `${d}L${typeName(x)};`;
  }
  return t.tag === "class" ? t.sym.bin : show(t);
}
export const typeOf = (v: Ref): Type => (v instanceof Arr ? { tag: "array", elem: v.t } : v.c.type);

export function instOf(v: Value, t: Type): boolean {
  if (v === null || typeof v !== "object") return false;
  if (t.tag === "class") {
    if (v instanceof Arr) {
      const c = core();
      return t.sym === c.Object || t.sym === c.Cloneable || t.sym === c.Serializable;
    }
    return v.c === t.sym || v.c.isSubclassOf(t.sym);
  }
  if (t.tag !== "array" || !(v instanceof Arr)) return false;
  return arrOf(v.t, t.elem);
}
function arrOf(s: Type, t: Type): boolean {
  if (isPrim(s) || isPrim(t)) return eqT(s, t);
  if (s.tag === "array") {
    if (t.tag === "array") return arrOf(s.elem, t.elem);
    return t.tag === "class" && t.sym === core().Object;
  }
  return s.tag === "class" && t.tag === "class" && s.sym.isSubclassOf(t.sym);
}
const moduleOf = (c: ClassSym): string => {
  let x = c;
  while (x.outer) x = x.outer;
  return x.lib ? "module java.base of loader 'bootstrap'" : "unnamed module of loader 'app'";
};
const elemSym = (t: Type): ClassSym | null => {
  let x = t;
  while (x.tag === "array") x = x.elem;
  return x.tag === "class" ? x.sym : null;
};
function castMessage(from: Type, to: Type): string {
  const a = typeName(from);
  const b = typeName(to);
  const ca = elemSym(from);
  const cb = elemSym(to);
  const ma = ca ? moduleOf(ca) : "module java.base of loader 'bootstrap'";
  const mb = cb ? moduleOf(cb) : "module java.base of loader 'bootstrap'";
  const where = ma === mb ? `${a} and ${b} are in ${ma}` : `${a} is in ${ma}; ${b} is in ${mb}`;
  return `class ${a} cannot be cast to class ${b} (${where})`;
}

/** Texto do valor nulo, como as mensagens da JVM: `"pessoa.nome"`. */
function describe(e0: Expr, inner = false): string | null {
  let e = e0;
  while (e.k === "Paren" || (e.k === "Cast" && e.tt?.tag !== "prim")) e = e.e;
  switch (e.k) {
    case "Name": {
      const v = e.sym;
      if (!v) return null;
      if (v.kind !== "field") return v.name;
      if (v.flags & F.STATIC) return `${v.owner?.bin}.${v.name}`;
      return `this.${v.name}`;
    }
    case "Field": {
      const v = e.sym;
      if (e.len || !v) return null;
      if (v.flags & F.STATIC) return `${v.owner?.bin}.${v.name}`;
      const o = describe(e.obj, true);
      return o ? `${o}.${v.name}` : v.name;
    }
    case "This":
      return "this";
    case "Index": {
      const a = describe(e.arr, true) ?? "<array>";
      return `${a}[${index(e.idx)}]`;
    }
    case "Call": {
      if (!e.sym) return null;
      const s = extSig(e.sym, e.site ? erasure(e.site) : undefined);
      return inner ? s : `the return value of ${s}`;
    }
    case "Lit":
      return e.lit === "null" ? "null" : null;
    default:
      return null;
  }
}
function index(e: Expr): string {
  if (e.cv !== undefined) return String(e.cv);
  return describe(e, true) ?? "...";
}
function npeMessage(i: NpeInfo): string | null {
  if (!i.act) return null;
  if (i.slot >= 0) return `${i.act} because "<local${i.slot}>" is null`;
  const d = i.e ? describe(i.e) : null;
  if (!d) return i.act;
  if (d.startsWith("the return value of "))
    return `${i.act} because the return value of "${d.slice(20)}" is null`;
  return `${i.act} because "${d}" is null`;
}

/** Mensagem das exceções criadas pela própria máquina, para a explicação em português. */
export class VM {
  S: Value[] = new Array<Value>(4096).fill(null);
  readonly fcode: Code[] = [];
  readonly fbase: number[] = [];
  readonly fat: number[] = [];
  readonly fnext: number[] = [];
  readonly fdst: number[] = [];
  sp = -1;
  fuel = 0;
  /** Hora de devolver a vez à página, conferida quando um método da biblioteca é compilado. */
  until = Infinity;
  /** Passos da fatia que sobraram quando ela acabou antes, por tempo. */
  spare = 0;
  private loaded = false;
  /** Chamadas nativas até olhar o relógio: cresce de 1 a 8 enquanto elas forem rápidas. */
  private natLeft = 1;
  private natEvery = 1;
  result: Value = null;
  objects = 0;
  cells = 0;
  out: string[] = [];
  outLen = 0;
  /** Saída de erro: só aparece quando a pessoa está apenas executando. */
  errToOut = false;
  stdin = "";
  stdinPos = 0;
  readonly epoch = ++epochs;
  readonly classObjs = new Map<string, Obj>();
  constructor() {
    resetHash();
  }
  print(s: string): void {
    this.out.push(s);
    this.outLen += s.length;
    if (this.outLen > MAX_OUTPUT) throw new LimitSignal("saida");
  }
  stdout(): string {
    return this.out.join("");
  }
  alloc(cells: number): void {
    this.cells += cells;
    if (this.cells > MAX_CELLS) throw new LimitSignal("memoria");
  }

  // ---------- Objetos ----------
  instance(c: ClassSym): Obj {
    if (++this.objects > MAX_OBJECTS) throw new LimitSignal("memoria");
    return new Obj(c, rt(c).defaults.slice());
  }
  throwable(name: string, msg: string | null, cause: Obj | null = null): Obj {
    const c = libClass(name);
    if (!c) throw new Error(`exceção ausente: ${name}`);
    const o = this.instance(c);
    const t = core().Throwable;
    rt(t);
    o.f[(t.fields.get("$msg") as VarSym).idx] = msg === null ? null : new JStr(msg);
    if (cause) o.f[(t.fields.get("$cause") as VarSym).idx] = cause;
    this.fillTrace(o);
    return o;
  }
  /** Guarda a pilha de chamadas, sem os construtores da própria exceção. */
  fillTrace(o: Obj): void {
    let i = this.sp;
    while (i >= 0) {
      const c = this.fcode[i] as Code;
      if (c.m && (c.m.name === "$fill" || (c.m.isCtor && this.S[this.fbase[i] as number] === o)))
        i--;
      else break;
    }
    const codes: Code[] = [];
    const pcs: number[] = [];
    for (let n = 0; i >= 0 && n < 1024; i--, n++) {
      codes.push(this.fcode[i] as Code);
      pcs.push(this.fat[i] as number);
    }
    o.x = { codes, pcs } satisfies Trace;
  }
  classObj(t: Type): Obj {
    const key = t.tag === "class" ? `${t.sym.id}` : typeName(t) + (isPrim(t) ? "$" : "");
    let o = this.classObjs.get(key);
    if (!o) {
      o = this.instance(core().Class);
      o.x = t;
      this.classObjs.set(key, o);
    }
    return o;
  }

  // ---------- Quadros ----------
  push(code: Code, base: number, dst: number): void {
    const sp = ++this.sp;
    this.fcode[sp] = code;
    this.fbase[sp] = base;
    this.fat[sp] = 0;
    this.fnext[sp] = 0;
    this.fdst[sp] = dst;
    const need = base + code.nregs + 8;
    while (this.S.length < need) this.S.push(null);
  }
  /** Começa um método estático (ou de instância, com `this` em args[0]). */
  start(m: MethodSym, args: readonly Value[]): void {
    this.sp = -1;
    this.result = null;
    for (const [i, a] of args.entries()) this.S[i] = a;
    this.push(codeOf(m), 0, 0);
    if (m.isStatic) this.initClass(m.owner);
  }
  /** Prepara a classe; devolve true se há código de inicialização para rodar antes. */
  initClass(c: ClassSym): boolean {
    const chain: ClassSym[] = [];
    for (let k: ClassSym | null = c; k; k = k.sup?.sym ?? null) {
      const r = rt(k);
      if (r.epoch === this.epoch) break;
      if (r.epoch === -2 - this.epoch)
        throw new JavaThrow(
          "java.lang.NoClassDefFoundError",
          `Could not initialize class ${k.bin}`,
        );
      resetStatics(r);
      r.epoch = this.epoch;
      chain.push(k);
    }
    let any = false;
    for (const k of chain) {
      const code = clinitOf(k);
      if (!code) continue;
      const top = this.sp;
      const base = top < 0 ? 0 : (this.fbase[top] as number) + (this.fcode[top] as Code).nregs;
      this.push(code, base, 0);
      any = true;
    }
    return any;
  }
  /** Para código nativo: garante a classe pronta, refazendo a chamada se precisar. */
  ready(c: ClassSym): void {
    if (rt(c).epoch === this.epoch) return;
    const sp = this.sp;
    this.fnext[sp] = this.fat[sp] as number;
    this.initClass(c);
    if (this.sp !== sp) throw REENTER;
  }
  /** Desvia para o `catch` certo, desfazendo quadros. */
  raise(ex0: Obj): void {
    let ex = ex0;
    for (; this.sp >= 0; this.sp--) {
      const code = this.fcode[this.sp] as Code;
      const at = this.fat[this.sp] as number;
      for (const e of code.exc) {
        if (at < e.from || at >= e.to) continue;
        if (e.type !== null && !ex.c.isSubclassOf(e.type)) continue;
        this.S[(this.fbase[this.sp] as number) + e.dst] = ex;
        this.fnext[this.sp] = e.handler;
        return;
      }
      if (code.m === null && code.name.endsWith(".<clinit>")) {
        rt(code.cls).epoch = -2 - this.epoch;
        if (!ex.c.isSubclassOf(core().Error)) {
          this.sp--;
          ex = this.throwable("java.lang.ExceptionInInitializerError", null, ex);
          this.sp++;
        }
      }
    }
    throw new Uncaught(ex);
  }
  private npe(code: Code, at: number): JavaThrow {
    const i = code.npe.get(at);
    return new JavaThrow("java.lang.NullPointerException", i ? npeMessage(i) : null);
  }

  /** Executa até acabar (true) ou gastar o combustível (false). */
  run(fuel: number): boolean {
    current = this;
    this.fuel = fuel;
    this.natEvery = 1;
    this.natLeft = 1;
    while (this.sp >= 0) {
      try {
        if (!this.loop()) return false;
      } catch (e) {
        if (e === REENTER) continue;
        // Uma exceção também gasta passos: `while (true) { try { … } catch … }` precisa acabar.
        this.fuel -= 200;
        let t = e;
        if (e instanceof RangeError)
          t = new JavaThrow("java.lang.OutOfMemoryError", "Java heap space");
        // Método nativo que recebeu `null` onde o JDK também não aceita.
        else if (e instanceof TypeError && /\bnull\b/.test(e.message))
          t = new JavaThrow("java.lang.NullPointerException");
        if (!(t instanceof JavaThrow)) throw e;
        this.raise(t.obj ?? this.throwable(t.cls, t.msg));
      }
    }
    return true;
  }

  private loop(): boolean {
    const S = this.S;
    const { fcode, fbase, fat, fnext, fdst, epoch } = this;
    let sp = this.sp;
    let code = fcode[sp] as Code;
    let C = code.code;
    let K = code.k;
    let b = fbase[sp] as number;
    let pc = fnext[sp] as number;
    let fuel = this.fuel;
    const strObj = objectToString();

    try {
      for (;;) {
        const at = pc;
        // Chamadas saem do switch com `callee`, `ab`, `dst` e `pc` prontos; o resto continua o laço.
        let callee: Code;
        let ab: number;
        let dst: number;
        // Números escritos por extenso de propósito: com `case OP.MOV` o navegador compara um caso
        // por vez, e o motor fica duas vezes mais lento. `vm.test.ts` confere número e nome.
        switch (C[pc] as Op) {
          case 0 /* MOV */:
            S[b + (C[pc + 1] as number)] = S[b + (C[pc + 2] as number)] as Value;
            pc += 3;
            continue;
          case 1 /* LDK */:
            {
              let v = K[C[pc + 2] as number];
              if (v instanceof ClassRef) v = this.classObj(v.t);
              S[b + (C[pc + 1] as number)] = v as Value;
              pc += 3;
              continue;
            }
          case 2 /* LDI */:
            S[b + (C[pc + 1] as number)] = C[pc + 2] as number;
            pc += 3;
            continue;
          case 3 /* IADD */:
            S[b + (C[pc + 1] as number)] =
              ((S[b + (C[pc + 2] as number)] as number) +
                (S[b + (C[pc + 3] as number)] as number)) |
              0;
            pc += 4;
            continue;
          case 4 /* ISUB */:
            S[b + (C[pc + 1] as number)] =
              ((S[b + (C[pc + 2] as number)] as number) -
                (S[b + (C[pc + 3] as number)] as number)) |
              0;
            pc += 4;
            continue;
          case 5 /* IMUL */:
            S[b + (C[pc + 1] as number)] = Math.imul(
              S[b + (C[pc + 2] as number)] as number,
              S[b + (C[pc + 3] as number)] as number,
            );
            pc += 4;
            continue;
          case 6 /* IDIV */:
          case 7 /* IREM */:
            {
              const y = S[b + (C[pc + 3] as number)] as number;
              if (y === 0) {
                fat[sp] = at;
                this.sp = sp;
                throw new JavaThrow("java.lang.ArithmeticException", "/ by zero");
              }
              const x = S[b + (C[pc + 2] as number)] as number;
              S[b + (C[pc + 1] as number)] = C[pc] === OP.IDIV ? (x / y) | 0 : (x % y) | 0;
              pc += 4;
              continue;
            }
          case 8 /* IAND */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) & (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 9 /* IOR */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) | (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 10 /* IXOR */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) ^ (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 11 /* ISHL */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) << (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 12 /* ISHR */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) >> (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 13 /* IUSHR */:
            S[b + (C[pc + 1] as number)] =
              ((S[b + (C[pc + 2] as number)] as number) >>>
                (S[b + (C[pc + 3] as number)] as number)) |
              0;
            pc += 4;
            continue;
          case 14 /* INEG */:
            S[b + (C[pc + 1] as number)] = -(S[b + (C[pc + 2] as number)] as number) | 0;
            pc += 3;
            continue;
          case 15 /* INOT */:
            S[b + (C[pc + 1] as number)] = ~(S[b + (C[pc + 2] as number)] as number);
            pc += 3;
            continue;
          case 16 /* IADDI */:
            S[b + (C[pc + 1] as number)] =
              ((S[b + (C[pc + 2] as number)] as number) + (C[pc + 3] as number)) | 0;
            pc += 4;
            continue;
          case 17 /* LADD */:
            S[b + (C[pc + 1] as number)] = ladd(
              S[b + (C[pc + 2] as number)] as Long,
              S[b + (C[pc + 3] as number)] as Long,
            );
            pc += 4;
            continue;
          case 18 /* LSUB */:
            S[b + (C[pc + 1] as number)] = lsub(
              S[b + (C[pc + 2] as number)] as Long,
              S[b + (C[pc + 3] as number)] as Long,
            );
            pc += 4;
            continue;
          case 19 /* LMUL */:
            S[b + (C[pc + 1] as number)] = lmul(
              S[b + (C[pc + 2] as number)] as Long,
              S[b + (C[pc + 3] as number)] as Long,
            );
            pc += 4;
            continue;
          case 20 /* LDIV */:
          case 21 /* LREM */:
            {
              const y = S[b + (C[pc + 3] as number)] as Long;
              if (y === 0) {
                fat[sp] = at;
                this.sp = sp;
                throw new JavaThrow("java.lang.ArithmeticException", "/ by zero");
              }
              const x = S[b + (C[pc + 2] as number)] as Long;
              S[b + (C[pc + 1] as number)] = C[pc] === OP.LDIV ? ldiv(x, y) : lrem(x, y);
              pc += 4;
              continue;
            }
          case 22 /* LAND */:
          case 23 /* LOR */:
          case 24 /* LXOR */:
            {
              const o = C[pc];
              S[b + (C[pc + 1] as number)] = lbit(
                o === OP.LAND ? "&" : o === OP.LOR ? "|" : "^",
                S[b + (C[pc + 2] as number)] as Long,
                S[b + (C[pc + 3] as number)] as Long,
              );
              pc += 4;
              continue;
            }
          case 25 /* LSHL */:
            S[b + (C[pc + 1] as number)] = lshl(
              S[b + (C[pc + 2] as number)] as Long,
              S[b + (C[pc + 3] as number)] as number,
            );
            pc += 4;
            continue;
          case 26 /* LSHR */:
            S[b + (C[pc + 1] as number)] = lshr(
              S[b + (C[pc + 2] as number)] as Long,
              S[b + (C[pc + 3] as number)] as number,
            );
            pc += 4;
            continue;
          case 27 /* LUSHR */:
            S[b + (C[pc + 1] as number)] = lushr(
              S[b + (C[pc + 2] as number)] as Long,
              S[b + (C[pc + 3] as number)] as number,
            );
            pc += 4;
            continue;
          case 28 /* LNEG */:
            S[b + (C[pc + 1] as number)] = lsub(0, S[b + (C[pc + 2] as number)] as Long);
            pc += 3;
            continue;
          case 29 /* LNOT */:
            S[b + (C[pc + 1] as number)] = lsub(-1, S[b + (C[pc + 2] as number)] as Long);
            pc += 3;
            continue;
          case 30 /* DADD */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) + (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 31 /* DSUB */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) - (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 32 /* DMUL */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) * (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 33 /* DDIV */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) / (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 34 /* DREM */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) % (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 35 /* DNEG */:
            S[b + (C[pc + 1] as number)] = -(S[b + (C[pc + 2] as number)] as number);
            pc += 3;
            continue;
          case 36 /* FADD */:
            S[b + (C[pc + 1] as number)] = Math.fround(
              (S[b + (C[pc + 2] as number)] as number) + (S[b + (C[pc + 3] as number)] as number),
            );
            pc += 4;
            continue;
          case 37 /* FSUB */:
            S[b + (C[pc + 1] as number)] = Math.fround(
              (S[b + (C[pc + 2] as number)] as number) - (S[b + (C[pc + 3] as number)] as number),
            );
            pc += 4;
            continue;
          case 38 /* FMUL */:
            S[b + (C[pc + 1] as number)] = Math.fround(
              (S[b + (C[pc + 2] as number)] as number) * (S[b + (C[pc + 3] as number)] as number),
            );
            pc += 4;
            continue;
          case 39 /* FDIV */:
            S[b + (C[pc + 1] as number)] = Math.fround(
              (S[b + (C[pc + 2] as number)] as number) / (S[b + (C[pc + 3] as number)] as number),
            );
            pc += 4;
            continue;
          case 40 /* FREM */:
            S[b + (C[pc + 1] as number)] = Math.fround(
              (S[b + (C[pc + 2] as number)] as number) % (S[b + (C[pc + 3] as number)] as number),
            );
            pc += 4;
            continue;
          case 41 /* BAND */:
            S[b + (C[pc + 1] as number)] =
              S[b + (C[pc + 2] as number)] === true && S[b + (C[pc + 3] as number)] === true;
            pc += 4;
            continue;
          case 42 /* BOR */:
            S[b + (C[pc + 1] as number)] =
              S[b + (C[pc + 2] as number)] === true || S[b + (C[pc + 3] as number)] === true;
            pc += 4;
            continue;
          case 43 /* BXOR */:
            S[b + (C[pc + 1] as number)] =
              S[b + (C[pc + 2] as number)] !== S[b + (C[pc + 3] as number)];
            pc += 4;
            continue;
          case 44 /* BNOT */:
            S[b + (C[pc + 1] as number)] = S[b + (C[pc + 2] as number)] !== true;
            pc += 3;
            continue;
          case 45 /* I2B */:
            S[b + (C[pc + 1] as number)] = ((S[b + (C[pc + 2] as number)] as number) << 24) >> 24;
            pc += 3;
            continue;
          case 46 /* I2S */:
            S[b + (C[pc + 1] as number)] = ((S[b + (C[pc + 2] as number)] as number) << 16) >> 16;
            pc += 3;
            continue;
          case 47 /* I2C */:
            S[b + (C[pc + 1] as number)] = (S[b + (C[pc + 2] as number)] as number) & 0xffff;
            pc += 3;
            continue;
          case 48 /* L2I */:
            S[b + (C[pc + 1] as number)] = l2i(S[b + (C[pc + 2] as number)] as Long);
            pc += 3;
            continue;
          case 49 /* D2I */:
            S[b + (C[pc + 1] as number)] = d2i(S[b + (C[pc + 2] as number)] as number);
            pc += 3;
            continue;
          case 50 /* D2L */:
            S[b + (C[pc + 1] as number)] = d2l(S[b + (C[pc + 2] as number)] as number);
            pc += 3;
            continue;
          case 51 /* L2D */:
            S[b + (C[pc + 1] as number)] = Number(S[b + (C[pc + 2] as number)]);
            pc += 3;
            continue;
          case 52 /* D2F */:
            S[b + (C[pc + 1] as number)] = Math.fround(S[b + (C[pc + 2] as number)] as number);
            pc += 3;
            continue;
          case 53 /* L2F */:
            S[b + (C[pc + 1] as number)] = l2f(S[b + (C[pc + 2] as number)] as Long);
            pc += 3;
            continue;
          case 54 /* LT */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) < (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 55 /* LE */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) <= (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 56 /* GT */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) > (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 57 /* GE */:
            S[b + (C[pc + 1] as number)] =
              (S[b + (C[pc + 2] as number)] as number) >= (S[b + (C[pc + 3] as number)] as number);
            pc += 4;
            continue;
          case 58 /* EQ */:
            S[b + (C[pc + 1] as number)] =
              S[b + (C[pc + 2] as number)] === S[b + (C[pc + 3] as number)];
            pc += 4;
            continue;
          case 59 /* NE */:
            S[b + (C[pc + 1] as number)] =
              S[b + (C[pc + 2] as number)] !== S[b + (C[pc + 3] as number)];
            pc += 4;
            continue;
          case 60 /* JMP */:
            pc = C[pc + 1] as number;
            continue;
          case 61 /* LOOP */:
            pc = C[pc + 1] as number;
            if (--fuel <= 0) {
              fnext[sp] = pc;
              fat[sp] = at;
              this.sp = sp;
              this.fuel = fuel;
              return false;
            }
            continue;
          case 62 /* JT */:
            pc = S[b + (C[pc + 1] as number)] === true ? (C[pc + 2] as number) : pc + 3;
            continue;
          case 63 /* JF */:
            pc = S[b + (C[pc + 1] as number)] === true ? pc + 3 : (C[pc + 2] as number);
            continue;
          case 64 /* JNULL */:
            pc = S[b + (C[pc + 1] as number)] === null ? (C[pc + 2] as number) : pc + 3;
            continue;
          case 65 /* JNNULL */:
            pc = S[b + (C[pc + 1] as number)] === null ? pc + 3 : (C[pc + 2] as number);
            continue;
          case 66 /* JLT */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) < (S[b + (C[pc + 2] as number)] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 67 /* JLE */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) <= (S[b + (C[pc + 2] as number)] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 68 /* JGT */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) > (S[b + (C[pc + 2] as number)] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 69 /* JGE */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) >= (S[b + (C[pc + 2] as number)] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 70 /* JEQ */:
            pc =
              S[b + (C[pc + 1] as number)] === S[b + (C[pc + 2] as number)]
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 71 /* JNE */:
            pc =
              S[b + (C[pc + 1] as number)] !== S[b + (C[pc + 2] as number)]
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 72 /* JNLT */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) < (S[b + (C[pc + 2] as number)] as number)
                ? pc + 4
                : (C[pc + 3] as number);
            continue;
          case 73 /* JNLE */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) <= (S[b + (C[pc + 2] as number)] as number)
                ? pc + 4
                : (C[pc + 3] as number);
            continue;
          case 74 /* JNGT */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) > (S[b + (C[pc + 2] as number)] as number)
                ? pc + 4
                : (C[pc + 3] as number);
            continue;
          case 75 /* JNGE */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) >= (S[b + (C[pc + 2] as number)] as number)
                ? pc + 4
                : (C[pc + 3] as number);
            continue;
          case 76 /* JLTI */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) < (C[pc + 2] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 77 /* JLEI */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) <= (C[pc + 2] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 78 /* JGTI */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) > (C[pc + 2] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 79 /* JGEI */:
            pc =
              (S[b + (C[pc + 1] as number)] as number) >= (C[pc + 2] as number)
                ? (C[pc + 3] as number)
                : pc + 4;
            continue;
          case 80 /* JEQI */:
            pc = S[b + (C[pc + 1] as number)] === C[pc + 2] ? (C[pc + 3] as number) : pc + 4;
            continue;
          case 81 /* JNEI */:
            pc = S[b + (C[pc + 1] as number)] !== C[pc + 2] ? (C[pc + 3] as number) : pc + 4;
            continue;
          case 82 /* GETF */:
            {
              const o = S[b + (C[pc + 2] as number)] as Obj | null;
              if (o === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              S[b + (C[pc + 1] as number)] = o.f[C[pc + 3] as number] as Value;
              pc += 4;
              continue;
            }
          case 83 /* PUTF */:
            {
              const o = S[b + (C[pc + 1] as number)] as Obj | null;
              if (o === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              o.f[C[pc + 2] as number] = S[b + (C[pc + 3] as number)] as Value;
              pc += 4;
              continue;
            }
          case 84 /* GETS */:
            {
              const r = K[C[pc + 2] as number] as StaticRef;
              const k = r.cls.layout as Rt;
              if (k.epoch !== epoch) {
                fat[sp] = at;
                fnext[sp] = at;
                this.sp = sp;
                this.initClass(r.cls);
                if (this.sp !== sp) {
                  throw REENTER;
                }
              }
              S[b + (C[pc + 1] as number)] = k.statics[r.idx] as Value;
              pc += 3;
              continue;
            }
          case 85 /* PUTS */:
            {
              const r = K[C[pc + 1] as number] as StaticRef;
              const k = r.cls.layout as Rt;
              if (k.epoch !== epoch) {
                fat[sp] = at;
                fnext[sp] = at;
                this.sp = sp;
                this.initClass(r.cls);
                if (this.sp !== sp) {
                  throw REENTER;
                }
              }
              k.statics[r.idx] = S[b + (C[pc + 2] as number)] as Value;
              pc += 3;
              continue;
            }
          case 86 /* ALOAD */:
            {
              const o = S[b + (C[pc + 2] as number)] as Arr | null;
              const i = S[b + (C[pc + 3] as number)] as number;
              if (o === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              const a = o.a;
              if (i < 0 || i >= a.length) {
                fat[sp] = at;
                this.sp = sp;
                throw outOfBounds(i, a.length);
              }
              S[b + (C[pc + 1] as number)] = a[i] as Value;
              pc += 4;
              continue;
            }
          case 87 /* ASTORE */:
          case 109 /* ASTORER */:
            {
              const o = S[b + (C[pc + 1] as number)] as Arr | null;
              const i = S[b + (C[pc + 2] as number)] as number;
              const v = S[b + (C[pc + 3] as number)] as Value;
              if (o === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              const a = o.a as Value[];
              if (i < 0 || i >= a.length) {
                fat[sp] = at;
                this.sp = sp;
                throw outOfBounds(i, a.length);
              }
              if (C[pc] === OP.ASTORER && v !== null && !instOf(v, o.t)) {
                fat[sp] = at;
                this.sp = sp;
                throw new JavaThrow("java.lang.ArrayStoreException", typeName(typeOf(v as Ref)));
              }
              a[i] = v;
              pc += 4;
              continue;
            }
          case 88 /* ALEN */:
            {
              const o = S[b + (C[pc + 2] as number)] as Arr | null;
              if (o === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              S[b + (C[pc + 1] as number)] = o.a.length;
              pc += 3;
              continue;
            }
          case 89 /* NEW */:
            {
              const c = K[C[pc + 2] as number] as ClassSym;
              const k = rt(c);
              if (k.epoch !== epoch) {
                fat[sp] = at;
                fnext[sp] = at;
                this.sp = sp;
                this.initClass(c);
                if (this.sp !== sp) {
                  throw REENTER;
                }
              }
              if (++this.objects > MAX_OBJECTS) throw new LimitSignal("memoria");
              S[b + (C[pc + 1] as number)] = new Obj(c, k.defaults.slice());
              pc += 3;
              continue;
            }
          case 90 /* NEWARR */:
            {
              const n = S[b + (C[pc + 2] as number)] as number;
              fat[sp] = at;
              this.sp = sp;
              S[b + (C[pc + 1] as number)] = this.newArray(K[C[pc + 3] as number] as Type, n);
              pc += 4;
              continue;
            }
          case 91 /* MULTI */:
            {
              const n = C[pc + 3] as number;
              const dims: number[] = [];
              for (let i = 0; i < n; i++) dims.push(S[b + (C[pc + 2] as number) + i] as number);
              fat[sp] = at;
              this.sp = sp;
              for (const d of dims)
                if (d < 0) throw new JavaThrow("java.lang.NegativeArraySizeException", String(d));
              S[b + (C[pc + 1] as number)] = this.multi(K[C[pc + 4] as number] as Type, dims, 0);
              pc += 5;
              continue;
            }
          case 96 /* RETV */:
            sp--;
            if (sp < 0) {
              this.sp = sp;
              this.fuel = fuel;
              return true;
            }
            code = fcode[sp] as Code;
            C = code.code;
            K = code.k;
            b = fbase[sp] as number;
            pc = fnext[sp] as number;
            continue;
          case 95 /* RET */:
            {
              const v = S[b + (C[pc + 1] as number)] as Value;
              dst = fdst[sp] as number;
              sp--;
              if (sp < 0) {
                this.result = v;
                this.sp = sp;
                this.fuel = fuel;
                return true;
              }
              code = fcode[sp] as Code;
              C = code.code;
              K = code.k;
              b = fbase[sp] as number;
              pc = fnext[sp] as number;
              S[b + dst] = v;
              continue;
            }
          case 97 /* THROW */:
            {
              const v = S[b + (C[pc + 1] as number)] as Obj | null;
              fat[sp] = at;
              this.sp = sp;
              if (v === null) throw this.npe(code, at);
              throw new JavaThrow("", null, v);
            }
          case 98 /* CAST */:
            {
              const v = S[b + (C[pc + 2] as number)] as Value;
              const t = K[C[pc + 3] as number] as Type;
              if (
                v !== null &&
                (t.tag !== "class" || (v as Ref).c !== t.sym || v instanceof Arr) &&
                !instOf(v, t)
              ) {
                fat[sp] = at;
                this.sp = sp;
                throw new JavaThrow(
                  "java.lang.ClassCastException",
                  castMessage(typeOf(v as Ref), t),
                );
              }
              S[b + (C[pc + 1] as number)] = v;
              pc += 4;
              continue;
            }
          case 99 /* INSTOF */:
            S[b + (C[pc + 1] as number)] = instOf(
              S[b + (C[pc + 2] as number)] as Value,
              K[C[pc + 3] as number] as Type,
            );
            pc += 4;
            continue;
          case 100 /* BOX */:
            S[b + (C[pc + 1] as number)] = box(
              K[C[pc + 3] as number] as ClassSym,
              S[b + (C[pc + 2] as number)] as number,
            );
            pc += 4;
            continue;
          case 101 /* UNBOX */:
            {
              const v = S[b + (C[pc + 2] as number)] as Box | null;
              if (v === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              S[b + (C[pc + 1] as number)] = v.v;
              pc += 3;
              continue;
            }
          case 102 /* CONCAT */:
            {
              const spec = K[C[pc + 3] as number] as (string | number)[];
              let r = b + (C[pc + 2] as number);
              let s = "";
              for (const p of spec) {
                if (typeof p === "string") s += p;
                else {
                  const v = S[r++] as Value;
                  if (p === 0) s += v === null ? "null" : (v as JStr).s;
                  else if (p === 1) s += String(v);
                  else if (p === 2) s += String.fromCharCode(v as number);
                  else if (p === 3) s += doubleText(v as number);
                  else s += floatText(v as number);
                }
              }
              fat[sp] = at;
              this.sp = sp;
              if (s.length > 100_000_000) throw new LimitSignal("memoria");
              S[b + (C[pc + 1] as number)] = new JStr(s);
              pc += 4;
              continue;
            }
          case 103 /* STR */:
            {
              const v = S[b + (C[pc + 2] as number)] as Value;
              dst = C[pc + 1] as number;
              if (v === null || v instanceof JStr) {
                S[b + dst] = v;
                pc += 3;
                continue;
              }
              callee = this.virtual((v as Ref).c, strObj);
              ab = b + (C[pc + 2] as number);
              pc += 3;
              break;
            }
          case 104 /* LAMBDA */:
            {
              const p = K[C[pc + 2] as number] as LambdaProto;
              const from = b + (C[pc + 3] as number);
              if (++this.objects > MAX_OBJECTS) throw new LimitSignal("memoria");
              S[b + (C[pc + 1] as number)] = new Obj(p.cls, S.slice(from, from + p.ncaps));
              pc += 4;
              continue;
            }
          case 105 /* SWITCH */:
            {
              const v = S[b + (C[pc + 1] as number)] as Value;
              const t = K[C[pc + 2] as number] as SwitchTable;
              const key =
                t.kind === "int"
                  ? (v as number)
                  : t.kind === "string"
                    ? (v as JStr).s
                    : ((v as Obj).f[enumNameIdx()] as JStr).s;
              pc = t.map.get(key) ?? t.def;
              continue;
            }
          case 106 /* NPE */:
            if (S[b + (C[pc + 1] as number)] === null) {
              fat[sp] = at;
              this.sp = sp;
              throw this.npe(code, at);
            }
            pc += 2;
            continue;
          case 107 /* CLONE */:
            {
              const v = S[b + (C[pc + 2] as number)] as Arr | null;
              if (v === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              this.alloc(v.a.length);
              S[b + (C[pc + 1] as number)] = new Arr(v.t, v.a.slice());
              pc += 3;
              continue;
            }
          case 108 /* FAIL */:
            fat[sp] = at;
            this.sp = sp;
            throw new JavaThrow(K[C[pc + 1] as number] as string);
          case 92 /* CALLS */:
            {
              const m = K[C[pc + 2] as number] as MethodSym;
              const k = m.owner.layout as Rt | undefined;
              if (k === undefined || k.epoch !== epoch) {
                fat[sp] = at;
                fnext[sp] = at;
                this.sp = sp;
                this.initClass(m.owner);
                if (this.sp !== sp) {
                  throw REENTER;
                }
              }
              callee = m.code as Code;
              if (callee === undefined) {
                callee = codeOf(m);
                this.loaded = true;
              }
              dst = C[pc + 1] as number;
              ab = b + (C[pc + 3] as number);
              pc += 4;
              break;
            }
          case 94 /* CALLD */:
            {
              const m = K[C[pc + 2] as number] as MethodSym;
              dst = C[pc + 1] as number;
              ab = b + (C[pc + 3] as number);
              if (S[ab] === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              callee = m.code as Code;
              if (callee === undefined) {
                callee = codeOf(m);
                this.loaded = true;
              }
              pc += 4;
              break;
            }
          case 93 /* CALLV */:
            {
              dst = C[pc + 1] as number;
              ab = b + (C[pc + 3] as number);
              const o = S[ab] as Ref | null;
              if (o === null) {
                fat[sp] = at;
                this.sp = sp;
                throw this.npe(code, at);
              }
              const ic = C[pc + 4] as number;
              if (code.ic[ic] === o.c) callee = (code.icm[ic] as MethodSym).code as Code;
              else {
                const m = K[C[pc + 2] as number] as MethodSym;
                fat[sp] = at;
                this.sp = sp;
                callee = this.virtual(o.c, m);
                code.ic[ic] = o.c;
                code.icm[ic] = callee.m;
              }
              pc += 5;
              break;
            }
          default:
            throw new Error(`instrução ${C[pc]} em ${code.name}`);
        }

        // ---------- Chamada ----------
        const nat = callee.native;
        if (nat !== null) {
          fat[sp] = at;
          this.sp = sp;
          let v: unknown;
          switch (callee.nregs) {
            case 0:
              v = nat();
              break;
            case 1:
              v = nat(S[ab]);
              break;
            case 2:
              v = nat(S[ab], S[ab + 1]);
              break;
            case 3:
              v = nat(S[ab], S[ab + 1], S[ab + 2]);
              break;
            default:
              v = nat(...S.slice(ab, ab + callee.nregs));
          }
          if (v !== undefined) S[b + dst] = v as Value;
          // Um passo só pode copiar um array enorme: contar passos não basta para ceder a vez.
          if (--this.natLeft <= 0) {
            if (fuel > 1 && performance.now() > this.until) {
              this.spare = fuel - 1;
              fuel = 1;
            } else if (this.natEvery < 8) this.natEvery *= 2;
            this.natLeft = this.natEvery;
          }
          continue;
        }
        fat[sp] = at;
        fnext[sp] = pc;
        if (this.loaded) {
          this.loaded = false;
          if (fuel > 1 && performance.now() > this.until) {
            this.spare = fuel - 1;
            fuel = 1;
          }
        }
        if (--fuel <= 0) {
          // Refaz a chamada na próxima fatia.
          fnext[sp] = at;
          this.sp = sp;
          this.fuel = fuel;
          return false;
        }
        if (sp >= MAX_DEPTH) {
          this.sp = sp;
          throw new JavaThrow("java.lang.StackOverflowError");
        }
        sp++;
        code = callee;
        fcode[sp] = code;
        fbase[sp] = ab;
        fdst[sp] = dst;
        b = ab;
        const need = ab + code.nregs + 8;
        while (S.length < need) S.push(null);
        C = code.code;
        K = code.k;
        pc = 0;
      }
    } finally {
      this.fuel = fuel;
    }
  }

  newArray(t: Type, n: number): Arr {
    if (n < 0) throw new JavaThrow("java.lang.NegativeArraySizeException", String(n));
    if (n > 200_000_000) throw new JavaThrow("java.lang.OutOfMemoryError", "Java heap space");
    this.alloc(isPrim(t) ? n : n * 3);
    this.objects++;
    return new Arr(t, newCells(t, n));
  }
  private multi(t: Type, dims: readonly number[], i: number): Arr {
    const elem = (t as { elem: Type }).elem;
    const a = this.newArray(elem, dims[i] as number);
    if (i + 1 < dims.length)
      for (let j = 0; j < a.a.length; j++) (a.a as Value[])[j] = this.multi(elem, dims, i + 1);
    return a;
  }
  /** Método que responde pela chamada, na classe do objeto. */
  virtual(c: ClassSym, m: MethodSym): Code {
    let r = c.vt.get(m.id);
    if (!r) {
      const l = c.layout as Rt | undefined;
      const found = l?.lam && m.isAbstract && m.owner !== core().Object ? l.lam : implOf(c, m);
      if (!found) throw new JavaThrow("java.lang.AbstractMethodError", `${c.bin}.${m.name}`);
      r = found;
      c.vt.set(m.id, r);
    }
    if (r.code === undefined) this.loaded = true;
    return codeOf(r);
  }
}
let epochs = 0;
/** A classe precisa rodar a inicialização antes: a instrução é refeita depois dela. */
const REENTER = new Error("reenter");
const outOfBounds = (i: number, n: number): JavaThrow =>
  new JavaThrow(
    "java.lang.ArrayIndexOutOfBoundsException",
    `Index ${i} out of bounds for length ${n}`,
  );
let toStr: MethodSym | null = null;
const objectToString = (): MethodSym => {
  toStr ??= core().Object.members().methods.get("toString")?.[0] as MethodSym;
  return toStr;
};
let eName = -1;
export const enumNameIdx = (): number => {
  if (eName < 0) {
    rt(core().Enum);
    eName = (core().Enum.fields.get("$name") as VarSym).idx;
  }
  return eName;
};
export { intern, Unsupported };
