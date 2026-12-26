// Geração de código: da árvore já verificada para as instruções da máquina virtual (ops.ts).
import type {
  ArrInit,
  Assign,
  Block,
  Call,
  Case,
  ClassDecl,
  Const,
  EnumConst,
  Expr,
  FieldAcc,
  IncDec,
  Lambda,
  MethodDecl,
  MRef,
  Name,
  NewArr,
  NewE,
  Pattern,
  Stmt,
  SwitchE,
  Try,
} from "./ast";
import { F } from "./ast";
import { Attr, outermost } from "./attr";
import { convPrim, primText } from "./consts";
import { kids, type Node } from "./flow";
import {
  type Code,
  type ExcEntry,
  type LambdaProto,
  type NpeInfo,
  OP,
  type StaticRef,
  type SwitchTable,
} from "./ops";
import { overrides } from "./resolve";
import type { Source } from "./source";
import {
  BOOL,
  boxed,
  CHAR,
  ClassSym,
  classOf,
  core,
  descriptor,
  eqT,
  erasure,
  INT,
  isIntegral,
  isPrim,
  isString,
  isSubtype,
  LONG,
  MethodSym,
  type PrimT,
  show,
  type Type,
  unboxed,
  type VarSym,
  VOID,
} from "./types";
import { classEnv, methodSrc, unitScopeOf } from "./universe";
import { defaultOf, intern, type Value } from "./values";

// =====================================================================================
// Dados de execução de cada classe
// =====================================================================================
export class Rt {
  /** Execução em que os estáticos valem; muda a cada programa. */
  epoch = -1;
  bad = false;
  statics: Value[] = [];
  readonly sfields: VarSym[] = [];
  defaults: Value[] = [];
  outerIdx = -1;
  /** undefined = ainda não gerado; null = não há nada para inicializar. */
  clinit: Code | null | undefined = undefined;
  /** Classe de lambda: o método que ela implementa. */
  lam: MethodSym | null = null;
}
export function rt(c: ClassSym): Rt {
  if (c.layout) return c.layout as Rt;
  c.members();
  const r = new Rt();
  if (c.sup) r.defaults = rt(c.sup.sym).defaults.slice();
  c.layout = r;
  if (c.inner) r.outerIdx = r.defaults.push(null) - 1;
  for (const f of c.caps.values()) f.idx = r.defaults.push(defaultOf(f.type)) - 1;
  for (const f of c.fields.values()) {
    if (f.flags & F.STATIC) f.idx = r.sfields.push(f) - 1;
    else f.idx = r.defaults.push(defaultOf(f.type)) - 1;
  }
  c.nfields = r.defaults.length;
  return r;
}
export function resetStatics(r: Rt): void {
  r.bad = false;
  r.statics = r.sfields.map((f) => {
    if (f.cv === undefined) return defaultOf(f.type);
    return typeof f.cv === "string" ? intern(f.cv) : f.cv;
  });
}

// ---------- Verificação sob demanda da biblioteca ----------
const attrs = new WeakMap<ClassSym, Attr>();
const done = new WeakSet<object>();
/** Quem verificou a classe da pessoa. */
export const setAttr = (c: ClassSym, a: Attr): void => {
  attrs.set(c, a);
};
function attrOf(c: ClassSym): Attr {
  const top = outermost(c);
  let a = attrs.get(top);
  if (!a) {
    a = new Attr(unitScopeOf(top), unitScopeOf(top).log);
    attrs.set(top, a);
  }
  return a;
}
const checkLib = (c: ClassSym): void => {
  const log = unitScopeOf(c).log;
  const d = log.diags[0];
  if (d) throw new Error(`biblioteca: ${d.src.file}:${d.src.line(d.pos)}: ${d.original}`);
};
/** Classes da pessoa já chegam verificadas; da biblioteca, só o que for usado. */
function ensure(c: ClassSym, key: object, run: (a: Attr) => void): void {
  if (done.has(key) || (!autoSrc(key) && (!c.lib || c.local))) return;
  done.add(key);
  run(attrOf(c));
  if (c.lib) checkLib(c);
}
/** Método que o próprio motor escreveu e já verificou: verificar de novo trocaria as variáveis. */
export const checked = (m: MethodSym): void => {
  done.add(m);
};
const autoSrc = (k: object): boolean => k instanceof MethodSym && k.auto === "accessor" && !!k.decl;

// =====================================================================================
// Gerador
// =====================================================================================
class Label {
  pc = -1;
  readonly refs: number[] = [];
}
interface Guard {
  start: number;
  segs: [number, number][];
}
interface Ctx {
  kind: "loop" | "switch" | "label" | "swexpr" | "try";
  label?: string;
  brk?: Label;
  cont?: Label;
  /** `switch` de expressão: onde fica o valor. */
  dst?: number;
  type?: Type;
  fin?: () => void;
  guard?: Guard;
}

const OPS: Record<string, Record<string, number>> = {
  int: {
    "+": OP.IADD,
    "-": OP.ISUB,
    "*": OP.IMUL,
    "/": OP.IDIV,
    "%": OP.IREM,
    "&": OP.IAND,
    "|": OP.IOR,
    "^": OP.IXOR,
    "<<": OP.ISHL,
    ">>": OP.ISHR,
    ">>>": OP.IUSHR,
  },
  long: {
    "+": OP.LADD,
    "-": OP.LSUB,
    "*": OP.LMUL,
    "/": OP.LDIV,
    "%": OP.LREM,
    "&": OP.LAND,
    "|": OP.LOR,
    "^": OP.LXOR,
    "<<": OP.LSHL,
    ">>": OP.LSHR,
    ">>>": OP.LUSHR,
  },
  double: { "+": OP.DADD, "-": OP.DSUB, "*": OP.DMUL, "/": OP.DDIV, "%": OP.DREM },
  float: { "+": OP.FADD, "-": OP.FSUB, "*": OP.FMUL, "/": OP.FDIV, "%": OP.FREM },
  boolean: { "&": OP.BAND, "|": OP.BOR, "^": OP.BXOR },
};
const CMP: Record<string, number> = {
  "<": OP.LT,
  "<=": OP.LE,
  ">": OP.GT,
  ">=": OP.GE,
  "==": OP.EQ,
  "!=": OP.NE,
};
const JCMP: Record<string, [number, number]> = {
  // [salta se verdadeiro, salta se falso]; NaN exige a versão "não".
  "<": [OP.JLT, OP.JNLT],
  "<=": [OP.JLE, OP.JNLE],
  ">": [OP.JGT, OP.JNGT],
  ">=": [OP.JGE, OP.JNGE],
  "==": [OP.JEQ, OP.JNE],
  "!=": [OP.JNE, OP.JEQ],
};
const JCMPI: Record<string, [number, number]> = {
  "<": [OP.JLTI, OP.JGEI],
  "<=": [OP.JLEI, OP.JGTI],
  ">": [OP.JGTI, OP.JLEI],
  ">=": [OP.JGEI, OP.JLTI],
  "==": [OP.JEQI, OP.JNEI],
  "!=": [OP.JNEI, OP.JEQI],
};
const stripE = (e: Expr): Expr => {
  let x = e;
  while (x.k === "Paren") x = x.e;
  return x;
};
/** O trecho altera alguma variável local? (Então o operando da esquerda precisa ser copiado.) */
function mutates(e: Expr): boolean {
  switch (e.k) {
    case "Assign":
    case "IncDec":
    case "Switch":
      return true;
    case "Lit":
    case "Name":
    case "This":
    case "Lambda":
    case "MRef":
    case "ClassLit":
    case "Super":
      return false;
    case "Field":
      return mutates(e.obj);
    case "Index":
      return mutates(e.arr) || mutates(e.idx);
    case "Call":
      return (e.obj !== undefined && mutates(e.obj)) || e.args.some(mutates);
    case "New":
      return e.args.some(mutates);
    case "NewArr":
      return e.dims.some(mutates) || (e.init?.elems.some(mutates) ?? false);
    case "ArrInit":
      return e.elems.some(mutates);
    case "Unary":
    case "Paren":
    case "Cast":
      return mutates(e.e);
    case "InstOf":
      return true;
    case "Binary":
      return mutates(e.l) || mutates(e.r);
    case "Cond":
      return mutates(e.c) || mutates(e.a) || mutates(e.b);
  }
}
const extName = (t0: Type): string => {
  const t = erasure(t0);
  if (t.tag === "array") return `${extName(t.elem)}[]`;
  if (t.tag !== "class") return show(t);
  const c = core();
  return t.sym === c.Object || t.sym === c.String ? t.sym.name : t.sym.bin;
};
/** `Classe.metodo(Tipo, Tipo)` como a JVM escreve. */
export const extSig = (m: MethodSym, site?: Type): string => {
  const own = m.owner === core().Object || !site || site.tag === "array" ? m.owner.type : site;
  return `${extName(own)}.${m.name}(${m.params.map(extName).join(", ")})`;
};

/** `new String(...)` e `new Integer(...)`: na biblioteca, quem cria é um método `static`. */
function factoryOf(k: MethodSym): MethodSym | null {
  if (!k.owner.lib) return null;
  const list = k.owner.members().methods.get("$new");
  return (
    list?.find(
      (m) =>
        m.params.length === k.params.length &&
        m.params.every((t, i) => eqT(t, k.params[i] as Type)),
    ) ?? null
  );
}
let lambdaCount = new WeakMap<ClassSym, number>();
let lambdaNumber = new WeakMap<ClassSym, Map<Node, number>>();
/** O `javac` numera as lambdas na ordem do arquivo, e as de dentro vêm antes da de fora. */
function numberLambdas(c: ClassSym): Map<Node, number> {
  const out = new Map<Node, number>();
  const visit = (n: Node | undefined): void => {
    if (!n || n.k === "ClassDecl") return;
    const ks = n.k === "For" ? [...n.init, n.c, ...n.upd, n.body] : kids(n);
    for (const k of ks) visit(k);
    if (n.k === "Lambda" || (n.k === "MRef" && becomesLambda(n))) out.set(n, out.size);
  };
  for (const k of c.decl?.consts ?? []) for (const a of k.args) visit(a);
  for (const m of c.decl?.members ?? [])
    if (m.k === "FieldDecl") visit(m.init);
    else if (m.k !== "ClassDecl") visit(m.body);
  return out;
}
/** Referências que o `javac` transforma em lambda; as outras não aparecem no stack trace. */
const becomesLambda = (e: MRef): boolean =>
  e.mode === "newarr" ||
  e.mode === "super" ||
  e.va === true ||
  (e.mode === "new" && e.sym !== undefined && (e.sym.owner.inner || e.sym.owner.local));
export const resetLambdaNames = (): void => {
  lambdaCount = new WeakMap();
  lambdaNumber = new WeakMap();
};

export class Gen {
  private code: number[] = [];
  private k: unknown[] = [];
  private readonly kIndex = new Map<unknown, number>();
  private top = 0;
  private max = 0;
  private readonly regs = new Map<VarSym, number>();
  private readonly exc: ExcEntry[] = [];
  private readonly lines: number[] = [];
  private readonly npe = new Map<number, NpeInfo>();
  private ics = 0;
  private lastLine = -1;
  private ctxs: Ctx[] = [];
  private retType: Type = VOID;
  private thisReg = -1;
  /** Lambda: variáveis capturadas, na ordem dos campos do objeto da lambda. */
  private readonly caps: (VarSym | "this")[] = [];
  private isLambda = false;
  /** Próxima variável local da JVM, para o nome `<localN>` nas mensagens de referência nula. */
  private slot = 0;

  constructor(
    readonly cls: ClassSym,
    private src: Source,
    private readonly attr: Attr,
    private readonly name: string,
  ) {}

  finish(m: MethodSym | null): Code {
    return {
      name: this.name,
      cls: this.cls,
      src: this.src,
      code: Int32Array.from(this.code),
      k: this.k,
      nregs: this.max + 2,
      exc: this.exc,
      lines: this.lines,
      npe: this.npe,
      ics: this.ics,
      ic: new Array<ClassSym | null>(this.ics).fill(null),
      icm: new Array<MethodSym | null>(this.ics).fill(null),
      m,
      native: null,
      hidden: this.src.isLib || this.name.includes(".::"),
    };
  }

  // ---------- Básico ----------
  private emit(...xs: number[]): number {
    const pc = this.code.length;
    for (const x of xs) this.code.push(x);
    return pc;
  }
  private tmp(): number {
    const r = this.top++;
    if (this.top > this.max) this.max = this.top;
    return r;
  }
  private kon(v: unknown): number {
    const key = Object.is(v, -0) ? "-0" : typeof v === "number" ? `n${v}` : v;
    const f = this.kIndex.get(key);
    if (f !== undefined) return f;
    const i = this.k.push(v) - 1;
    this.kIndex.set(key, i);
    return i;
  }
  private mark(pos: number): void {
    const l = this.src.line(pos);
    if (l === this.lastLine) return;
    this.lastLine = l;
    this.lines.push(this.code.length, l);
  }
  private place(l: Label): void {
    l.pc = this.code.length;
    for (const r of l.refs) this.code[r] = l.pc;
  }
  private ref(l: Label): number {
    // Chamado logo antes de escrever o destino: devolve o valor provisório.
    return l.pc;
  }
  private jmp(l: Label): void {
    if (l.pc >= 0) {
      this.emit(OP.LOOP, l.pc);
      return;
    }
    this.emit(OP.JMP, this.ref(l));
    l.refs.push(this.code.length - 1);
  }
  private jop(l: Label, ...xs: number[]): void {
    this.emit(...xs, this.ref(l));
    l.refs.push(this.code.length - 1);
  }
  private note(act: string, e: Expr | null, local = false): void {
    this.npe.set(this.code.length, { act, e, slot: local ? this.slot : -1 });
  }

  // ---------- Variáveis ----------
  private bind(v: VarSym): number {
    this.slot +=
      v.type.tag === "prim" && (v.type.name === "long" || v.type.name === "double") ? 2 : 1;
    const r = this.tmp();
    this.regs.set(v, r);
    return r;
  }
  /** Registrador da variável, ou -1 quando ela precisa ser lida de outro lugar. */
  private regOf(v: VarSym): number {
    return this.regs.get(v) ?? -1;
  }
  private readVar(v: VarSym, dst?: number): number {
    const r = this.regOf(v);
    if (r >= 0) {
      if (dst === undefined) return r;
      if (r !== dst) this.emit(OP.MOV, dst, r);
      return dst;
    }
    const d = dst ?? this.tmp();
    const f = this.capField(v);
    if (f) {
      const save = this.top;
      this.emit(OP.GETF, d, this.self(), f.idx);
      this.top = save;
      return d;
    }
    if (this.isLambda) {
      this.emit(OP.GETF, d, 0, this.capture(v));
      return d;
    }
    throw new Error(`variável sem registrador: ${v.name} em ${this.name}`);
  }
  /** A variável foi capturada pela classe local em que este código está. */
  private capField(v: VarSym): VarSym | null {
    const f = this.cls.caps.get(v);
    if (!f) return null;
    rt(this.cls);
    return f;
  }
  private capture(v: VarSym | "this"): number {
    const i = this.caps.indexOf(v);
    return i >= 0 ? i : this.caps.push(v) - 1;
  }
  /** Registrador com `this`. */
  private self(): number {
    if (this.thisReg >= 0) return this.thisReg;
    if (!this.isLambda) throw new Error(`sem this em ${this.name}`);
    const d = this.tmp();
    this.emit(OP.GETF, d, 0, this.capture("this"));
    return d;
  }
  /** Objeto da classe `c` (ou subclasse) que envolve este código. */
  private outerThis(c: ClassSym, dst?: number): number {
    let r = this.self();
    let cur = this.cls;
    if (cur.isSubclassOf(c)) {
      if (dst === undefined) return r;
      this.emit(OP.MOV, dst, r);
      return dst;
    }
    const d = dst ?? this.tmp();
    while (!cur.isSubclassOf(c)) {
      const i = rt(cur).outerIdx;
      if (i < 0 || !cur.outer)
        throw new Error(`sem objeto externo: ${c.name} a partir de ${this.cls.name}`);
      this.emit(OP.GETF, d, r, i);
      r = d;
      cur = cur.outer;
    }
    return d;
  }

  // ---------- Conversões ----------
  private toConst(v: Const, dst?: number): number {
    const d = dst ?? this.tmp();
    if (typeof v === "number" && (v | 0) === v && !Object.is(v, -0)) this.emit(OP.LDI, d, v);
    else this.emit(OP.LDK, d, this.kon(typeof v === "string" ? intern(v) : v));
    return d;
  }
  /** Primitivo → primitivo. */
  private prim(r: number, from: PrimT, to: PrimT, dst?: number): number {
    const steps: number[] = [];
    const f = from.name;
    const t = to.name;
    const fl = f === "double" || f === "float";
    if (f !== t && f !== "boolean") {
      if (t === "long") {
        if (fl) steps.push(OP.D2L);
      } else if (t === "double") {
        if (f === "long") steps.push(OP.L2D);
      } else if (t === "float") {
        steps.push(f === "long" ? OP.L2F : OP.D2F);
      } else {
        if (f === "long") steps.push(OP.L2I);
        else if (fl) steps.push(OP.D2I);
        if (t === "byte") steps.push(OP.I2B);
        else if (t === "short" && f !== "byte") steps.push(OP.I2S);
        else if (t === "char") steps.push(OP.I2C);
      }
    }
    if (steps.length === 0) {
      if (dst === undefined || dst === r) return r;
      this.emit(OP.MOV, dst, r);
      return dst;
    }
    const d = dst ?? this.tmp();
    let s = r;
    for (const o of steps) {
      this.emit(o, d, s);
      s = d;
    }
    return d;
  }
  private cast(r: number, t: Type, dst?: number): number {
    const d = dst ?? this.tmp();
    this.emit(OP.CAST, d, r, this.kon(this.typeKey(t)));
    return d;
  }
  private readonly tkeys: Type[] = [];
  private typeKey(t0: Type): Type {
    const t = erasure(t0);
    const f = this.tkeys.find((x) => eqT(x, t));
    if (f) return f;
    this.tkeys.push(t);
    return t;
  }
  /** Valor em `r`, do tipo `from` (apagado: `ef`), para o tipo `to`. */
  private conv(
    r: number,
    from: Type,
    ef: Type,
    to: Type,
    dst?: number,
    e: Expr | null = null,
  ): number {
    if (to === VOID || from.tag === "null" || from.tag === "err") return this.move(r, dst);
    if (from.tag === "prim") {
      if (to.tag === "prim") return this.prim(r, from, to, dst);
      const u = unboxed(to);
      const p = u ?? from;
      const save = this.top;
      const s = u && u !== from ? this.prim(r, from, u) : r;
      this.top = save;
      const d = dst ?? this.tmp();
      this.emit(OP.BOX, d, s, this.kon(classOf(boxed(p))));
      return d;
    }
    if (to.tag === "prim") {
      let w = unboxed(from);
      let s = r;
      const d = dst ?? this.tmp();
      if (!w) {
        // `(int) objeto`: confere o wrapper antes.
        w = to;
        this.emit(OP.CAST, d, s, this.kon(this.typeKey(boxed(to))));
        s = d;
      } else if (!isSubtype(ef, boxed(w))) {
        this.emit(OP.CAST, d, s, this.kon(this.typeKey(boxed(w))));
        s = d;
      }
      this.note(`Cannot invoke "${extName(boxed(w))}.${w.name}Value()"`, e);
      this.emit(OP.UNBOX, d, s);
      return this.prim(d, w, to, d);
    }
    const et = erasure(to);
    if (!isSubtype(ef, et) && !(et.tag === "class" && et.sym === core().Object))
      return this.cast(r, to, dst);
    return this.move(r, dst);
  }
  private move(r: number, dst?: number): number {
    if (dst === undefined || dst === r) return r;
    this.emit(OP.MOV, dst, r);
    return dst;
  }
  /** Tipo que a JVM conhece para a expressão, antes do `checkcast` escondido. */
  private etype(e0: Expr): Type {
    const e = stripE(e0);
    const t = e.type ?? core().Object.type;
    switch (e.k) {
      case "Call":
        if (!e.sym || e.name === "getClass") return erasure(t);
        if (e.name === "clone" && e.site?.tag === "array") return erasure(t);
        return erasure(e.sym.ret);
      case "Name":
        return e.sym ? erasure(e.sym.type) : erasure(t);
      case "Field":
        return e.sym ? erasure(e.sym.type) : erasure(t);
      case "Index": {
        const a = this.etype(e.arr);
        return a.tag === "array" ? a.elem : erasure(t);
      }
      case "Assign":
        return e.op === "=" ? this.etype(e.l) : erasure(t);
      default:
        return erasure(t);
    }
  }

  // ---------- Expressões ----------
  /** Avalia `e` convertido para `to`. Só escreve em `dst` no último passo. */
  as(e0: Expr, to: Type, dst?: number): number {
    const e = stripE(e0);
    const from = e.type ?? core().Object.type;
    if (e.cv !== undefined) return this.constAs(e.cv, from, to, dst);
    if (e.k === "Lambda" || e.k === "MRef" || e.k === "ArrInit") {
      if (e.k === "ArrInit") return this.arrInit(e, to, dst);
      return this.val(e, dst);
    }
    if (from.tag === "prim" && to.tag === "prim" && (from === to || to === VOID))
      return this.val(e, dst);
    if (from.tag !== "prim" && to.tag !== "prim") {
      const ef = this.etype(e);
      const et = erasure(to);
      if (
        from.tag === "null" ||
        isSubtype(ef, et) ||
        (et.tag === "class" && et.sym === core().Object)
      )
        return this.val(e, dst);
      const save = this.top;
      const r = this.val(e);
      this.top = save;
      return this.cast(r, to, dst);
    }
    const d = dst ?? this.tmp();
    const save = this.top;
    const r = this.val(e);
    this.conv(r, from, this.etype(e), to, d, e);
    this.top = save;
    return d;
  }
  private constAs(v: Const, from: Type, to: Type, dst?: number): number {
    if (from.tag === "prim") {
      const target = to.tag === "prim" ? to : unboxed(to);
      const d = dst ?? this.tmp();
      const x = target && target !== from && target !== VOID ? convConst(v, from, target) : v;
      if (to.tag === "prim") return this.toConst(x, d);
      const save = this.top;
      const r = this.toConst(x);
      this.emit(OP.BOX, d, r, this.kon(classOf(boxed(target ?? from))));
      this.top = save;
      return d;
    }
    return this.toConst(v, dst);
  }
  /** Avalia no tipo da própria expressão. */
  val(e: Expr, dst?: number): number {
    if (e.cv !== undefined) return this.toConst(e.cv, dst);
    switch (e.k) {
      case "Paren":
        return this.val(e.e, dst);
      case "Lit": {
        const d = dst ?? this.tmp();
        this.emit(OP.LDK, d, this.kon(null));
        return d;
      }
      case "Name":
        return this.nameE(e, dst);
      case "Field":
        return this.fieldE(e, dst);
      case "Index": {
        const d = dst ?? this.tmp();
        const save = this.top;
        const a = this.left(e.arr, [e.idx]);
        const i = this.as(e.idx, INT);
        this.note(this.arrAct("load", e.arr), e.arr);
        this.emit(OP.ALOAD, d, a, i);
        this.top = save;
        return d;
      }
      case "Call":
        return this.call(e, dst);
      case "New":
        return this.newE(e, dst);
      case "NewArr":
        return this.newArr(e, dst);
      case "ArrInit":
        return this.arrInit(e, e.type as Type, dst);
      case "Unary":
        return this.unary(e, dst);
      case "IncDec":
        return this.incDec(e, true, dst);
      case "Binary":
        return this.binary(e, dst);
      case "Assign":
        return this.assign(e, dst);
      case "Cond": {
        const d = dst ?? this.tmp();
        const save = this.top;
        const no = new Label();
        const end = new Label();
        const t = e.type as Type;
        // As variáveis de padrão da condição continuam reservadas nos dois lados.
        this.jump(e.c, false, no);
        this.as(e.a, t, d);
        this.jmp(end);
        this.place(no);
        this.as(e.b, t, d);
        this.top = save;
        this.place(end);
        return d;
      }
      case "InstOf":
        return this.bool(e, dst);
      case "Cast": {
        const t = e.tt as Type;
        const x = stripE(e.e);
        if (x.k === "Lambda" || x.k === "MRef") return this.val(x, dst);
        const from = x.type as Type;
        if (t.tag !== "prim" && from.tag !== "prim") {
          if (isSubtype(this.etype(x), erasure(t))) return this.val(x, dst);
          const d = dst ?? this.tmp();
          const save = this.top;
          const r = this.val(x);
          this.cast(r, t, d);
          this.top = save;
          return d;
        }
        return this.as(x, t, dst);
      }
      case "Lambda":
        return this.lambda(e, dst);
      case "MRef":
        return this.mref(e, dst);
      case "Switch":
        return this.switchE(e, dst);
      case "This": {
        if (e.cls) return this.outerThis(e.cls, dst);
        return this.move(this.self(), dst);
      }
      case "Super":
        return this.move(this.self(), dst);
      case "ClassLit": {
        const d = dst ?? this.tmp();
        this.emit(OP.LDK, d, this.kon(new ClassRef(e.tt as Type)));
        return d;
      }
    }
  }
  private arrAct(what: "load" | "store", arr: Expr): string {
    const t = this.etype(arr);
    const n =
      t.tag === "array" && isPrim(t.elem)
        ? t.elem.name === "boolean" || t.elem.name === "byte"
          ? "byte/boolean"
          : t.elem.name
        : "object";
    return what === "load" ? `Cannot load from ${n} array` : `Cannot store to ${n} array`;
  }
  /** Operando da esquerda: copia a local quando o da direita pode alterá-la. */
  private left(e: Expr, others: Expr[], to?: Type): number {
    const r = to ? this.as(e, to) : this.val(e);
    const x = stripE(e);
    if (x.k === "Name" && x.sym && this.regs.get(x.sym) === r && others.some(mutates)) {
      const d = this.tmp();
      this.emit(OP.MOV, d, r);
      return d;
    }
    return r;
  }
  private nameE(e: Name, dst?: number): number {
    const v = e.sym as VarSym;
    if (v.kind !== "field") return this.readVar(v, dst);
    if (v.flags & F.STATIC) return this.getStatic(v, dst);
    const d = dst ?? this.tmp();
    const save = this.top;
    const o = this.outerThis(e.recv ?? (v.owner as ClassSym));
    this.fieldIdx(v);
    this.emit(OP.GETF, d, o, v.idx);
    this.top = save;
    return d;
  }
  private fieldIdx(v: VarSym): void {
    if (v.owner) rt(v.owner);
  }
  private staticRef(v: VarSym): number {
    const c = v.owner as ClassSym;
    rt(c);
    for (const x of this.k)
      if (x instanceof SRef && x.cls === c && x.idx === v.idx) return this.kon(x);
    return this.kon(new SRef(c, v.idx));
  }
  private getStatic(v: VarSym, dst?: number): number {
    const d = dst ?? this.tmp();
    this.emit(OP.GETS, d, this.staticRef(v));
    return d;
  }
  private isTypeQual(o: Expr): boolean {
    return (o.k === "Name" || o.k === "Field") && o.cls !== undefined;
  }
  private fieldE(e: FieldAcc, dst?: number): number {
    if (e.len) {
      const d = dst ?? this.tmp();
      const save = this.top;
      const a = this.val(e.obj);
      this.note("Cannot read the array length", e.obj);
      this.emit(OP.ALEN, d, a);
      this.top = save;
      return d;
    }
    const v = e.sym as VarSym;
    if (v.flags & F.STATIC) {
      if (!this.isTypeQual(e.obj)) {
        const save = this.top;
        this.val(e.obj);
        this.top = save;
      }
      return this.getStatic(v, dst);
    }
    const d = dst ?? this.tmp();
    const save = this.top;
    const o = this.recv(e.obj, v.owner as ClassSym);
    this.fieldIdx(v);
    this.note(`Cannot read field "${v.name}"`, e.obj);
    this.emit(OP.GETF, d, o, v.idx);
    this.top = save;
    return d;
  }
  /** Objeto que recebe o acesso, com o `checkcast` se o tipo apagado não basta. */
  private recv(e: Expr, owner: ClassSym, dst?: number): number {
    const t = e.type as Type;
    if (t.tag === "array") return this.val(e, dst);
    const want = classOf(erasure(t));
    if (want?.isSubclassOf(owner)) return this.as(e, erasure(t), dst);
    return this.as(e, owner.type, dst);
  }

  // ---------- Operadores ----------
  private unary(e: Extract<Expr, { k: "Unary" }>, dst?: number): number {
    if (e.op === "!") return this.bool(e, dst);
    const t = e.type as PrimT;
    if (e.op === "+") return this.as(e.e, t, dst);
    const d = dst ?? this.tmp();
    const save = this.top;
    const r = this.as(e.e, t);
    const op =
      e.op === "~"
        ? t === LONG
          ? OP.LNOT
          : OP.INOT
        : t === LONG
          ? OP.LNEG
          : t === INT
            ? OP.INEG
            : OP.DNEG;
    this.emit(op, d, r);
    this.top = save;
    return d;
  }
  /** Valor boolean a partir de saltos. */
  private bool(e: Expr, dst?: number): number {
    const d = dst ?? this.tmp();
    const save = this.top;
    const no = new Label();
    const end = new Label();
    this.jump(e, false, no);
    this.emit(OP.LDK, d, this.kon(true));
    this.jmp(end);
    this.place(no);
    this.emit(OP.LDK, d, this.kon(false));
    this.place(end);
    this.top = save;
    return d;
  }
  private arith(op: string, ot: PrimT, d: number, a: number, b: number): void {
    const o = OPS[ot.name]?.[op];
    if (o === undefined) throw new Error(`operador ${op} em ${ot.name}`);
    this.emit(o, d, a, b);
  }
  private binary(e: Extract<Expr, { k: "Binary" }>, dst?: number): number {
    const { op } = e;
    const ot = e.ot as Type;
    if (op === "&&" || op === "||") return this.bool(e, dst);
    if (op === "+" && ot.tag !== "prim") return this.concat(e, dst);
    const d = dst ?? this.tmp();
    const save = this.top;
    if (CMP[op] !== undefined) {
      const [a, b] = this.operands(e);
      this.emit(CMP[op] as number, d, a, b);
      this.top = save;
      return d;
    }
    const pt = ot as PrimT;
    const shift = op === "<<" || op === ">>" || op === ">>>";
    const a = this.left(e.l, [e.r], pt);
    if (pt === INT && (op === "+" || op === "-") && typeof e.r.cv === "number") {
      this.emit(OP.IADDI, d, a, op === "+" ? e.r.cv : -e.r.cv | 0);
      this.top = save;
      return d;
    }
    const b = shift ? this.as(e.r, INT) : this.as(e.r, pt);
    this.arith(op, pt, d, a, b);
    this.top = save;
    return d;
  }
  private operands(e: Extract<Expr, { k: "Binary" }>): [number, number] {
    const ot = e.ot as Type;
    if (ot.tag === "prim") return [this.left(e.l, [e.r], ot), this.as(e.r, ot)];
    // Referências: sem conversão, a não ser embrulhar um primitivo comparado com Object.
    const one = (x: Expr, l: boolean): number =>
      x.type?.tag === "prim" ? this.as(x, boxed(x.type)) : l ? this.left(x, [e.r]) : this.val(x);
    return [one(e.l, true), one(e.r, false)];
  }
  /** Salta para `to` se `e` valer `when`; senão, segue. */
  private jump(e0: Expr, when: boolean, to: Label): void {
    const e = stripE(e0);
    if (typeof e.cv === "boolean") {
      if (e.cv === when) this.jmp(to);
      return;
    }
    const save = this.top;
    if (e.k === "Unary" && e.op === "!") {
      this.jump(e.e, !when, to);
      return;
    }
    if (e.k === "Binary") {
      if (e.op === "&&" || e.op === "||") {
        const and = e.op === "&&";
        if (and !== when) {
          this.jump(e.l, when, to);
          this.jump(e.r, when, to);
        } else {
          const skip = new Label();
          this.jump(e.l, !when, skip);
          this.jump(e.r, when, to);
          this.place(skip);
        }
        return;
      }
      const j = JCMP[e.op];
      if (j) {
        const nul = (x: Expr): boolean => stripE(x).type?.tag === "null";
        if (nul(e.r) || nul(e.l)) {
          const r = this.val(nul(e.r) ? e.l : e.r);
          this.jop(to, (e.op === "==") === when ? OP.JNULL : OP.JNNULL, r);
          this.top = save;
          return;
        }
        const ot = e.ot as Type;
        const cv = e.r.cv;
        if (ot === INT && typeof cv === "number") {
          const a = this.as(e.l, INT);
          const i = JCMPI[e.op] as [number, number];
          this.jop(to, i[when ? 0 : 1], a, cv);
          this.top = save;
          return;
        }
        const [a, b] = this.operands(e);
        this.jop(to, j[when ? 0 : 1], a, b);
        this.top = save;
        return;
      }
    }
    if (e.k === "InstOf") {
      const r = this.val(e.e);
      if (e.pat) {
        const no = when ? new Label() : to;
        this.pattern(e.pat, r, e.e.type as Type, no, false);
        if (when) {
          this.jmp(to);
          this.place(no);
        }
      } else {
        const t = this.tmp();
        this.emit(OP.INSTOF, t, r, this.kon(this.typeKey(e.tt as Type)));
        this.jop(to, when ? OP.JT : OP.JF, t);
        this.top = save;
      }
      return;
    }
    const r = this.as(e, BOOL);
    this.jop(to, when ? OP.JT : OP.JF, r);
    this.top = save;
  }
  /**
   * Testa o padrão contra o registrador; em caso de falha salta para `no`. As variáveis ficam em
   * registradores que continuam reservados depois.
   */
  private pattern(p: Pattern, r: number, st: Type, no: Label, total: boolean): void {
    const t = p.tt as Type;
    if (p.k === "TypePat") {
      if (st.tag === "prim" || t.tag === "prim") {
        if (p.sym) this.conv(r, st, erasure(st), t, this.bindAt(p.sym));
        return;
      }
      if (!total) {
        const x = this.tmp();
        this.emit(OP.INSTOF, x, r, this.kon(this.typeKey(t)));
        this.jop(no, OP.JF, x);
      }
      if (p.sym) this.emit(OP.MOV, this.bindAt(p.sym), r);
      return;
    }
    const x = this.tmp();
    this.emit(OP.INSTOF, x, r, this.kon(this.typeKey(t)));
    this.jop(no, OP.JF, x);
    const c = p.cls as ClassSym;
    for (const [i, s] of p.subs.entries()) {
      const f = c.comps[i] as VarSym;
      const ct = (p.comps ?? [])[i] ?? f.type;
      const v = this.tmp();
      const acc = c.methods.get(f.name)?.find((m) => m.params.length === 0) as MethodSym;
      const a = this.tmp();
      this.emit(OP.MOV, a, r);
      this.note("", null);
      this.emit(OP.CALLD, v, this.kon(acc), a);
      const tot =
        s.k === "TypePat" && (isPrim(ct) || isSubtype(erasure(ct), erasure(s.tt as Type)));
      this.pattern(s, v, ct, no, tot);
    }
  }
  private bindAt(v: VarSym): number {
    return this.regs.get(v) ?? this.bind(v);
  }

  // ---------- Texto ----------
  private concat(e: Extract<Expr, { k: "Binary" }>, dst?: number): number {
    const parts: Expr[] = [];
    let x: Expr = e;
    const right: Expr[] = [];
    while (true) {
      const y = stripE(x);
      if (y.k === "Binary" && y.op === "+" && y.ot && y.ot.tag !== "prim" && y.cv === undefined) {
        right.push(y.r);
        x = y.l;
      } else break;
    }
    parts.push(x, ...right.reverse());
    return this.concatParts(parts, dst);
  }
  private concatParts(parts: readonly Expr[], dst?: number): number {
    const d = dst ?? this.tmp();
    const save = this.top;
    const spec: (string | number)[] = [];
    const base = this.top;
    for (const p of parts) {
      if (p.cv !== undefined && p.type) {
        const s = typeof p.cv === "string" ? p.cv : primText(p.cv, (p.type as PrimT).name);
        const last = spec[spec.length - 1];
        if (typeof last === "string") spec[spec.length - 1] = last + s;
        else spec.push(s);
        continue;
      }
      const r = this.tmp();
      const t = p.type as Type;
      if (t.tag === "prim") this.val(p, r);
      else this.as(p, t, r);
      spec.push(this.textKind(t, r));
    }
    this.emit(OP.CONCAT, d, base, this.kon(spec));
    this.top = save;
    return d;
  }
  /** Prepara o registrador para virar texto e devolve o código da conversão. */
  private textKind(t: Type, r: number): number {
    if (t.tag === "prim")
      return t.name === "char" ? 2 : t.name === "double" ? 3 : t.name === "float" ? 4 : 1;
    if (!isString(t)) this.emit(OP.STR, r, r);
    return 0;
  }

  // ---------- Atribuição ----------
  private assign(e: Assign, dst?: number, need = true): number {
    const l = stripE(e.l);
    const t = l.type as Type;
    if (e.op === "=") {
      if (l.k === "Name" && l.sym && l.sym.kind !== "field") {
        const r = this.regs.get(l.sym);
        if (r === undefined) throw new Error(`atribuição a ${l.name}`);
        this.as(e.r, l.sym.type, r);
        return this.move(r, dst);
      }
      const d = dst ?? this.tmp();
      const save = this.top;
      const put = this.place1(l, [e.r]);
      const v = this.as(e.r, put.type);
      put.store(v);
      if (need) this.move(v, d);
      this.top = save;
      return d;
    }
    const ot = e.ot as Type;
    const local =
      l.k === "Name" && l.sym && l.sym.kind !== "field" ? this.regs.get(l.sym) : undefined;
    const isInt = ot === INT && t === INT;
    if (local !== undefined) {
      const save = this.top;
      if (isInt && (e.op === "+" || e.op === "-") && typeof e.r.cv === "number") {
        this.emit(OP.IADDI, local, local, e.op === "+" ? e.r.cv : -e.r.cv | 0);
        return this.move(local, dst);
      }
      this.combine(e, local, t, ot, local, mutates(e.r));
      this.top = save;
      return this.move(local, dst);
    }
    const d = dst ?? this.tmp();
    const save = this.top;
    const p = this.place1(l, [e.r]);
    const cur = p.load();
    const v = this.tmp();
    this.combine(e, cur, t, ot, v, false);
    p.store(v);
    if (need) this.move(v, d);
    this.top = save;
    return d;
  }
  /** `v = (T) (atual op direita)` */
  private combine(e: Assign, cur0: number, t: Type, ot: Type, v: number, copy: boolean): void {
    let cur = cur0;
    if (copy) {
      cur = this.tmp();
      this.emit(OP.MOV, cur, cur0);
    }
    if (ot.tag !== "prim") {
      const base = this.tmp();
      this.emit(OP.MOV, base, cur);
      const spec: (string | number)[] = [this.textKind(t, base)];
      if (e.r.cv !== undefined && e.r.type)
        spec.push(typeof e.r.cv === "string" ? e.r.cv : primText(e.r.cv, (e.r.type as PrimT).name));
      else {
        const r = this.tmp();
        const rt0 = e.r.type as Type;
        if (rt0.tag === "prim") this.val(e.r, r);
        else this.as(e.r, rt0, r);
        spec.push(this.textKind(rt0, r));
      }
      this.emit(OP.CONCAT, v, base, this.kon(spec));
      return;
    }
    const shift = e.op === "<<" || e.op === ">>" || e.op === ">>>";
    const a = this.conv(cur, t, erasure(t), ot, undefined, e.l);
    const b = this.as(e.r, shift ? INT : ot);
    const u = (t.tag === "prim" ? t : unboxed(t)) as PrimT;
    if (u === ot && t.tag === "prim") {
      this.arith(e.op, ot, v, a, b);
      return;
    }
    const x = this.tmp();
    this.arith(e.op, ot, x, a, b);
    const y = this.prim(x, ot, u);
    this.conv(y, u, u, t, v);
  }
  /** Lugar que pode ser lido e escrito, avaliando o objeto e o índice uma vez só. */
  private place1(
    l: Expr,
    others: Expr[],
  ): { type: Type; load: () => number; store: (r: number) => void } {
    if (l.k === "Index") {
      const a = this.left(l.arr, [l.idx, ...others]);
      const i = this.left(l.idx, others, INT);
      const at = l.arr.type;
      const et = at?.tag === "array" ? at.elem : (l.type as Type);
      const real = this.etype(l.arr);
      const refs = real.tag === "array" && real.elem.tag !== "prim";
      return {
        type: et,
        load: () => {
          const d = this.tmp();
          this.note(this.arrAct("load", l.arr), l.arr);
          this.emit(OP.ALOAD, d, a, i);
          return d;
        },
        store: (r) => {
          this.note(this.arrAct("store", l.arr), l.arr);
          this.emit(refs ? OP.ASTORER : OP.ASTORE, a, i, r);
        },
      };
    }
    if (l.k !== "Name" && l.k !== "Field") throw new Error("lugar inválido");
    const v = l.sym as VarSym;
    if (v.kind !== "field") {
      const r = this.regs.get(v) as number;
      return { type: v.type, load: () => r, store: (x) => void this.move(x, r) };
    }
    // Para converter, vale o tipo visto por quem escreve (`Caixa<Integer>.valor` é Integer).
    const type = v.type.tag === "prim" ? v.type : (l.type as Type);
    if (v.flags & F.STATIC) {
      const s = this.staticRef(v);
      return {
        type,
        load: () => this.getStatic(v),
        store: (r) => void this.emit(OP.PUTS, s, r),
      };
    }
    let o: number;
    if (l.k === "Name") o = this.outerThis(l.recv ?? (v.owner as ClassSym));
    else o = this.left2(l.obj, v.owner as ClassSym, others);
    this.fieldIdx(v);
    const obj = l.k === "Field" ? l.obj : null;
    return {
      type,
      load: () => {
        const d = this.tmp();
        this.note(`Cannot read field "${v.name}"`, obj);
        this.emit(OP.GETF, d, o, v.idx);
        return d;
      },
      store: (r) => {
        this.note(`Cannot assign field "${v.name}"`, obj);
        this.emit(OP.PUTF, o, v.idx, r);
      },
    };
  }
  private left2(e: Expr, owner: ClassSym, others: Expr[]): number {
    const r = this.recv(e, owner);
    const x = stripE(e);
    if (x.k === "Name" && x.sym && this.regs.get(x.sym) === r && others.some(mutates)) {
      const d = this.tmp();
      this.emit(OP.MOV, d, r);
      return d;
    }
    return r;
  }
  private incDec(e: IncDec, need: boolean, dst?: number): number {
    const l = stripE(e.e);
    const t = l.type as Type;
    const u = (t.tag === "prim" ? t : unboxed(t)) as PrimT;
    const by = e.op === "++" ? 1 : -1;
    const step = (from: number, to: number): void => {
      // from e to no tipo primitivo `u`.
      if (u.name === "int") this.emit(OP.IADDI, to, from, by);
      else if (u.name === "byte" || u.name === "short" || u.name === "char") {
        this.emit(OP.IADDI, to, from, by);
        this.emit(u.name === "byte" ? OP.I2B : u.name === "short" ? OP.I2S : OP.I2C, to, to);
      } else {
        const save = this.top;
        const one = this.toConst(1);
        this.emit(
          u.name === "long" ? OP.LADD : u.name === "float" ? OP.FADD : OP.DADD,
          to,
          from,
          by === 1 ? one : this.toConst(-1),
        );
        this.top = save;
      }
    };
    const local =
      l.k === "Name" && l.sym && l.sym.kind !== "field" ? this.regs.get(l.sym) : undefined;
    if (local !== undefined && t.tag === "prim") {
      if (!need || e.prefix) {
        step(local, local);
        return need ? this.move(local, dst) : local;
      }
      const d = dst ?? this.tmp();
      if (d === local) return local; // `x = x++` não muda nada
      this.emit(OP.MOV, d, local);
      step(local, local);
      return d;
    }
    const d = dst ?? this.tmp();
    const save = this.top;
    const p = this.place1(l, []);
    let old = p.load();
    if (local !== undefined) {
      const c = this.tmp();
      this.emit(OP.MOV, c, old);
      old = c;
    }
    const x = this.conv(old, t, erasure(t), u, undefined, l);
    const n = this.tmp();
    step(x, n);
    const v = this.conv(n, u, u, t);
    p.store(v);
    if (need) this.move(e.prefix ? v : old, d);
    this.top = save;
    return d;
  }

  // ---------- Arrays ----------
  private newArr(e: NewArr, dst?: number): number {
    const t = e.type as Type;
    if (e.init) return this.arrInit(e.init, t, dst);
    const d = dst ?? this.tmp();
    const save = this.top;
    if (t.tag !== "array") throw new Error("array");
    if (e.dims.length === 1) {
      const n = this.as(e.dims[0] as Expr, INT);
      this.emit(OP.NEWARR, d, n, this.kon(this.typeKey(t.elem)));
    } else {
      const base = this.top;
      for (const x of e.dims) this.as(x, INT, this.tmp());
      this.emit(OP.MULTI, d, base, e.dims.length, this.kon(this.typeKey(t)));
    }
    this.top = save;
    return d;
  }
  private arrInit(e: ArrInit, t: Type, dst?: number): number {
    const d = dst ?? this.tmp();
    const save = this.top;
    if (t.tag !== "array") throw new Error("array");
    const a = this.tmp();
    this.packed(e.elems, t.elem, a);
    this.move(a, d);
    this.top = save;
    return d;
  }
  private packed(elems: readonly Expr[], elem: Type, a: number): void {
    const save = this.top;
    const n = this.toConst(elems.length);
    this.emit(OP.NEWARR, a, n, this.kon(this.typeKey(elem)));
    for (const [i, x] of elems.entries()) {
      this.top = save;
      const ix = this.toConst(i);
      const r = x.k === "ArrInit" ? this.arrInit(x, elem) : this.as(x, elem);
      this.emit(OP.ASTORE, a, ix, r);
    }
    this.top = save;
  }

  // ---------- Chamadas ----------
  /** Coloca os argumentos em registradores seguidos. */
  private args(m: MethodSym, args: readonly Expr[], va: boolean | undefined): void {
    const n = m.params.length;
    const formal = (i: number): Type => {
      // O tipo apagado do parâmetro decide a representação.
      return m.params[i] as Type;
    };
    if (!va) {
      for (const [i, a] of args.entries()) this.arg(a, formal(i));
      return;
    }
    for (let i = 0; i < n - 1; i++) this.arg(args[i] as Expr, formal(i));
    const last = formal(n - 1);
    const r = this.tmp();
    this.packed(args.slice(n - 1), erasure(last.tag === "array" ? last.elem : last), r);
  }
  private arg(a: Expr, formal: Type): void {
    const r = this.tmp();
    const t = a.type;
    // Parâmetro genérico: embrulha o primitivo no wrapper dele.
    const to = erasure(formal);
    if (t?.tag === "prim" && to.tag !== "prim" && !unboxed(to)) this.as(a, boxed(t), r);
    else this.as(a, to, r);
  }
  private call(e: Call, dst?: number): number {
    const m = e.sym as MethodSym;
    const d = dst ?? this.tmp();
    const save = this.top;
    const base = this.top;
    if (!e.obj && (e.name === "this" || e.name === "super")) {
      this.ctorCall(e, m);
      this.top = save;
      return d;
    }
    if (m.isStatic) {
      if (e.obj && !this.isTypeQual(e.obj) && e.obj.k !== "Super") {
        this.val(e.obj);
        this.top = save;
      }
      this.args(m, e.args, e.va);
      this.mark(e.pos);
      this.emit(OP.CALLS, d, this.kon(m), base);
      this.top = save;
      return d;
    }
    const r = this.tmp();
    let direct = (m.flags & F.PRIVATE) !== 0;
    if (!e.obj) this.outerThis(e.recv ?? m.owner, r);
    else if (e.obj.k === "Super") {
      direct = true;
      if (e.obj.q && !e.obj.cls?.isInterface) this.outerThis(e.obj.cls as ClassSym, r);
      else this.move(this.self(), r);
    } else if (e.site?.tag === "array" && e.name === "clone") {
      this.val(e.obj, r);
      this.mark(e.pos);
      this.note(`Cannot invoke "Object.clone()"`, e.obj);
      this.emit(OP.CLONE, d, r);
      this.top = save;
      return d;
    } else this.recv(e.obj, m.owner, r);
    this.args(m, e.args, e.va);
    this.mark(e.pos);
    this.note(`Cannot invoke "${extSig(m, e.site ? erasure(e.site) : undefined)}"`, e.obj ?? null);
    if (direct) this.emit(OP.CALLD, d, this.kon(m), base);
    else this.emit(OP.CALLV, d, this.kon(m), base, this.ics++);
    this.top = save;
    return d;
  }
  private ctorCall(e: Call, m: MethodSym): void {
    const save = this.top;
    const base = this.tmp();
    this.move(this.self(), base);
    this.args(m, e.args, e.va);
    this.mark(e.pos);
    if (e.name === "super") this.superHidden();
    this.emit(OP.CALLD, this.tmp(), this.kon(m), base);
    this.top = save;
  }
  /** Campos ocultos da classe de cima (objeto externo e variáveis capturadas). */
  private superHidden(): void {
    const s = this.cls.sup?.sym;
    if (!s) return;
    const save = this.top;
    if (s.inner && s.outer) {
      const i = rt(s).outerIdx;
      // O objeto externo da classe de cima é o que envolve esta classe.
      let o = this.self();
      let cur: ClassSym = this.cls;
      const d = this.tmp();
      let ok = false;
      while (cur.outer && rt(cur).outerIdx >= 0) {
        this.emit(OP.GETF, d, o, rt(cur).outerIdx);
        o = d;
        cur = cur.outer;
        if (cur.isSubclassOf(s.outer)) {
          ok = true;
          break;
        }
      }
      if (ok) this.emit(OP.PUTF, this.self(), i, d);
    }
    if (s.local) {
      rt(s);
      for (const [v, f] of s.caps) {
        const r = this.readVar(v);
        this.emit(OP.PUTF, this.self(), f.idx, r);
      }
    }
    this.top = save;
  }
  private newE(e: NewE, dst?: number): number {
    const d = dst ?? this.tmp();
    const save = this.top;
    const c = e.cls as ClassSym;
    const m = e.sym as MethodSym;
    const make = factoryOf(m);
    if (make) {
      const base = this.top;
      this.args(make, e.args, e.va);
      this.mark(e.pos);
      this.emit(OP.CALLS, d, this.kon(make), base);
      this.top = save;
      return d;
    }
    const base = this.tmp();
    this.mark(e.pos);
    this.emit(OP.NEW, base, this.kon(c));
    if (c.inner) {
      const s2 = this.top;
      let o: number;
      if (e.outer) {
        o = this.val(e.outer);
        this.note(`Cannot invoke "Object.getClass()"`, e.outer);
        this.emit(OP.NPE, o);
      } else o = this.outerThis(c.outer as ClassSym);
      this.emit(OP.PUTF, base, rt(c).outerIdx, o);
      this.top = s2;
    }
    if (c.local) {
      rt(c);
      for (const [v, f] of c.caps) {
        const s2 = this.top;
        this.emit(OP.PUTF, base, f.idx, this.readVar(v));
        this.top = s2;
      }
    }
    this.args(m, e.args, e.va);
    this.mark(e.pos);
    // O quadro do construtor começa em `base`, que guarda o objeto: ele continua lá na volta,
    // porque construtor nunca reatribui `this` nem devolve valor.
    this.emit(OP.CALLD, base, this.kon(m), base);
    this.emit(OP.MOV, d, base);
    this.top = save;
    return d;
  }

  // ---------- Lambda e referência a método ----------
  private lambdaName(e: Node): string {
    const top = this.cls;
    let known = lambdaNumber.get(top);
    if (!known) {
      known = numberLambdas(top);
      lambdaNumber.set(top, known);
      lambdaCount.set(top, known.size);
    }
    let n = known.get(e);
    if (n === undefined) {
      n = lambdaCount.get(top) ?? 0;
      lambdaCount.set(top, n + 1);
    }
    const m = /\.([^.]+)$/.exec(this.name)?.[1] ?? "x";
    const enc = m.startsWith("lambda$")
      ? (m.split("$")[1] as string)
      : m === "<init>"
        ? "new"
        : m === "<clinit>"
          ? "static"
          : m;
    return `${this.cls.bin}.lambda$${enc}$${n}`;
  }
  private sub(name: string): Gen {
    const g = new Gen(this.cls, this.src, this.attr, name);
    g.isLambda = true;
    g.tmp();
    return g;
  }
  private makeLambda(g: Gen, t: Type, dst?: number): number {
    const d = dst ?? this.tmp();
    const save = this.top;
    const desc = descriptor(t);
    const itf = desc ? desc.site.sym : (classOf(t) as ClassSym);
    const c = new ClassSym("", `${this.cls.bin}$$Lambda`, this.src);
    c.stage = 3;
    c.sup = core().Object.type;
    c.ifs = t.tag === "inter" ? t.parts.filter((p) => p.tag === "class") : [itf.type];
    c.lib = true;
    c.local = true;
    const m = new MethodSym(desc?.m.name ?? "apply", c, F.PUBLIC);
    m.params = desc?.m.params ?? [];
    m.code = g.finish(m);
    const r = new Rt();
    r.lam = m;
    c.layout = r;
    c.nfields = 0;
    const base = this.top;
    for (const v of g.caps) {
      const x = this.tmp();
      if (v === "this") this.move(this.self(), x);
      else this.readVar(v, x);
    }
    const proto: LambdaProto = { cls: c, ncaps: g.caps.length };
    this.emit(OP.LAMBDA, d, this.kon(proto), base);
    this.top = save;
    return d;
  }
  private lambda(e: Lambda, dst?: number): number {
    const g = this.sub(this.lambdaName(e));
    for (const s of e.syms ?? []) g.bind(s);
    if (e.usesThis) {
      const r = g.tmp();
      g.emit(OP.GETF, r, 0, g.capture("this"));
      g.thisReg = r;
    }
    for (const v of e.caps ?? []) {
      if (g.regs.has(v)) continue;
      const i = g.capture(v);
      g.emit(OP.GETF, g.bind(v), 0, i);
    }
    const ret = e.ret ?? VOID;
    g.retType = ret;
    if (e.body.k === "Block") {
      g.stmt(e.body);
      g.emit(OP.RETV);
    } else {
      g.mark(e.body.start);
      if (ret === VOID) {
        g.discard(e.body);
        g.emit(OP.RETV);
      } else g.emit(OP.RET, g.as(e.body, ret));
    }
    return this.makeLambda(g, e.type as Type, dst);
  }
  private mref(e: MRef, dst?: number): number {
    const g = this.sub(becomesLambda(e) ? this.lambdaName(e) : `${this.cls.bin}.::${e.name}`);
    const ps = (e.ptypes ?? []).map((t) => {
      const r = g.tmp();
      return { r, t };
    });
    g.mark(e.pos);
    const ret = e.ret ?? VOID;
    const save = this.top;
    let bound = -1;
    if (e.mode === "bound" && e.obj) {
      bound = this.tmp();
      this.recv(e.obj, (e.sym as MethodSym).owner, bound);
      if (e.obj.k !== "This") {
        this.note("", null);
        this.emit(OP.NPE, bound);
      }
    }
    const out = g.tmp();
    const make = e.mode === "new" && e.sym ? factoryOf(e.sym) : null;
    const m = make ?? e.sym;
    const mode = make ? "static" : e.mode;
    if (e.mode === "newarr") {
      const at = e.newType as Type;
      const n = ps[0] as { r: number; t: Type };
      const len = g.conv(n.r, n.t, erasure(n.t), INT);
      g.emit(OP.NEWARR, out, len, g.kon(g.typeKey((at as { elem: Type }).elem)));
      g.emit(OP.RET, out);
    } else if (m) {
      const base = g.top;
      let rest = ps;
      let raw = VOID as Type;
      if (mode === "new") {
        const c = m.owner;
        const o = g.tmp();
        g.emit(OP.NEW, o, g.kon(c));
        if (c.inner) g.emit(OP.PUTF, o, rt(c).outerIdx, g.outerThis(c.outer as ClassSym));
        g.top = o + 1;
        if (c.local) {
          rt(c);
          for (const [v, f] of c.caps) {
            const s2 = g.top;
            g.emit(OP.PUTF, o, f.idx, g.readVar(v));
            g.top = s2;
          }
        }
      } else if (mode !== "static") {
        const o = g.tmp();
        if (e.mode === "bound") {
          if (e.obj?.k === "This" || bound < 0) g.move(g.self(), o);
          else g.emit(OP.GETF, o, 0, g.capture(BOUND));
        } else if (e.mode === "super") g.move(g.self(), o);
        else {
          const p = ps[0] as { r: number; t: Type };
          g.conv(p.r, p.t, erasure(p.t), m.owner.type, o);
          rest = ps.slice(1);
        }
        g.top = o + 1;
      }
      const n = m.params.length;
      const put = (p: { r: number; t: Type }, f: Type): void => {
        const x = g.tmp();
        const to = erasure(f);
        const s2 = g.top;
        g.conv(
          p.r,
          p.t,
          erasure(p.t),
          p.t.tag === "prim" && to.tag !== "prim" && !unboxed(to) ? boxed(p.t) : to,
          x,
        );
        g.top = s2;
      };
      if (e.va) {
        for (let i = 0; i < n - 1; i++) put(rest[i] as { r: number; t: Type }, m.params[i] as Type);
        const last = erasure(m.params[n - 1] as Type);
        const elem = last.tag === "array" ? last.elem : last;
        const a = g.tmp();
        const more = rest.slice(n - 1);
        const len = g.toConst(more.length);
        g.emit(OP.NEWARR, a, len, g.kon(g.typeKey(elem)));
        for (const [i, p] of more.entries()) {
          const s2 = g.top;
          const ix = g.toConst(i);
          const v = g.tmp();
          g.conv(p.r, p.t, erasure(p.t), elem, v);
          g.emit(OP.ASTORE, a, ix, v);
          g.top = s2;
        }
        g.top = a + 1;
      } else for (const [i, p] of rest.entries()) put(p, m.params[i] as Type);
      g.note(`Cannot invoke "${extSig(m)}"`, null);
      if (mode === "new") {
        g.emit(OP.CALLD, base, g.kon(m), base);
        g.emit(OP.MOV, out, base);
        raw = m.owner.type;
      } else {
        raw = erasure(m.ret);
        if (mode === "static") g.emit(OP.CALLS, out, g.kon(m), base);
        else if (e.mode === "super" || m.flags & F.PRIVATE) g.emit(OP.CALLD, out, g.kon(m), base);
        else g.emit(OP.CALLV, out, g.kon(m), base, g.ics++);
      }
      if (ret === VOID) g.emit(OP.RETV);
      else {
        const mret = e.mode === "new" ? raw : (e.mret ?? m.ret);
        g.emit(OP.RET, g.conv(out, mret, raw, ret));
      }
    }
    if (bound >= 0) this.boundReg = bound;
    const d = this.makeLambda(g, e.type as Type, dst);
    this.boundReg = -1;
    if (dst !== undefined) this.top = save;
    else {
      // O resultado foi alocado acima do receptor: desce para o topo antigo.
      this.top = save;
      const r = this.tmp();
      if (r !== d) this.emit(OP.MOV, r, d);
      return r;
    }
    return d;
  }
  private set boundReg(r: number) {
    if (r >= 0) this.regs.set(BOUND, r);
    else this.regs.delete(BOUND);
  }

  // ---------- Comandos ----------
  private discard(e0: Expr): void {
    const e = stripE(e0);
    const save = this.top;
    if (e.k === "IncDec") this.incDec(e, false);
    else if (e.k === "Assign") {
      const l = stripE(e.l);
      if (l.k === "Name" && l.sym && l.sym.kind !== "field") this.assign(e, this.regs.get(l.sym));
      else this.assign(e, undefined, false);
    } else this.val(e);
    this.top = save;
  }
  private list(b: readonly Stmt[]): void {
    for (const s of b) this.stmt(s);
  }
  /** Um comando com escopo próprio: os registradores das locais voltam a ficar livres. */
  private scoped(f: () => void): void {
    const save = this.top;
    const slot = this.slot;
    f();
    this.top = save;
    this.slot = slot;
  }
  stmt(s: Stmt): void {
    switch (s.k) {
      case "Block":
        this.scoped(() => this.list(s.body));
        return;
      case "LocalVar": {
        if (!s.sym) return;
        this.mark(s.pos);
        const r = this.bind(s.sym);
        if (s.init) {
          if (s.init.k === "ArrInit") this.arrInit(s.init, s.sym.type, r);
          else this.as(s.init, s.sym.type, r);
        }
        return;
      }
      case "LocalClass":
      case "Empty":
      case "Assert":
        return;
      case "ExprStmt":
        this.mark(s.e.start);
        this.discard(s.e);
        return;
      case "If": {
        this.mark(s.pos);
        const no = new Label();
        this.jump(s.c, false, no);
        // As variáveis de padrão podem continuar valendo depois do if.
        const keep = this.top;
        this.scoped(() => this.stmt(s.a));
        if (s.b) {
          const b = s.b;
          const end = new Label();
          this.jmp(end);
          this.place(no);
          this.scoped(() => this.stmt(b));
          this.place(end);
        } else this.place(no);
        this.top = keep;
        return;
      }
      case "While":
        this.loop(s.c, [], s.body, s.pos);
        return;
      case "DoWhile": {
        const start = new Label();
        const brk = new Label();
        const cont = new Label();
        this.loopLabel(cont);
        this.place(start);
        this.ctxs.push({ kind: "loop", brk, cont });
        this.scoped(() => this.stmt(s.body));
        this.ctxs.pop();
        this.place(cont);
        this.mark(s.c.start);
        const save = this.top;
        const out = new Label();
        this.jump(s.c, false, out);
        this.top = save;
        this.emit(OP.LOOP, start.pc);
        this.place(out);
        this.place(brk);
        return;
      }
      case "For":
        this.scoped(() => {
          this.list(s.init);
          this.loop(s.c, s.upd, s.body, s.pos);
        });
        return;
      case "ForEach":
        this.forEach(s);
        return;
      case "Labeled": {
        const brk = new Label();
        this.ctxs.push({ kind: "label", label: s.label, brk });
        this.stmt(s.body);
        this.ctxs.pop();
        this.place(brk);
        return;
      }
      case "Break":
      case "Continue": {
        this.mark(s.pos);
        const i = this.target(s.k === "Break", s.label);
        const c = this.ctxs[i] as Ctx;
        this.leave(i, () => this.jmp((s.k === "Break" ? c.brk : c.cont) as Label));
        return;
      }
      case "Yield": {
        this.mark(s.pos);
        let i = this.ctxs.length - 1;
        while (this.ctxs[i]?.kind !== "swexpr") i--;
        const c = this.ctxs[i] as Ctx;
        this.as(s.e, c.type as Type, c.dst);
        this.leave(i, () => this.jmp(c.brk as Label));
        return;
      }
      case "Return": {
        this.mark(s.pos);
        const save = this.top;
        if (!s.e) {
          this.leave(-1, () => this.emit(OP.RETV));
          return;
        }
        const busy = this.ctxs.some((c) => c.fin);
        const r = busy ? this.as(s.e, this.retType, this.tmp()) : this.as(s.e, this.retType);
        this.leave(-1, () => this.emit(OP.RET, r));
        this.top = save;
        return;
      }
      case "Throw": {
        this.mark(s.pos);
        const save = this.top;
        const r = this.as(s.e, core().Throwable.type);
        this.mark(s.pos);
        this.note("Cannot throw exception", s.e);
        this.emit(OP.THROW, r);
        this.top = save;
        return;
      }
      case "Try":
        this.scoped(() => this.tryS(s));
        return;
      case "Sync": {
        this.mark(s.pos);
        const save = this.top;
        const r = this.val(s.e);
        this.note("Cannot enter synchronized block", s.e);
        this.emit(OP.NPE, r);
        this.top = save;
        this.stmt(s.body);
        return;
      }
      case "Switch":
        this.mark(s.pos);
        this.scoped(() => this.switchS(s));
        return;
    }
  }
  /** Se o comando rotulado é um laço, `continue rótulo` usa o destino dele. */
  private loopLabel(cont: Label): void {
    for (let i = this.ctxs.length - 1; i >= 0; i--) {
      const c = this.ctxs[i] as Ctx;
      if (c.kind !== "label" || c.cont) return;
      c.cont = cont;
    }
  }
  private loop(c: Expr | undefined, upd: readonly Expr[], body: Stmt, pos: number): void {
    // Teste no fim: entra pelo teste copiado no começo e volta com um salto só.
    const start = new Label();
    const brk = new Label();
    const cont = new Label();
    this.loopLabel(cont);
    const save = this.top;
    this.mark(c ? c.start : pos);
    this.place(start);
    if (c) this.jump(c, false, brk);
    this.ctxs.push({ kind: "loop", brk, cont });
    const keep = this.top;
    this.scoped(() => this.stmt(body));
    this.ctxs.pop();
    this.place(cont);
    for (const u of upd) {
      this.mark(u.start);
      this.discard(u);
    }
    this.top = save;
    this.emit(OP.LOOP, start.pc);
    this.place(brk);
    // `while (!(x instanceof T t))`: `t` vale depois do laço.
    this.top = c?.bf ? keep : save;
  }
  private forEach(s: Extract<Stmt, { k: "ForEach" }>): void {
    const v = s.v.sym;
    if (!v) return;
    const save = this.top;
    this.mark(s.e.start);
    const start = new Label();
    const brk = new Label();
    const cont = new Label();
    this.loopLabel(cont);
    const t = s.e.type as Type;
    if (this.arrayElem(t)) {
      const a = this.tmp();
      this.val(s.e, a);
      const n = this.tmp();
      this.note("Cannot read the array length", null, true);
      this.emit(OP.ALEN, n, a);
      const i = this.tmp();
      this.emit(OP.LDI, i, 0);
      this.place(start);
      this.jop(brk, OP.JGE, i, n);
      const r = this.bind(v);
      const et = this.arrayElem(t) as Type;
      const s2 = this.top;
      if (et.tag === "prim" && et === v.type) this.emit(OP.ALOAD, r, a, i);
      else {
        const x = this.tmp();
        this.emit(OP.ALOAD, x, a, i);
        this.conv(x, et, erasure(et), v.type, r);
      }
      this.top = s2;
      this.ctxs.push({ kind: "loop", brk, cont });
      this.scoped(() => this.stmt(s.body));
      this.ctxs.pop();
      this.place(cont);
      this.mark(s.e.start);
      this.emit(OP.IADDI, i, i, 1);
      this.emit(OP.LOOP, start.pc);
    } else {
      const it = this.tmp();
      const s1 = this.top;
      const o = this.tmp();
      const itb = core().Iterable;
      const own = classOf(erasure(t))?.isSubclassOf(itb) ? t : itb.type;
      this.as(s.e, own, o);
      const mi = findMethod(itb, "iterator", 0);
      this.note(`Cannot invoke "${extName(own)}.iterator()"`, s.e);
      this.emit(OP.CALLV, it, this.kon(mi), o, this.ics++);
      this.top = s1;
      const itc = classOf(mi.ret) as ClassSym;
      const hasNext = findMethod(itc, "hasNext", 0);
      const next = findMethod(itc, "next", 0);
      this.place(start);
      const h = this.tmp();
      const ar = this.tmp();
      this.emit(OP.MOV, ar, it);
      this.note(`Cannot invoke "java.util.Iterator.hasNext()"`, null, true);
      this.emit(OP.CALLV, h, this.kon(hasNext), ar, this.ics++);
      this.jop(brk, OP.JF, h);
      this.top = s1;
      const r = this.bind(v);
      const s2 = this.top;
      const x = this.tmp();
      this.emit(OP.MOV, x, it);
      this.note(`Cannot invoke "java.util.Iterator.next()"`, null, true);
      this.emit(OP.CALLV, x, this.kon(next), x, this.ics++);
      const et = s.elem ?? core().Object.type;
      this.conv(x, et, core().Object.type, v.type, r);
      this.top = s2;
      this.ctxs.push({ kind: "loop", brk, cont });
      this.scoped(() => this.stmt(s.body));
      this.ctxs.pop();
      this.place(cont);
      this.mark(s.e.start);
      this.emit(OP.LOOP, start.pc);
    }
    this.place(brk);
    this.top = save;
  }
  private arrayElem(t0: Type): Type | null {
    let t = t0;
    while (t.tag === "tvar") t = t.upper;
    return t.tag === "array" ? t.elem : null;
  }

  // ---------- Saídas e try ----------
  private target(isBreak: boolean, label?: string): number {
    for (let i = this.ctxs.length - 1; i >= 0; i--) {
      const c = this.ctxs[i] as Ctx;
      if (
        label
          ? c.kind === "label" && c.label === label
          : c.kind === "loop" || (isBreak && c.kind === "switch")
      )
        return i;
    }
    throw new Error("destino de salto");
  }
  /** Sai dos contextos acima de `depth`, executando os `finally` do caminho. */
  private leave(depth: number, jump: () => void): void {
    const saved = this.ctxs;
    const open: Guard[] = [];
    for (let i = saved.length - 1; i > depth; i--) {
      const c = saved[i] as Ctx;
      if (c.guard) {
        c.guard.segs.push([c.guard.start, this.code.length]);
        open.push(c.guard);
      }
      if (c.fin) {
        this.ctxs = saved.slice(0, i);
        c.fin();
      }
    }
    this.ctxs = saved;
    jump();
    for (const g of open) g.start = this.code.length;
  }
  private protect(ctx: Ctx, body: () => void): Guard {
    const g: Guard = { start: this.code.length, segs: [] };
    ctx.guard = g;
    this.ctxs.push(ctx);
    body();
    this.ctxs.pop();
    g.segs.push([g.start, this.code.length]);
    return g;
  }
  private handler(g: Guard, type: ClassSym | null, dst: number, at: number): void {
    for (const [from, to] of g.segs)
      if (from < to) this.exc.push({ from, to, handler: at, type, dst });
  }
  private tryS(s: Try): void {
    const fin = s.fin;
    if (!fin) {
      this.tryCatch(s);
      return;
    }
    const runFin = () => this.scoped(() => this.stmt(fin));
    const end = new Label();
    const g = this.protect({ kind: "try", fin: runFin }, () => this.tryCatch(s));
    const line = this.lastLine;
    runFin();
    this.jmp(end);
    const at = this.code.length;
    const ex = this.tmp();
    this.lastLine = line;
    runFin();
    this.emit(OP.THROW, ex);
    this.handler(g, null, ex, at);
    this.place(end);
  }
  private tryCatch(s: Try): void {
    if (s.catches.length === 0) {
      this.tryBody(s, 0);
      return;
    }
    const end = new Label();
    const g = this.protect({ kind: "try" }, () => this.scoped(() => this.tryBody(s, 0)));
    this.jmp(end);
    const save = this.top;
    for (const c of s.catches) {
      const at = this.code.length;
      const v = c.v.sym;
      const r = v ? this.bind(v) : this.tmp();
      for (const t of c.types ?? []) {
        const k = classOf(t);
        if (k) this.handler(g, k, r, at);
      }
      this.stmt(c.body);
      this.top = save;
      this.jmp(end);
    }
    this.place(end);
  }
  /** Recursos do `try (...)`, um dentro do outro. */
  private tryBody(s: Try, i: number): void {
    const res = s.res[i];
    if (!res) {
      this.stmt(s.body);
      return;
    }
    let r: number;
    if (res.k === "LocalVar") {
      this.stmt(res);
      r = this.regs.get(res.sym as VarSym) as number;
    } else {
      r = this.tmp();
      this.val(res.e, r);
    }
    const ac = core().AutoCloseable;
    const close = findMethod(ac, "close", 0);
    const doClose = (): void => {
      const save = this.top;
      const skip = new Label();
      this.jop(skip, OP.JNULL, r);
      const a = this.tmp();
      this.emit(OP.MOV, a, r);
      this.note("", null);
      this.emit(OP.CALLV, a, this.kon(close), a, this.ics++);
      this.place(skip);
      this.top = save;
    };
    const end = new Label();
    const g = this.protect({ kind: "try", fin: doClose }, () =>
      this.scoped(() => this.tryBody(s, i + 1)),
    );
    doClose();
    this.jmp(end);
    const at = this.code.length;
    const ex = this.tmp();
    const g2 = this.protect({ kind: "try" }, doClose);
    this.emit(OP.THROW, ex);
    const at2 = this.code.length;
    const base = this.tmp();
    const ex2 = this.tmp();
    this.emit(OP.MOV, base, ex);
    this.note("", null);
    this.emit(
      OP.CALLV,
      this.tmp(),
      this.kon(findMethod(core().Throwable, "addSuppressed", 1)),
      base,
      this.ics++,
    );
    this.emit(OP.THROW, ex);
    this.handler(g2, core().Throwable, ex2, at2);
    this.handler(g, core().Throwable, ex, at);
    this.place(end);
  }

  // ---------- switch ----------
  private switchE(e: SwitchE, dst?: number): number {
    const d = dst ?? this.tmp();
    const save = this.top;
    const out = this.tmp();
    const brk = new Label();
    this.switchAny(e, { kind: "swexpr", brk, dst: out, type: e.type as Type });
    this.place(brk);
    this.move(out, d);
    this.top = save;
    return d;
  }
  private switchS(s: SwitchE): void {
    const brk = new Label();
    this.switchAny(s, { kind: "switch", brk });
    this.place(brk);
  }
  private switchAny(s: SwitchE, ctx: Ctx): void {
    const st = s.sel.type as Type;
    const u = unboxed(st);
    const sel = this.tmp();
    if (s.mode === "int") this.as(s.sel, u ?? INT, sel);
    else this.val(s.sel, sel);
    const bodies = s.cases.map(() => new Label());
    const defAt = s.cases.findIndex((c) => c.isDefault);
    const nullAt = s.cases.findIndex((c) => c.labels.some((l) => l.k === "null"));
    const none = new Label();
    const other = defAt >= 0 ? (bodies[defAt] as Label) : none;
    if (st.tag !== "prim" && s.mode !== "int") {
      if (nullAt >= 0) this.jop(bodies[nullAt] as Label, OP.JNULL, sel);
      else {
        if (s.mode === "string") this.note(`Cannot invoke "String.hashCode()"`, null, true);
        else if (s.mode === "enum") this.note(`Cannot invoke "${extName(st)}.ordinal()"`, s.sel);
        else this.note("", null);
        this.emit(OP.NPE, sel);
      }
    }
    if (s.mode === "pattern") {
      for (const [i, c] of s.cases.entries())
        for (const l of c.labels) {
          const next = new Label();
          if (l.k === "null") continue;
          if (l.k === "pat") {
            // Os registradores das variáveis do padrão continuam reservados para o corpo.
            this.pattern(l.p, sel, st, next, false);
            if (c.guard) this.jump(c.guard, false, next);
            this.jmp(bodies[i] as Label);
            this.place(next);
          } else {
            this.constTest(l, sel, st, next);
            this.jmp(bodies[i] as Label);
            this.place(next);
          }
        }
      this.jmp(other);
    } else {
      const table: SwitchTable = {
        kind: s.mode === "string" ? "string" : s.mode === "enum" ? "enum" : "int",
        map: new Map(),
        def: 0,
      };
      this.emit(OP.SWITCH, sel, this.kon(table));
      const keys = s.cases.map((c) =>
        c.labels.flatMap((l) => {
          if (l.k !== "expr") return [];
          if (l.sym) return [l.sym.name];
          return l.e.cv === undefined ? [] : [l.e.cv as number | string];
        }),
      );
      this.fill = () => {
        for (const [i, ks] of keys.entries())
          for (const k of ks) table.map.set(k, (bodies[i] as Label).pc);
        table.def = other.pc;
      };
    }
    const fill = this.fill;
    this.fill = null;
    this.ctxs.push(ctx);
    const top = this.top;
    for (const [i, c] of s.cases.entries()) {
      this.place(bodies[i] as Label);
      if (c.arrow) {
        this.top = top;
        if (c.expr) {
          this.mark(c.expr.start);
          if (ctx.kind === "swexpr") this.as(c.expr, ctx.type as Type, ctx.dst);
          else this.discard(c.expr);
        } else this.list(c.body);
        if (this.endsOpen(c)) this.jmp(ctx.brk as Label);
      } else this.list(c.body);
    }
    this.ctxs.pop();
    if (defAt < 0) {
      if (
        ctx.kind === "switch" &&
        s.cases.length > 0 &&
        !(s.cases[s.cases.length - 1] as Case).arrow
      )
        this.jmp(ctx.brk as Label);
      this.place(none);
      if (ctx.kind === "swexpr" || s.mode === "pattern")
        this.emit(OP.FAIL, this.kon("java.lang.MatchException"));
    }
    fill?.();
  }
  private fill: (() => void) | null = null;
  private endsOpen(c: Case): boolean {
    const l = c.body[c.body.length - 1];
    return !(l && (l.k === "Throw" || l.k === "Return"));
  }
  private constTest(
    l: { k: "expr"; e: Expr; sym?: VarSym },
    sel: number,
    st: Type,
    no: Label,
  ): void {
    const save = this.top;
    if (l.sym) {
      const r = this.getStatic(l.sym);
      this.jop(no, OP.JNE, sel, r);
    } else if (typeof l.e.cv === "string") {
      const x = this.tmp();
      this.emit(OP.INSTOF, x, sel, this.kon(this.typeKey(core().String.type)));
      this.jop(no, OP.JF, x);
      const a = this.tmp();
      this.emit(OP.MOV, a, sel);
      this.toConst(l.e.cv, this.tmp());
      this.note("", null);
      this.emit(OP.CALLV, x, this.kon(findMethod(core().Object, "equals", 1)), a, this.ics++);
      this.jop(no, OP.JF, x);
    } else {
      const w = unboxed(st) ?? (l.e.type as PrimT);
      const r = this.conv(sel, st, erasure(st), w);
      const k = this.toConst(l.e.cv as Const);
      this.jop(no, OP.JNE, r, k);
    }
    this.top = save;
  }

  // =====================================================================================
  // Métodos, construtores e inicialização
  // =====================================================================================
  method(m: MethodSym, d: MethodDecl): void {
    if (!m.isStatic) {
      this.thisReg = this.tmp();
      this.slot = 1;
    }
    for (const p of d.params) if (p.sym) this.bind(p.sym);
    if (!m.isStatic) this.bridgeCasts(m, d);
    this.retType = m.ret;
    this.stmt(d.body as Block);
    this.mark((d.body as Block).end - 1);
    this.emit(OP.RETV);
  }
  /**
   * Quem implementa `Comparable<Pessoa>` recebe `Object` da biblioteca. A JVM confere o tipo num
   * método-ponte; aqui a conferência fica no começo do método.
   */
  private bridgeCasts(m: MethodSym, d: MethodDecl): void {
    if (m.params.length === 0 || m.flags & F.PRIVATE) return;
    const c = m.owner;
    for (const s of c.allSupers()) {
      if (s === c) continue;
      for (const o of s.members().methods.get(m.name) ?? []) {
        if (o.params.length !== m.params.length || !overrides(m, o)) continue;
        for (const [i, p] of m.params.entries()) {
          const v = d.params[i]?.sym;
          if (!v || p.tag === "prim") continue;
          if (isSubtype(erasure(o.params[i] as Type), erasure(p))) continue;
          const r = this.regs.get(v) as number;
          this.emit(OP.CAST, r, r, this.kon(this.typeKey(p)));
        }
        return;
      }
    }
  }
  ctor(m: MethodSym, d: MethodDecl | null): void {
    const c = this.cls;
    this.thisReg = this.tmp();
    this.slot = 1;
    const body = d?.body?.body ?? [];
    let params: number[];
    if (d && d.params.length > 0)
      params = d.params.map((p) => (p.sym ? this.bind(p.sym) : this.tmp()));
    else params = m.params.map(() => this.tmp());
    const first = body[0];
    const chain =
      first?.k === "ExprStmt" &&
      first.e.k === "Call" &&
      !first.e.obj &&
      (first.e.name === "this" || first.e.name === "super")
        ? first
        : null;
    this.mark(d ? d.pos : (c.decl as ClassDecl).pos);
    if (chain) this.stmt(chain);
    else this.superCtor(m, params);
    if (!(chain && (chain.e as Call).name === "this")) this.instanceInits();
    if (m.auto === "canon") {
      for (const [i, f] of c.comps.entries()) this.emit(OP.PUTF, 0, f.idx, params[i] as number);
    }
    this.scoped(() => this.list(chain ? body.slice(1) : body));
    if (d?.compact)
      for (const [i, f] of c.comps.entries()) this.emit(OP.PUTF, 0, f.idx, params[i] as number);
    if (d?.body) this.mark(d.body.end - 1);
    this.emit(OP.RETV);
  }
  private superCtor(m: MethodSym, params: readonly number[]): void {
    const c = this.cls;
    const s = c.sup?.sym;
    if (!s || s === core().Object || c.kind === "record") return;
    if (c.kind === "enum" && !c.anon) return;
    s.members();
    const save = this.top;
    let target: MethodSym | undefined;
    if (c.anon) target = this.attr.superOf.get(m);
    target ??=
      s.ctors.find((k) => k.params.length === 0) ??
      s.ctors.find((k) => k.varargs && k.params.length === 1);
    if (!target) throw new Error(`super() de ${c.name}`);
    this.superHidden();
    const base = this.tmp();
    this.emit(OP.MOV, base, 0);
    if (c.anon && target.params.length === params.length)
      for (const p of params) this.emit(OP.MOV, this.tmp(), p);
    else if (target.varargs) this.packed([], (target.params[0] as { elem: Type }).elem, this.tmp());
    this.emit(OP.CALLD, this.tmp(), this.kon(target), base);
    this.top = save;
  }
  private instanceInits(): void {
    const d = this.cls.decl as ClassDecl;
    for (const x of d.members) {
      if (x.k === "FieldDecl" && x.sym && !(x.sym.flags & F.STATIC) && x.init) {
        const init = x.init;
        const f = x.sym;
        ensure(this.cls, x, (a) => a.fieldInit(this.cls, x, classEnv(this.cls)));
        this.mark(x.pos);
        this.scoped(() => {
          const r = init.k === "ArrInit" ? this.arrInit(init, f.type) : this.as(init, f.type);
          this.emit(OP.PUTF, 0, f.idx, r);
        });
      } else if (x.k === "Init" && !x.isStatic) this.stmt(x.body);
    }
  }
  /** Devolve false quando não há nada para inicializar. */
  clinit(): boolean {
    const c = this.cls;
    const d = c.decl;
    if (!d) return false;
    let any = false;
    const consts: { k: EnumConst; i: number }[] = d.consts.map((k, i) => ({ k, i }));
    const vals = c.fields.get("$VALUES");
    for (const { k, i } of consts) {
      any = true;
      ensure(c, k, (a) => a.enumConst(c, k));
      this.scoped(() => this.enumConst(k, i));
    }
    if (vals && d.kind === "enum") {
      any = true;
      this.scoped(() => {
        const a = this.tmp();
        const n = this.toConst(consts.length);
        this.emit(OP.NEWARR, a, n, this.kon(this.typeKey(c.type)));
        for (const { k, i } of consts) {
          const s = this.top;
          const ix = this.toConst(i);
          const v = this.getStatic(k.sym as VarSym);
          this.emit(OP.ASTORE, a, ix, v);
          this.top = s;
        }
        this.emit(OP.PUTS, this.staticRef(vals), a);
      });
    }
    for (const x of d.members) {
      if (x.k === "FieldDecl" && x.sym && x.sym.flags & F.STATIC && x.init) {
        const init = x.init;
        const f = x.sym;
        ensure(c, x, (a) => a.fieldInit(c, x, classEnv(c)));
        if (f.cv !== undefined) continue;
        any = true;
        this.mark(x.pos);
        this.scoped(() => {
          const r = init.k === "ArrInit" ? this.arrInit(init, f.type) : this.as(init, f.type);
          this.emit(OP.PUTS, this.staticRef(f), r);
        });
      } else if (x.k === "Init" && x.isStatic) {
        any = true;
        ensure(c, x, (a) => a.initBlock(c, x));
        this.stmt(x.body);
      }
    }
    this.emit(OP.RETV);
    return any;
  }
  private enumConst(k: EnumConst, i: number): void {
    const init = k.init as NewE;
    const c = init.cls as ClassSym;
    const en = core().Enum;
    rt(en);
    this.mark(k.pos);
    const base = this.tmp();
    this.emit(OP.NEW, base, this.kon(c));
    const s = this.top;
    const nm = this.toConst(k.name);
    this.emit(OP.PUTF, base, (en.fields.get("$name") as VarSym).idx, nm);
    const o = this.toConst(i);
    this.emit(OP.PUTF, base, (en.fields.get("$ordinal") as VarSym).idx, o);
    this.top = s;
    const m = init.sym as MethodSym;
    this.args(m, init.args, init.va);
    this.emit(OP.CALLD, base, this.kon(m), base);
    this.emit(OP.PUTS, this.staticRef(k.sym as VarSym), base);
  }
}

/** Marcador do receptor capturado por `objeto::metodo`. */
const BOUND: VarSym = {
  name: "$bound",
  type: { tag: "null" },
  kind: "local",
  flags: 0,
  pos: 0,
  idx: 0,
};
export class ClassRef {
  constructor(readonly t: Type) {}
}
export class SRef implements StaticRef {
  constructor(
    readonly cls: ClassSym,
    readonly idx: number,
  ) {}
}
function convConst(v: Const, from: PrimT, to: PrimT): Const {
  if (from === to || typeof v === "boolean" || typeof v === "string") return v;
  if (to === CHAR && isIntegral(from)) return Number(v) & 0xffff;
  return convPrim(v, from.name, to.name);
}
const methodCache = new WeakMap<ClassSym, Map<string, MethodSym>>();
export function findMethod(c: ClassSym, name: string, n: number): MethodSym {
  let m = methodCache.get(c);
  if (!m) {
    m = new Map();
    methodCache.set(c, m);
  }
  const key = `${name}/${n}`;
  let r = m.get(key);
  if (!r) {
    for (const s of c.allSupers()) {
      r = s
        .members()
        .methods.get(name)
        ?.find((x) => x.params.length === n && !x.isStatic);
      if (r) break;
    }
    if (!r) throw new Error(`${c.full}.${key}`);
    m.set(key, r);
  }
  return r;
}

// =====================================================================================
// Entrada
// =====================================================================================
export type NativeTable = Record<string, (...a: never[]) => unknown>;
let natives: NativeTable = {};
export const setNatives = (t: NativeTable): void => {
  natives = t;
};
const emptyCode = (m: MethodSym, native: Code["native"]): Code => ({
  name: `${m.owner.bin}.${m.name}`,
  cls: m.owner,
  src: m.owner.src,
  code: new Int32Array(0),
  k: [],
  nregs: m.params.length + (m.isStatic ? 0 : 1),
  exc: [],
  lines: [],
  npe: new Map(),
  ics: 0,
  ic: [],
  icm: [],
  m,
  native,
  hidden: true,
});

/** Código do método, gerado na primeira chamada. */
export function codeOf(m: MethodSym): Code {
  if (m.code) return m.code as Code;
  const c = m.owner;
  c.members();
  rt(c);
  if (m.flags & F.NATIVE) {
    const sig = `${c.full}.${m.name}(${m.params.map((p) => show(erasure(p))).join(",")})`;
    const f = natives[sig] ?? natives[`${c.full}.${m.name}`];
    if (!f) throw new Error(`nativo ausente: ${sig}`);
    const code = emptyCode(m, f as Code["native"]);
    m.code = code;
    return code;
  }
  const src = methodSrc(m);
  const name = `${c.bin}.${m.name}`;
  if (m.auto === "accessor" && !m.decl) {
    // Acesso ao componente de um record.
    const f = c.fields.get(m.name) as VarSym;
    const code = emptyCode(m, null);
    code.code = Int32Array.from([OP.GETF, 1, 0, f.idx, OP.RET, 1]);
    code.nregs = 3;
    m.code = code;
    return code;
  }
  if (m.decl) ensure(c, m, (a) => a.attribMethod(m));
  if (m.isCtor)
    for (const x of c.decl?.members ?? [])
      if (x.k === "Init" && !x.isStatic) ensure(c, x, (a) => a.initBlock(c, x));
  const g = new Gen(c, src, attrOf(c), name);
  if (m.isCtor) g.ctor(m, m.decl ?? null);
  else if (m.decl?.body) g.method(m, m.decl);
  else throw new Error(`sem corpo: ${name}`);
  const code = g.finish(m);
  if (m.auto && m.name === "valueOf" && c.kind === "enum" && !c.lib && c.decl) {
    // O `javac` escreve este método na linha em que o enum foi declarado.
    code.hidden = false;
    code.lines = [0, c.src.line(c.decl.pos)];
  }
  m.code = code;
  return code;
}
export function clinitOf(c: ClassSym): Code | null {
  const r = rt(c);
  if (r.clinit !== undefined) return r.clinit;
  const g = new Gen(c, c.src, attrOf(c), `${c.bin}.<clinit>`);
  r.clinit = g.clinit() ? g.finish(null) : null;
  return r.clinit;
}
