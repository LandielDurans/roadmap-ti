// Aritmética do bash: inteiros de 64 bits com sinal, precedência e atribuições do C.

export interface ArithEnv {
  get(name: string, index?: string): string;
  set(name: string, index: string | undefined, value: string): void;
}
export class ArithError extends Error {}

const TOKEN =
  /\s*(?:(0[xX][0-9a-fA-F]+|\d+#[0-9a-zA-Z@_]+|\d+)|([A-Za-z_]\w*)|(<<=|>>=|\*\*|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||[-+*/%&^|]=|[-+*/%<>=!~&^|?:,()[\]]))/y;
const wrap = (n: bigint) => BigInt.asIntN(64, n);
const LEVELS: string[][] = [
  ["||"],
  ["&&"],
  ["|"],
  ["^"],
  ["&"],
  ["==", "!="],
  ["<", ">", "<=", ">="],
  ["<<", ">>"],
  ["+", "-"],
  ["*", "/", "%"],
];

export function arith(src: string, env: ArithEnv, depth = 0): bigint {
  if (depth > 100) throw new ArithError(`${src}: expression recursion level exceeded`);
  // Como no bash, o espaço do fim aparece na mensagem de erro.
  const text = src.trimStart();
  if (text === "") return 0n;
  const toks: { t: "num" | "name" | "op"; s: string; at: number }[] = [];
  let pos = 0;
  while (pos < text.length) {
    TOKEN.lastIndex = pos;
    const m = TOKEN.exec(text);
    if (!m) {
      if (text.slice(pos).trim() === "") break;
      throw new ArithError(
        `${text}: syntax error: invalid arithmetic operator (error token is "${text.slice(pos).trimStart()}")`,
      );
    }
    const s = (m[1] ?? m[2] ?? m[3]) as string;
    toks.push({ t: m[1] ? "num" : m[2] ? "name" : "op", s, at: TOKEN.lastIndex - s.length });
    pos = TOKEN.lastIndex;
  }
  let i = 0;
  /** Só avalia o lado que o C avaliaria: `&&`, `||` e `?:` pulam atribuições. */
  let skip = 0;
  const peek = () => (toks[i]?.t === "op" ? toks[i]?.s : undefined);
  const fail = (what: string): never => {
    const at = toks[Math.min(i, toks.length - 1)]?.at ?? 0;
    throw new ArithError(`${text}: ${what} (error token is "${text.slice(at)}")`);
  };
  /** O bash corta o texto no fim do número que recusou. */
  const big = (s: string, at: number): never => {
    throw new ArithError(
      `${text.slice(0, at)}${s}: value too great for base (error token is "${s}")`,
    );
  };
  const num = (s: string, at: number): bigint => {
    const b = /^(\d+)#(.+)$/.exec(s);
    if (b) {
      const base = BigInt(b[1] as string);
      const digits = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ@_";
      if (base < 2n || base > 64n)
        throw new ArithError(`${text}: invalid arithmetic base (error token is "${s}")`);
      let n = 0n;
      for (const c of b[2] as string) {
        const d = BigInt(digits.indexOf(base <= 36n ? c.toLowerCase() : c));
        if (d >= base) big(s, at);
        n = n * base + d;
      }
      return wrap(n);
    }
    if (/^0[xX]/.test(s)) return wrap(BigInt(s));
    if (/^0\d/.test(s)) {
      if (/[89]/.test(s)) big(s, at);
      return wrap(BigInt(`0o${s.slice(1)}`));
    }
    return wrap(BigInt(s));
  };
  const value = (name: string, index?: string): bigint => {
    const v = env.get(name, index).trim();
    if (v === "") return 0n;
    return /^-?\d+$/.test(v) && !/^-?0\d/.test(v) ? wrap(BigInt(v)) : arith(v, env, depth + 1);
  };
  const store = (name: string, index: string | undefined, v: bigint) => {
    if (skip === 0) env.set(name, index, String(v));
    return v;
  };
  const bin = (op: string, a: bigint, b: bigint): bigint => {
    switch (op) {
      case "+":
        return wrap(a + b);
      case "-":
        return wrap(a - b);
      case "*":
        return wrap(a * b);
      case "/":
      case "%":
        if (b === 0n) {
          if (skip > 0) return 0n;
          i--;
          const at = toks[i]?.at ?? 0;
          throw new ArithError(`${text}: division by 0 (error token is "${text.slice(at)}")`);
        }
        return wrap(op === "/" ? a / b : a % b);
      case "<<":
        return wrap(a << (b & 63n));
      case ">>":
        return a >> (b & 63n);
      case "&":
        return a & b;
      case "|":
        return a | b;
      case "^":
        return a ^ b;
      case "==":
        return a === b ? 1n : 0n;
      case "!=":
        return a !== b ? 1n : 0n;
      case "<":
        return a < b ? 1n : 0n;
      case ">":
        return a > b ? 1n : 0n;
      case "<=":
        return a <= b ? 1n : 0n;
      default:
        return a >= b ? 1n : 0n;
    }
  };
  const primary = (): bigint => {
    const t = toks[i];
    if (!t) return fail("syntax error: operand expected");
    if (t.t === "num") {
      i++;
      return num(t.s, t.at);
    }
    if (t.t === "name") {
      i++;
      let index: string | undefined;
      if (peek() === "[") {
        const from = (toks[i]?.at ?? 0) + 1;
        let d = 0;
        do {
          if (peek() === "[") d++;
          if (peek() === "]") d--;
          i++;
        } while (d > 0 && i < toks.length);
        index = text.slice(from, toks[i - 1]?.at);
      }
      const op = peek();
      if (op === "++" || op === "--") {
        i++;
        const v = value(t.s, index);
        store(t.s, index, wrap(op === "++" ? v + 1n : v - 1n));
        return v;
      }
      if (op && /^(?:[-+*/%&^|]|<<|>>)?=$/.test(op)) {
        i++;
        const r = assign();
        return store(t.s, index, op === "=" ? r : bin(op.slice(0, -1), value(t.s, index), r));
      }
      return value(t.s, index);
    }
    if (t.s === "(") {
      i++;
      const v = comma();
      if (peek() !== ")") fail("missing `)'");
      i++;
      return v;
    }
    return fail("syntax error: operand expected");
  };
  const unary = (): bigint => {
    const op = peek();
    if (op === "++" || op === "--") {
      const n = toks[i + 1];
      if (n?.t === "name") {
        i += 2;
        return store(n.s, undefined, wrap(op === "++" ? value(n.s) + 1n : value(n.s) - 1n));
      }
      i++;
      return op === "--" ? unary() : unary();
    }
    if (op === "-" || op === "+" || op === "!" || op === "~") {
      i++;
      const v = unary();
      return op === "-" ? wrap(-v) : op === "+" ? v : op === "!" ? (v === 0n ? 1n : 0n) : ~v;
    }
    return primary();
  };
  const power = (): bigint => {
    const a = unary();
    if (peek() !== "**") return a;
    i++;
    const b = power();
    if (b < 0n)
      throw new ArithError(
        `${text}: exponent less than 0 (error token is "${text.slice(toks[i - 1]?.at ?? 0)}")`,
      );
    let r = 1n;
    for (let n = b; n > 0n && r !== 0n; n--) r = wrap(r * a);
    return r;
  };
  const level = (n: number): bigint => {
    const ops = LEVELS[n];
    if (!ops) return power();
    let a = level(n + 1);
    for (;;) {
      const op = peek();
      if (!op || !ops.includes(op)) return a;
      i++;
      if (op === "&&" || op === "||") {
        const done = op === "&&" ? a === 0n : a !== 0n;
        if (done) skip++;
        const b = level(n + 1);
        if (done) skip--;
        a = op === "&&" ? (a !== 0n && b !== 0n ? 1n : 0n) : a !== 0n || b !== 0n ? 1n : 0n;
      } else a = bin(op, a, level(n + 1));
    }
  };
  const ternary = (): bigint => {
    const c = level(0);
    if (peek() !== "?") return c;
    i++;
    if (c === 0n) skip++;
    const a = assign();
    if (c === 0n) skip--;
    if (peek() !== ":") fail("`:' expected for conditional expression");
    i++;
    if (c !== 0n) skip++;
    const b = assign();
    if (c !== 0n) skip--;
    return c !== 0n ? a : b;
  };
  const assign = (): bigint => ternary();
  const comma = (): bigint => {
    let v = assign();
    while (peek() === ",") {
      i++;
      v = assign();
    }
    return v;
  };
  const v = comma();
  if (i < toks.length)
    fail(
      /^(?:[-+*/%&^|]|<<|>>)?=$/.test(peek() ?? "")
        ? "attempted assignment to non-variable"
        : "syntax error in expression",
    );
  return v;
}
