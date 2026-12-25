// Aritmética do C sobre números do JavaScript.
//
// Inteiros de até 32 bits e ponteiros são `number`. Os de 64 bits são `number` enquanto cabem com
// exatidão (até 2^53) e `bigint` acima disso, sempre na forma canônica: o mesmo valor tem sempre a
// mesma representação, então `===` e `<` funcionam direto.
import { Fault, type Loc } from "./diagnostics";
import { type CType, type FloatT, type IntT, typeName, unqual } from "./types";

/** Valor inteiro de 64 bits. */
export type W = number | bigint;
/** Categoria de uma conta, depois das promoções. */
export type Cat = "i" | "u" | "l" | "m" | "f" | "d" | "p";

export function cat(t: CType): Cat {
  if (t.k === "int") return t.size === 8 ? (t.sg ? "l" : "m") : t.sg || t.size < 4 ? "i" : "u";
  if (t.k === "float") return t.size === 4 ? "f" : "d";
  return "p";
}

const SAFE = Number.MAX_SAFE_INTEGER;
/** Reduz a 64 bits e devolve na forma canônica. */
export function norm(b: bigint, sg: boolean): W {
  const v = sg ? BigInt.asIntN(64, b) : BigInt.asUintN(64, b);
  return v >= -9007199254740991n && v <= 9007199254740991n ? Number(v) : v;
}
const I64MIN = -(2n ** 63n);
const I64MAX = 2n ** 63n - 1n;

const NAMES: Record<string, string> = {
  "+": "addition",
  "-": "subtraction",
  "*": "multiplication",
};
const range = (t: IntT) =>
  t.size === 8 ? "de -9223372036854775808 a 9223372036854775807" : "de -2147483648 a 2147483647";

export function overflow(a: W, op: string, b: W, t: IntT, loc: Loc): never {
  const ty = typeName(unqual({ ...t, alias: undefined, en: undefined }));
  throw new Fault(
    `Estouro de inteiro com sinal: \`${a} ${op} ${b}\` não cabe em \`${ty}\` (${range(t)}). Em C isso é comportamento indefinido: o compilador pode fazer qualquer coisa. Use um tipo sem sinal, um tipo maior ou confira o valor antes da conta.`,
    `runtime error: signed integer overflow: ${a} ${op} ${b} cannot be represented in type '${ty}'`,
    loc,
  );
}
export function divZero(a: W, loc: Loc): never {
  throw new Fault(
    "Divisão por zero. Com inteiros isso é comportamento indefinido e costuma derrubar o programa. Confira o divisor antes da conta.",
    `runtime error: division by zero (${a} / 0)`,
    loc,
  );
}
function badShift(a: W, n: W, op: string, t: IntT, loc: Loc): never {
  const ty = typeName({ ...t, alias: undefined, en: undefined, cq: undefined, vq: undefined });
  const bits = t.size * 8;
  if (n < 0 || n >= bits)
    throw new Fault(
      `Deslocamento de ${n} posições em \`${ty}\`, que tem ${bits} bits: só vale de 0 a ${bits - 1}. Fora disso é comportamento indefinido.`,
      n < 0
        ? `runtime error: shift exponent ${n} is negative`
        : `runtime error: shift exponent ${n} is too large for ${bits}-bit type '${ty}'`,
      loc,
    );
  if (a < 0)
    throw new Fault(
      `\`${op}\` com um valor negativo (${a}) é comportamento indefinido em C. Faça o deslocamento num tipo sem sinal, como \`uint32_t\`.`,
      `runtime error: left shift of negative value ${a}`,
      loc,
    );
  throw new Fault(
    `\`${a} << ${n}\` não cabe em \`${ty}\`: o bit cairia no bit de sinal ou fora dele, e isso é comportamento indefinido. Use uma constante sem sinal: \`${a}u << ${n}\`.`,
    `runtime error: left shift of ${a} by ${n} places cannot be represented in type '${ty}'`,
    loc,
  );
}

type Bin = (a: number, b: number) => number;
type WBin = (a: W, b: W) => W;
const asBin = (f: WBin) => f as unknown as Bin;

const pos31 = (x: W): x is number => typeof x === "number" && x >= 0 && x <= 0x7fffffff;

function wide(op: string, t: IntT, loc: Loc): WBin {
  const sg = t.sg;
  const lim = (r: bigint, a: W, b: W): W => {
    if (sg && (r < I64MIN || r > I64MAX)) return overflow(a, op, b, t, loc);
    return norm(r, sg);
  };
  switch (op) {
    case "+":
    case "-":
    case "*": {
      const f =
        op === "+"
          ? (a: number, b: number) => a + b
          : op === "-"
            ? (a: number, b: number) => a - b
            : (a: number, b: number) => a * b;
      return (a, b) => {
        if (typeof a === "number" && typeof b === "number") {
          const r = f(a, b);
          if (r <= SAFE && r >= (sg ? -SAFE : 0)) return r + 0;
        }
        const x = BigInt(a);
        const y = BigInt(b);
        return lim(op === "+" ? x + y : op === "-" ? x - y : x * y, a, b);
      };
    }
    case "/":
      return (a, b) => {
        if (b === 0) return divZero(a, loc);
        if (typeof a === "number" && typeof b === "number") return (a - (a % b)) / b + 0;
        return lim(BigInt(a) / BigInt(b), a, b);
      };
    case "%":
      return (a, b) => {
        if (b === 0) return divZero(a, loc);
        if (typeof a === "number" && typeof b === "number") return (a % b) + 0;
        if (b === -1) return a === I64MIN ? overflow(a, "/", b, t, loc) : 0;
        return norm(BigInt(a) % BigInt(b), sg);
      };
    case "&":
      return (a, b) => (pos31(a) && pos31(b) ? a & b : norm(BigInt(a) & BigInt(b), sg));
    case "|":
      return (a, b) => (pos31(a) && pos31(b) ? a | b : norm(BigInt(a) | BigInt(b), sg));
    default:
      return (a, b) => (pos31(a) && pos31(b) ? a ^ b : norm(BigInt(a) ^ BigInt(b), sg));
  }
}

/** Operação binária entre dois operandos já convertidos para `t`. */
export function binary(op: string, t: CType, loc: Loc): Bin {
  const c = cat(t);
  if (c === "f") {
    const f = Math.fround;
    if (op === "+") return (a, b) => f(a + b);
    if (op === "-") return (a, b) => f(a - b);
    if (op === "*") return (a, b) => f(a * b);
    return (a, b) => f(a / b);
  }
  if (c === "d") {
    if (op === "+") return (a, b) => a + b;
    if (op === "-") return (a, b) => a - b;
    if (op === "*") return (a, b) => a * b;
    return (a, b) => a / b;
  }
  const it = t as IntT;
  if (c === "l" || c === "m") return asBin(wide(op, it, loc));
  const sg = c === "i";
  switch (op) {
    case "+":
      return sg
        ? (a, b) => {
            const r = a + b;
            return r === (r | 0) ? r : overflow(a, op, b, it, loc);
          }
        : (a, b) => (a + b) >>> 0;
    case "-":
      return sg
        ? (a, b) => {
            const r = a - b;
            return r === (r | 0) ? r : overflow(a, op, b, it, loc);
          }
        : (a, b) => (a - b) >>> 0;
    case "*":
      return sg
        ? (a, b) => {
            const r = a * b;
            return r <= 2147483647 && r >= -2147483648 ? r | 0 : overflow(a, op, b, it, loc);
          }
        : (a, b) => Math.imul(a, b) >>> 0;
    case "/":
      return sg
        ? (a, b) => {
            if (b === 0) return divZero(a, loc);
            if (b === -1 && a === -2147483648) return overflow(a, op, b, it, loc);
            return (a / b) | 0;
          }
        : (a, b) => (b === 0 ? divZero(a, loc) : (a / b) >>> 0);
    case "%":
      return sg
        ? (a, b) => {
            if (b === 0) return divZero(a, loc);
            if (b === -1 && a === -2147483648) return overflow(a, "/", b, it, loc);
            return (a % b) | 0;
          }
        : (a, b) => (b === 0 ? divZero(a, loc) : a % b);
    case "&":
      return sg ? (a, b) => a & b : (a, b) => (a & b) >>> 0;
    case "|":
      return sg ? (a, b) => a | b : (a, b) => (a | b) >>> 0;
    case "^":
      return sg ? (a, b) => a ^ b : (a, b) => (a ^ b) >>> 0;
    default:
      throw new Error(`operador ${op} (${NAMES[op] ?? ""})`);
  }
}

/** `a << n` ou `a >> n`; `t` é o tipo promovido de `a`. */
export function shift(op: "<<" | ">>", t: IntT, loc: Loc): Bin {
  const c = cat(t);
  const bits = t.size * 8;
  const bad = (a: W, n: W) => badShift(a, n, op, t, loc);
  if (c === "i")
    return op === "<<"
      ? (a, n) => {
          if (n < 0 || n > 31 || a < 0) return bad(a, n);
          const r = a * 2 ** n;
          return r <= 2147483647 ? r : bad(a, n);
        }
      : (a, n) => (n < 0 || n > 31 ? bad(a, n) : a >> n);
  if (c === "u")
    return op === "<<"
      ? (a, n) => (n < 0 || n > 31 ? bad(a, n) : (a << n) >>> 0)
      : (a, n) => (n < 0 || n > 31 ? bad(a, n) : a >>> n);
  const f: WBin =
    op === "<<"
      ? (a, n) => {
          if (n < 0 || n >= bits || (t.sg && a < 0)) return bad(a, n);
          if (typeof a === "number") {
            const r = a * 2 ** Number(n);
            if (r <= SAFE) return r;
          }
          const r = BigInt(a) << BigInt(n);
          if (t.sg && r > I64MAX) return bad(a, n);
          return norm(r, t.sg);
        }
      : (a, n) => {
          if (n < 0 || n >= bits) return bad(a, n);
          return typeof a === "number"
            ? Math.floor(a / 2 ** Number(n))
            : norm(a >> BigInt(n), t.sg);
        };
  return asBin(f);
}

export function negate(t: CType, loc: Loc): (a: number) => number {
  const c = cat(t);
  if (c === "f" || c === "d") return (a) => -a;
  if (c === "u") return (a) => -a >>> 0;
  if (c === "i")
    return (a) => {
      if (a === -2147483648) return negOverflow(a, t as IntT, loc);
      return -a | 0;
    };
  const sg = c === "l";
  const f = (a: W): W => {
    if (sg && a === I64MIN) return negOverflow(a, t as IntT, loc);
    return typeof a === "number" && (sg || a === 0) ? 0 - a : norm(-BigInt(a), sg);
  };
  return f as unknown as (a: number) => number;
}
function negOverflow(a: W, t: IntT, loc: Loc): never {
  const ty = typeName({ ...t, alias: undefined });
  throw new Fault(
    `O oposto de ${a} não cabe em \`${ty}\` (${range(t)}): é estouro com sinal, comportamento indefinido.`,
    `runtime error: negation of ${a} cannot be represented in type '${ty}'`,
    loc,
  );
}
export function bitNot(t: CType): (a: number) => number {
  const c = cat(t);
  if (c === "i") return (a) => ~a;
  if (c === "u") return (a) => ~a >>> 0;
  const f = (a: W): W =>
    c === "l" && typeof a === "number" ? -a - 1 : norm(~BigInt(a), c === "l");
  return f as unknown as (a: number) => number;
}

export function compare(op: string): Bin {
  switch (op) {
    case "<":
      return (a, b) => (a < b ? 1 : 0);
    case ">":
      return (a, b) => (a > b ? 1 : 0);
    case "<=":
      return (a, b) => (a <= b ? 1 : 0);
    case ">=":
      return (a, b) => (a >= b ? 1 : 0);
    case "==":
      return (a, b) => (a === b ? 1 : 0);
    default:
      return (a, b) => (a !== b ? 1 : 0);
  }
}

/** Corta um inteiro para a largura e o sinal de `t`. */
export function wrap(t: IntT): (a: number) => number {
  if (t.bool) return (a) => (a ? 1 : 0);
  const big = (f: (n: number) => number) => (a: number) =>
    f(typeof a === "number" ? a : Number(BigInt.asIntN(32, a as unknown as bigint)));
  switch (t.size) {
    case 1:
      return t.sg ? big((a) => (a << 24) >> 24) : big((a) => a & 255);
    case 2:
      return t.sg ? big((a) => (a << 16) >> 16) : big((a) => a & 65535);
    case 4:
      return t.sg ? big((a) => a | 0) : big((a) => a >>> 0);
    default: {
      const f = (a: W): W =>
        typeof a === "number" && (t.sg || a >= 0) ? a : norm(BigInt(a), t.sg);
      return f as unknown as (a: number) => number;
    }
  }
}

const inRange = (v: number, t: IntT): boolean => {
  const hi = 2 ** (t.size * 8 - (t.sg ? 1 : 0));
  return v < hi && v >= (t.sg ? -hi : 0);
};

/** Conversão entre tipos escalares. `null`: o valor não muda. */
export function convert(from: CType, to: CType, loc: Loc): ((a: number) => number) | null {
  if (to.k === "void") return null;
  if (to.k === "float") {
    if (from.k === "float") return to.size === 4 && from.size === 8 ? Math.fround : null;
    const big = from.k === "int" && from.size === 8;
    if (to.size === 4) return (a) => Math.fround(Number(a));
    return big ? (a) => Number(a) : null;
  }
  if (from.k === "float") {
    if (to.k !== "int") return null;
    if (to.bool) return (a) => (a !== 0 ? 1 : 0);
    const f = (a: number): W => {
      const v = Math.trunc(a) + 0;
      if (!inRange(v, to))
        throw new Fault(
          `O valor ${a} não cabe em \`${typeName(unqual(to))}\`. Converter um número com vírgula para um inteiro que não o comporta é comportamento indefinido: limite o valor antes.`,
          `runtime error: ${a} is outside the range of representable values of type '${typeName(unqual({ ...to, alias: undefined }))}'`,
          loc,
        );
      return Math.abs(v) <= SAFE ? v : norm(BigInt(v), to.sg);
    };
    return f as unknown as (a: number) => number;
  }
  if (to.k === "int") {
    if (from.k === "int") {
      if (to.bool) return from.bool ? null : wrap(to);
      const fits =
        from.sg === to.sg ? to.size >= from.size : !from.sg && to.sg && to.size > from.size;
      if (fits) return null;
    }
    return wrap(to);
  }
  // Para ponteiro: endereços cabem em `number`.
  return from.k === "int"
    ? (a) => (a < 0 ? Number(BigInt.asUintN(48, BigInt(a))) : Number(a))
    : null;
}

/** Promoções inteiras: tudo que é menor que `int` vira `int`. */
export function promoted(t: CType, INT: IntT): CType {
  return t.k === "int" && t.size < 4 ? INT : unqual({ ...t, alias: undefined, en: undefined });
}
export const isF = (t: CType): t is FloatT => t.k === "float";
