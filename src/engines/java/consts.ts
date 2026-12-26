// Aritmética de Java: `long` como number quando cabe em 53 bits e bigint quando não cabe (forma
// canônica), avaliação de constantes e texto de números.
import type { Const } from "./ast";
import type { PrimT, Type } from "./types";

export type Long = number | bigint;
const MAX = Number.MAX_SAFE_INTEGER;

/** Volta para a forma canônica, com estouro de 64 bits. */
export function normLong(v: bigint): Long {
  const w = BigInt.asIntN(64, v);
  return w >= -9007199254740991n && w <= 9007199254740991n ? Number(w) : w;
}
export function ladd(a: Long, b: Long): Long {
  if (typeof a === "number" && typeof b === "number") {
    const r = a + b;
    if (r <= MAX && r >= -MAX) return r;
  }
  return normLong(BigInt(a) + BigInt(b));
}
export function lsub(a: Long, b: Long): Long {
  if (typeof a === "number" && typeof b === "number") {
    const r = a - b;
    if (r <= MAX && r >= -MAX) return r;
  }
  return normLong(BigInt(a) - BigInt(b));
}
export function lmul(a: Long, b: Long): Long {
  if (typeof a === "number" && typeof b === "number") {
    const r = a * b;
    if (r <= MAX && r >= -MAX) return r + 0;
  }
  return normLong(BigInt(a) * BigInt(b));
}
/** `b` diferente de zero. */
export function ldiv(a: Long, b: Long): Long {
  if (typeof a === "number" && typeof b === "number") return (a - (a % b)) / b + 0;
  return normLong(BigInt(a) / BigInt(b));
}
export function lrem(a: Long, b: Long): Long {
  if (typeof a === "number" && typeof b === "number") return (a % b) + 0;
  return normLong(BigInt(a) % BigInt(b));
}
const small = (a: Long): a is number => typeof a === "number" && a === (a | 0);
export function lbit(op: "&" | "|" | "^", a: Long, b: Long): Long {
  if (small(a) && small(b)) return op === "&" ? a & b : op === "|" ? a | b : a ^ b;
  const x = BigInt(a);
  const y = BigInt(b);
  return normLong(op === "&" ? x & y : op === "|" ? x | y : x ^ y);
}
export function lshl(a: Long, n: number): Long {
  const k = n & 63;
  if (typeof a === "number" && k < 31) {
    const r = a * (1 << k);
    if (r <= MAX && r >= -MAX) return r + 0;
  }
  return normLong(BigInt(a) << BigInt(k));
}
export function lshr(a: Long, n: number): Long {
  const k = n & 63;
  if (small(a)) return a >> Math.min(k, 31);
  return normLong(BigInt(a) >> BigInt(k));
}
export function lushr(a: Long, n: number): Long {
  const k = n & 63;
  if (typeof a === "number" && a >= 0) return lshr(a, n);
  return normLong(BigInt.asUintN(64, BigInt(a)) >> BigInt(k));
}
export function l2i(a: Long): number {
  // Até 53 bits, `| 0` já dá o resto certo.
  return typeof a === "number" ? a | 0 : Number(BigInt.asIntN(32, a));
}
export function d2i(d: number): number {
  if (Number.isNaN(d)) return 0;
  if (d >= 2147483647) return 2147483647;
  if (d <= -2147483648) return -2147483648;
  return Math.trunc(d) + 0;
}
export function d2l(d: number): Long {
  if (Number.isNaN(d)) return 0;
  if (d >= 2 ** 63) return 9223372036854775807n;
  if (d <= -(2 ** 63)) return -9223372036854775808n;
  const t = Math.trunc(d) + 0;
  return Math.abs(t) <= MAX ? t : normLong(BigInt(t));
}
export const l2f = (a: Long): number => {
  if (typeof a === "number" && Math.abs(a) <= 16777216) return a;
  return bigToFloat(BigInt(a));
};
function bigToFloat(v: bigint): number {
  // Arredonda uma vez só (passar por double arredondaria duas).
  const neg = v < 0n;
  let m = neg ? -v : v;
  let e = 0;
  const bits = m.toString(2).length;
  if (bits > 24) {
    e = bits - 24;
    const half = 1n << BigInt(e - 1);
    const rest = m & ((1n << BigInt(e)) - 1n);
    m >>= BigInt(e);
    if (rest > half || (rest === half && (m & 1n) === 1n)) m += 1n;
  }
  const r = Number(m) * 2 ** e;
  return neg ? -r : r;
}

// ---------- Conversões entre primitivos ----------
export function convPrim(v: Const, from: string, to: string): Const {
  if (from === to) return v;
  if (typeof v === "boolean" || typeof v === "string") return v;
  switch (to) {
    case "int":
      return from === "long"
        ? l2i(v)
        : from === "double" || from === "float"
          ? d2i(v as number)
          : v;
    case "long":
      return from === "double" || from === "float" ? d2l(v as number) : v;
    case "double":
      return Number(v);
    case "float":
      return from === "long" ? l2f(v) : Math.fround(v as number);
    case "byte":
      return ((convPrim(v, from, "int") as number) << 24) >> 24;
    case "short":
      return ((convPrim(v, from, "int") as number) << 16) >> 16;
    case "char":
      return (convPrim(v, from, "int") as number) & 0xffff;
    default:
      return v;
  }
}

// ---------- Texto de números ----------
function sci(digits: string, exp: number): string {
  // digits = "d1d2...", valor = 0.d1d2... × 10^exp
  const n = digits.length;
  if (exp > -3 && exp <= 7) {
    if (exp <= 0) return `0.${"0".repeat(-exp)}${digits}`;
    if (n <= exp) return `${digits}${"0".repeat(exp - n)}.0`;
    return `${digits.slice(0, exp)}.${digits.slice(exp)}`;
  }
  return `${digits[0]}.${digits.slice(1) || "0"}E${exp - 1}`;
}
function decompose(s: string): { digits: string; exp: number } {
  // s vem de Number.prototype.toString ou toExponential, sem sinal
  const m = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(s) as RegExpExecArray;
  const int = m[1] ?? "";
  const frac = m[2] ?? "";
  let digits = int + frac;
  let exp = int.length + Number(m[3] ?? 0);
  const lead = digits.length - digits.replace(/^0+/, "").length;
  digits = digits.slice(lead);
  exp -= lead;
  digits = digits.replace(/0+$/, "");
  return { digits: digits || "0", exp };
}
export const digitsOf = (v: number): { digits: string; exp: number } =>
  decompose(String(Math.abs(v)));

export function doubleText(d: number): string {
  if (Number.isNaN(d)) return "NaN";
  if (d === Number.POSITIVE_INFINITY) return "Infinity";
  if (d === Number.NEGATIVE_INFINITY) return "-Infinity";
  if (d === 0) return Object.is(d, -0) ? "-0.0" : "0.0";
  const neg = d < 0 ? "-" : "";
  const a = Math.abs(d);
  if (a < 1e7 && a >= 1e-3) {
    const s = String(a);
    return neg + (s.includes(".") ? s : `${s}.0`);
  }
  let { digits, exp } = digitsOf(a);
  // Com um dígito só, o Java escolhe o par de dígitos mais próximo do valor (`4.9E-324`).
  if (digits.length === 1) ({ digits, exp } = decompose(a.toExponential(1)));
  return neg + sci(digits, exp);
}
export function floatDigits(a: number): { digits: string; exp: number } {
  for (let p = 1; p <= 9; p++) {
    const s = a.toExponential(p - 1);
    if (Math.fround(Number(s)) === a) return decompose(p === 1 ? a.toExponential(1) : s);
  }
  return decompose(a.toExponential(8));
}
export function floatText(f: number): string {
  if (Number.isNaN(f)) return "NaN";
  if (f === Number.POSITIVE_INFINITY) return "Infinity";
  if (f === Number.NEGATIVE_INFINITY) return "-Infinity";
  if (f === 0) return Object.is(f, -0) ? "-0.0" : "0.0";
  const neg = f < 0 ? "-" : "";
  const { digits, exp } = floatDigits(Math.abs(f));
  return neg + sci(digits, exp);
}
/** Texto de um valor primitivo, como `String.valueOf`. */
export function primText(v: Const, type: string): string {
  if (type === "char") return String.fromCharCode(v as number);
  if (type === "double") return doubleText(v as number);
  if (type === "float") return floatText(v as number);
  return String(v);
}

// ---------- Constantes de compilação ----------
const nameOf = (t: Type): string => (t.tag === "prim" ? t.name : "String");

export function foldBinary(
  op: string,
  a: Const,
  b: Const,
  ot: Type,
  lt: Type,
  rt: Type,
): Const | undefined {
  if (ot.tag !== "prim") {
    if (op === "+") {
      const s = (v: Const, t: Type) => (typeof v === "string" ? v : primText(v, nameOf(t)));
      return s(a, lt) + s(b, rt);
    }
    return undefined;
  }
  const n = ot.name;
  if (n === "boolean") {
    switch (op) {
      case "&&":
      case "&":
        return a === true && b === true;
      case "||":
      case "|":
        return a === true || b === true;
      case "^":
      case "!=":
        return a !== b;
      case "==":
        return a === b;
      default:
        return undefined;
    }
  }
  const shift = op === "<<" || op === ">>" || op === ">>>";
  const x = convPrim(a, nameOf(lt), n);
  const y = shift ? l2i(convPrim(b, nameOf(rt), "long") as Long) : convPrim(b, nameOf(rt), n);
  switch (op) {
    case "==":
      return x === y;
    case "!=":
      return x !== y;
    case "<":
      return x < y;
    case "<=":
      return x <= y;
    case ">":
      return x > y;
    case ">=":
      return x >= y;
    default:
  }
  if (n === "double" || n === "float") {
    const p = x as number;
    const q = y as number;
    const r =
      op === "+" ? p + q : op === "-" ? p - q : op === "*" ? p * q : op === "/" ? p / q : p % q;
    return n === "float" ? Math.fround(r) : r;
  }
  if (n === "long") {
    const p = x as Long;
    const q = y as Long;
    switch (op) {
      case "+":
        return ladd(p, q);
      case "-":
        return lsub(p, q);
      case "*":
        return lmul(p, q);
      case "/":
        return q === 0 ? undefined : ldiv(p, q);
      case "%":
        return q === 0 ? undefined : lrem(p, q);
      case "<<":
        return lshl(p, y as number);
      case ">>":
        return lshr(p, y as number);
      case ">>>":
        return lushr(p, y as number);
      default:
        return lbit(op as "&", p, q);
    }
  }
  const p = x as number;
  const q = y as number;
  switch (op) {
    case "+":
      return (p + q) | 0;
    case "-":
      return (p - q) | 0;
    case "*":
      return Math.imul(p, q);
    case "/":
      return q === 0 ? undefined : (p / q) | 0;
    case "%":
      return q === 0 ? undefined : (p % q) | 0;
    case "&":
      return p & q;
    case "|":
      return p | q;
    case "^":
      return p ^ q;
    case "<<":
      return p << q;
    case ">>":
      return p >> q;
    case ">>>":
      return (p >>> q) | 0;
    default:
      return undefined;
  }
}
export function foldUnary(op: string, a: Const, t: PrimT): Const | undefined {
  if (op === "!") return !a;
  if (op === "+") return a;
  if (t.name === "long") return op === "-" ? lsub(0, a as Long) : lsub(lsub(0, a as Long), 1);
  if (t.name === "double" || t.name === "float") return op === "-" ? -(a as number) : undefined;
  return op === "-" ? -(a as number) | 0 : ~(a as number);
}
