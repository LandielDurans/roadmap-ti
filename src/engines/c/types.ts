// Tipos do C, tamanhos e alinhamento. No PC valem os do gcc em x86-64 (LP64); na placa, os de um
// microcontrolador de 32 bits (ILP32): `long` e ponteiro têm 4 bytes.

export interface Quals {
  cq?: boolean;
  vq?: boolean;
  /** Nome do typedef pelo qual o tipo foi escrito. */
  alias?: string;
}
export interface VoidT extends Quals {
  k: "void";
}
export interface IntT extends Quals {
  k: "int";
  size: 1 | 2 | 4 | 8;
  sg: boolean;
  rank: number;
  name: string;
  bool?: boolean;
  /** Nome do enum, quando o inteiro veio de um. */
  en?: string;
}
export interface FloatT extends Quals {
  k: "float";
  size: 4 | 8;
}
export interface PtrT extends Quals {
  k: "ptr";
  to: CType;
}
export interface ArrT extends Quals {
  k: "arr";
  of: CType;
  /** null: tamanho ainda não dito (`int v[]`). -1: definido em execução (VLA). */
  len: number | null;
}
export interface Field {
  name: string;
  t: CType;
  off: number;
  /** Campo de bits: posição a partir do bit 0 da struct e largura. */
  bit?: { pos: number; width: number };
}
export interface StructDef {
  tag: string;
  union: boolean;
  fields: Field[] | null;
  size: number;
  align: number;
  packed: boolean;
}
export interface StructT extends Quals {
  k: "struct";
  def: StructDef;
}
export interface Param {
  name: string;
  t: CType;
}
export interface FuncT extends Quals {
  k: "func";
  ret: CType;
  params: Param[];
  variadic: boolean;
  /** `int f()`: aceita quaisquer argumentos no C11. */
  open: boolean;
}
export type CType = VoidT | IntT | FloatT | PtrT | ArrT | StructT | FuncT;

export interface Target {
  ptr: 4 | 8;
  long: 4 | 8;
}
export const PC: Target = { ptr: 8, long: 8 };
export const MCU: Target = { ptr: 4, long: 4 };

const int = (name: string, size: 1 | 2 | 4 | 8, sg: boolean, rank: number): IntT => ({
  k: "int",
  size,
  sg,
  rank,
  name,
});

export const VOID: VoidT = { k: "void" };
export const BOOL: IntT = { ...int("_Bool", 1, false, 0), bool: true };
export const CHAR = int("char", 1, true, 1);
export const SCHAR = int("signed char", 1, true, 1);
export const UCHAR = int("unsigned char", 1, false, 1);
export const SHORT = int("short int", 2, true, 2);
export const USHORT = int("short unsigned int", 2, false, 2);
export const INT = int("int", 4, true, 3);
export const UINT = int("unsigned int", 4, false, 3);
export const LLONG = int("long long int", 8, true, 5);
export const ULLONG = int("long long unsigned int", 8, false, 5);
export const FLOAT: FloatT = { k: "float", size: 4 };
export const DOUBLE: FloatT = { k: "float", size: 8 };
export const longT = (tg: Target) => int("long int", tg.long, true, 4);
export const ulongT = (tg: Target) => int("long unsigned int", tg.long, false, 4);
/** `size_t` e `ptrdiff_t`: `unsigned long`/`long` no PC, `unsigned int`/`int` na placa. */
export const sizeT = (tg: Target): IntT => (tg.ptr === 8 ? ulongT(tg) : UINT);
export const ptrdiffT = (tg: Target): IntT => (tg.ptr === 8 ? longT(tg) : INT);

export const ptrTo = (to: CType): PtrT => ({ k: "ptr", to });
export const CHARP = ptrTo(CHAR);
export const VOIDP = ptrTo(VOID);

export function unqual<T extends CType>(t: T): T {
  if (!t.cq && !t.vq) return t;
  const { cq: _c, vq: _v, ...rest } = t;
  return rest as T;
}
export const withQuals = (t: CType, q: Quals): CType =>
  q.cq || q.vq ? { ...t, ...(q.cq && { cq: true }), ...(q.vq && { vq: true }) } : t;

export const isInt = (t: CType): t is IntT => t.k === "int";
export const isArith = (t: CType): t is IntT | FloatT => t.k === "int" || t.k === "float";
export const isScalar = (t: CType) => isArith(t) || t.k === "ptr";
export const isCharLike = (t: CType) => t.k === "int" && t.size === 1 && !t.bool;

export function sizeOf(t: CType, tg: Target): number {
  switch (t.k) {
    case "int":
    case "float":
      return t.size;
    case "ptr":
      return tg.ptr;
    case "arr":
      return Math.max(t.len ?? 0, 0) * sizeOf(t.of, tg);
    case "struct":
      return t.def.size;
    default:
      return 1;
  }
}
export function alignOf(t: CType, tg: Target): number {
  if (t.k === "arr") return alignOf(t.of, tg);
  if (t.k === "struct") return t.def.align;
  return sizeOf(t, tg);
}
export const isComplete = (t: CType): boolean =>
  t.k === "arr"
    ? t.len !== null && isComplete(t.of)
    : t.k === "struct"
      ? t.def.fields !== null
      : t.k !== "void" && t.k !== "func";

/** Compatíveis no sentido do C, sem olhar `const` e `volatile` do nível de fora. */
export function compatible(a: CType, b: CType): boolean {
  if (a.k !== b.k) return false;
  switch (a.k) {
    case "int": {
      const o = b as IntT;
      return a.size === o.size && a.sg === o.sg && a.rank === o.rank && !a.bool === !o.bool;
    }
    case "float":
      return a.size === (b as FloatT).size;
    case "ptr": {
      const o = b as PtrT;
      return !a.to.cq === !o.to.cq && !a.to.vq === !o.to.vq && compatible(a.to, o.to);
    }
    case "arr": {
      const o = b as ArrT;
      return (
        compatible(a.of, o.of) &&
        (a.len === null || o.len === null || a.len === -1 || o.len === -1 || a.len === o.len)
      );
    }
    case "struct":
      return a.def === (b as StructT).def;
    case "func": {
      const o = b as FuncT;
      if (!compatible(unqual(a.ret), unqual(o.ret))) return false;
      if (a.open || o.open) return true;
      return (
        a.variadic === o.variadic &&
        a.params.length === o.params.length &&
        a.params.every((p, i) => compatible(unqual(p.t), unqual((o.params[i] as Param).t)))
      );
    }
    default:
      return true;
  }
}

/** Nome do tipo como o gcc escreve (`const char *`, `int (*)(int)`). */
export function typeName(t: CType, inner = ""): string {
  const q = `${t.cq ? "const " : ""}${t.vq ? "volatile " : ""}`;
  const join = (base: string) => q + base + (inner ? ` ${inner}` : "");
  switch (t.k) {
    case "void":
      return join("void");
    case "int":
      return join(t.alias ?? (t.en ? `enum ${t.en}` : t.name));
    case "float":
      return join(t.alias ?? (t.size === 4 ? "float" : "double"));
    case "struct":
      return join(t.alias ?? `${t.def.union ? "union" : "struct"} ${t.def.tag || "<anonymous>"}`);
    case "ptr": {
      const star = `*${q ? q.trim() : ""}${inner && q ? " " : ""}${inner}`;
      return typeName(t.to, t.to.k === "arr" || t.to.k === "func" ? `(${star})` : star);
    }
    case "arr": {
      // Junta as dimensões na ordem em que foram escritas.
      return typeName(t.of, `${inner}[${t.len === null || t.len < 0 ? "" : t.len}]`);
    }
    case "func": {
      const ps = t.params.map((p) => typeName(p.t));
      if (t.variadic) ps.push("...");
      return typeName(t.ret, `${inner}(${ps.join(", ") || (t.open ? "" : "void")})`);
    }
  }
}
