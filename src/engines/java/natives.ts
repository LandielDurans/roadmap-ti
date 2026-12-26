// Métodos nativos da biblioteca. Chave: classe.metodo(tipos sem genéricos) ou só classe.metodo.
// Recebem os argumentos na ordem (o objeto primeiro) e nunca chamam código Java de volta.
import { type NativeTable, rt } from "./codegen";
import { type Long, normLong } from "./consts";
import { type Big, format } from "./format";
import type { Code } from "./ops";
import { CASE_INSENSITIVE, Regex, RxError, RxLimit, RxUnsupported } from "./regex";
import { BYTE, CHAR, type ClassSym, core, INT, isPrim, type Type, type VarSym } from "./types";
import { libClass } from "./universe";
import {
  Arr,
  Box,
  type Cells,
  doubleBits,
  doubleHash,
  floatBits,
  identityHash,
  intern,
  JStr,
  Obj,
  type Ref,
  strHash,
  type Value,
} from "./values";
import {
  current,
  ExitSignal,
  instOf,
  JavaThrow,
  LimitSignal,
  type Trace,
  typeName,
  typeOf,
  Unsupported,
} from "./vm";

const str = (s: string): JStr => new JStr(s);
const fail = (cls: string, msg: string | null = null): JavaThrow =>
  new JavaThrow(cls.includes(".") ? cls : `java.lang.${cls}`, msg);
const nfe = (msg: string | null): JavaThrow => fail("NumberFormatException", msg);
const need = <T>(v: T | null, act: string, what?: string): T => {
  if (v === null)
    throw fail("NullPointerException", what ? `${act} because "${what}" is null` : act);
  return v;
};
const strIndex = (i: number, n: number): JavaThrow =>
  fail("StringIndexOutOfBoundsException", `Index ${i} out of bounds for length ${n}`);
const strRange = (a: number, b: number, n: number): JavaThrow =>
  fail("StringIndexOutOfBoundsException", `Range [${a}, ${b}) out of bounds for length ${n}`);
const text = (s: string): JStr => {
  if (s.length > 50_000_000) throw new LimitSignal("memoria");
  return new JStr(s);
};
const strArr = (xs: readonly string[]): Arr => {
  current.alloc(xs.length);
  return new Arr(core().String.type, xs.map(str));
};

// ---------- Expressões regulares ----------
const rxCache = new Map<string, Regex>();
function rx(p: string, flags = 0): Regex {
  const key = `${flags}:${p}`;
  let r = rxCache.get(key);
  if (!r) {
    try {
      r = new Regex(p, flags);
    } catch (e) {
      if (e instanceof RxError) {
        const at = e.index >= 0 ? ` near index ${e.index}` : "";
        const caret = e.index >= 0 && e.index < p.length ? `\n${" ".repeat(e.index)}^` : "";
        throw fail("java.util.regex.PatternSyntaxException", `${e.desc}${at}\n${p}${caret}`);
      }
      if (e instanceof RxUnsupported) throw new Unsupported(`${e.message} em expressões regulares`);
      throw e;
    }
    rxCache.set(key, r);
  }
  return r;
}
function exec(r: Regex, s: string, from: number, mode: number): number[] | null {
  try {
    return r.exec(s, from, mode);
  } catch (e) {
    if (e instanceof RxLimit) throw new LimitSignal("passos");
    if (e instanceof RangeError) throw fail("StackOverflowError");
    throw e;
  }
}
function* findAll(r: Regex, s: string): Generator<number[]> {
  for (let at = 0; at <= s.length; ) {
    const g = exec(r, s, at, 0);
    if (!g) return;
    yield g;
    at = g[1] === g[0] ? (g[1] as number) + 1 : (g[1] as number);
  }
}
/** Troca `$1`, `${nome}` e `\x` do texto de substituição. */
function expand(t: string, s: string, g: readonly number[], r: Regex): string {
  let out = "";
  const add = (i: number): void => {
    if (i * 2 >= g.length) throw fail("IndexOutOfBoundsException", `No group ${i}`);
    if ((g[i * 2] as number) >= 0) out += s.slice(g[i * 2], g[i * 2 + 1]);
  };
  for (let i = 0; i < t.length; i++) {
    const c = t[i] as string;
    if (c === "\\") {
      if (++i === t.length)
        throw fail("IllegalArgumentException", "character to be escaped is missing");
      out += t[i];
    } else if (c === "$") {
      if (++i === t.length)
        throw fail("IllegalArgumentException", "Illegal group reference: group index is missing");
      if (t[i] === "{") {
        const end = t.indexOf("}", i);
        const name = t.slice(i + 1, end < 0 ? undefined : end);
        if (end < 0)
          throw fail("IllegalArgumentException", "named capturing group is missing trailing '}'");
        const k = r.names.get(name);
        if (k === undefined) throw fail("IllegalArgumentException", `No group with name {${name}}`);
        add(k);
        i = end;
        continue;
      }
      if (!/\d/.test(t[i] as string))
        throw fail("IllegalArgumentException", "Illegal group reference");
      let k = Number(t[i]);
      while (/\d/.test(t[i + 1] ?? "") && k * 10 + Number(t[i + 1]) <= r.groups)
        k = k * 10 + Number(t[++i]);
      add(k);
    } else out += c;
  }
  return out;
}
function replaceRx(s: string, p: string, t: string, all: boolean): JStr {
  const r = rx(p);
  let out = "";
  let last = 0;
  for (const g of findAll(r, s)) {
    out += s.slice(last, g[0]) + expand(t, s, g, r);
    last = g[1] as number;
    if (!all) break;
  }
  return text(out + s.slice(last));
}
function split(s: JStr, p: string, limit: number): Arr {
  const t = s.s;
  const list: string[] = [];
  let index = 0;
  for (const g of findAll(rx(p), t)) {
    if (limit > 0 && list.length === limit - 1) break;
    if (index === 0 && g[0] === 0 && g[1] === 0) continue;
    list.push(t.slice(index, g[0]));
    index = g[1] as number;
  }
  if (index === 0) return new Arr(core().String.type, [s]);
  list.push(t.slice(index));
  if (limit === 0) while (list.length > 0 && list.at(-1) === "") list.pop();
  return strArr(list);
}

// ---------- Números ----------
function parseInteger(s: JStr | null, radix: number, bits: 32 | 64): bigint {
  if (s === null) throw nfe("Cannot parse null string");
  const t = s.s;
  const err = nfe(`For input string: "${t}"${radix === 10 ? "" : ` under radix ${radix}`}`);
  const m = /^([+-]?)([0-9a-zA-Z]+)$/.exec(t);
  if (!m) throw err;
  let v = 0n;
  if (radix === 10 && /^\d+$/.test(m[2] as string)) v = BigInt(m[2] as string);
  else
    for (const c of m[2] as string) {
      const d = digitOf(c.charCodeAt(0));
      if (d < 0 || d >= radix) throw err;
      v = v * BigInt(radix) + BigInt(d);
    }
  if (m[1] === "-") v = -v;
  if (BigInt.asIntN(bits, v) !== v) throw err;
  return v;
}
const digitOf = (c: number): number =>
  c >= 48 && c <= 57 ? c - 48 : c >= 97 && c <= 122 ? c - 87 : c >= 65 && c <= 90 ? c - 55 : -1;
function parseDouble(s: JStr | null): number {
  if (s === null)
    throw fail("NullPointerException", 'Cannot invoke "String.trim()" because "in" is null');
  const t = s.s.replace(/^[\0- ]+|[\0- ]+$/g, "");
  if (t === "") throw nfe("empty String");
  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[fFdD]?$/.test(t))
    return Number(t.replace(/[fFdD]$/, ""));
  if (/^[+-]?NaN$/.test(t)) return Number.NaN;
  if (/^[+-]?Infinity$/.test(t))
    return t[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  const h = /^([+-]?)0[xX]([0-9a-fA-F]*)\.?([0-9a-fA-F]*)[pP]([+-]?\d+)[fFdD]?$/.exec(t);
  if (h && (h[2] || h[3])) {
    const v =
      Number(BigInt(`0x${h[2]}${h[3]}`)) * 2 ** (Number(h[4]) - 4 * (h[3] as string).length);
    return h[1] === "-" ? -v : v;
  }
  throw nfe(`For input string: "${s.s}"`);
}
const u32 = (v: number): number => v >>> 0;
const u64 = (v: Long): bigint => BigInt.asUintN(64, BigInt(v));
const bitCount = (t: string): number => t.replaceAll("0", "").length;
/** Math.round de Java: floor(x + 1/2) sem erro de arredondamento. */
function round(d: number, lo: bigint, hi: bigint): Long {
  if (Number.isNaN(d)) return 0;
  if (d >= Number(hi)) return normLong(hi);
  if (d <= Number(lo)) return normLong(lo);
  const f = Math.floor(d);
  const r = d - f >= 0.5 ? f + 1 : f;
  return Math.abs(r) <= Number.MAX_SAFE_INTEGER ? r + 0 : normLong(BigInt(r));
}
const fdv = new DataView(new ArrayBuffer(8));
function step(d: number, up: boolean): number {
  if (Number.isNaN(d) || d === (up ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY)) return d;
  if (d === 0) return up ? Number.MIN_VALUE : -Number.MIN_VALUE;
  fdv.setFloat64(0, d);
  const b = fdv.getBigInt64(0);
  fdv.setBigInt64(0, d > 0 === up ? b + 1n : b - 1n);
  return fdv.getFloat64(0);
}

// ---------- BigInteger e BigDecimal ----------
const make = (cls: string, x: unknown): Obj => {
  const o = current.instance(libClass(cls) as ClassSym);
  o.x = x;
  return o;
};
const BI = "java.math.BigInteger";
const BD = "java.math.BigDecimal";
const limitBig = (v: bigint): bigint => {
  // 2^2_000_000 já não é um número de exercício: vira limite do motor.
  if (v > BIG || v < -BIG) throw new LimitSignal("memoria");
  return v;
};
const BIG = 1n << 2_000_000n;
const bi = (v: bigint): Obj => make(BI, limitBig(v));
const iv = (o: Value): bigint =>
  need(o as Obj | null, 'Cannot read field "signum"', "val").x as bigint;
const bd = (u: bigint, s: number): Obj => make(BD, { u: limitBig(u), s });
const dv = (o: Value): Big => need(o as Obj | null, 'Cannot read field "scale"', "val").x as Big;
const p10 = (n: number): bigint => {
  if (n > 600_000) throw new LimitSignal("memoria");
  return 10n ** BigInt(n);
};
const abs = (v: bigint): bigint => (v < 0n ? -v : v);
const RN = (): JavaThrow => fail("ArithmeticException", "Rounding necessary");
/** Divide com o arredondamento de RoundingMode (na ordem do enum). */
function divRound(n0: bigint, d0: bigint, mode: number): bigint {
  const n = d0 < 0n ? -n0 : n0;
  const d = abs(d0);
  const q = n / d;
  const r = n % d;
  if (r === 0n) return q;
  const sign = n < 0n ? -1n : 1n;
  const twice = abs(r) * 2n;
  let inc: boolean;
  switch (mode) {
    case 0:
      inc = true;
      break;
    case 1:
      inc = false;
      break;
    case 2:
      inc = sign > 0n;
      break;
    case 3:
      inc = sign < 0n;
      break;
    case 4:
      inc = twice >= d;
      break;
    case 5:
      inc = twice > d;
      break;
    case 6:
      inc = twice > d || (twice === d && (q & 1n) === 1n);
      break;
    default:
      throw RN();
  }
  return inc ? q + sign : q;
}
const rescale = (x: Big, s: number, mode: number): bigint =>
  s >= x.s ? x.u * p10(s - x.s) : divRound(x.u, p10(x.s - s), mode);
const align = (a: Big, b: Big): [bigint, bigint, number] => {
  const s = Math.max(a.s, b.s);
  return [a.u * p10(s - a.s), b.u * p10(s - b.s), s];
};
const digits = (v: bigint): number => (v < 0n ? v.toString().length - 1 : v.toString().length);
function strip(u0: bigint, s0: number, to: number): [bigint, number] {
  let u = u0;
  let s = s0;
  while (s > to && u % 10n === 0n) {
    u /= 10n;
    s--;
  }
  return [u, s];
}
function bdText(x: Big): string {
  if (x.s === 0) return x.u.toString();
  const neg = x.u < 0n ? "-" : "";
  const c = abs(x.u).toString();
  const adj = -x.s + (c.length - 1);
  if (x.s > 0 && adj >= -6) return neg + plain(c, x.s);
  const m = c.length > 1 ? `${c[0]}.${c.slice(1)}` : c;
  return `${neg}${m}${adj !== 0 ? `E${adj > 0 ? "+" : ""}${adj}` : ""}`;
}
const plain = (c: string, s: number): string => {
  if (s <= 0) return c === "0" ? "0" : c + "0".repeat(-s);
  const t = c.padStart(s + 1, "0");
  return `${t.slice(0, -s)}.${t.slice(-s)}`;
};
function bdParse(s: string): Big {
  const m = /^([+-]?)(?:(\d+)\.?(\d*)|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!m) {
    const c = /^[+-]?\d*\.?\d*([^\d.eE+-])/.exec(s)?.[1];
    throw nfe(
      c && s !== ""
        ? `Character ${c} is neither a decimal digit number, decimal point, nor "e" notation exponential mark.`
        : null,
    );
  }
  const int = m[2] ?? "";
  const frac = m[3] ?? m[4] ?? "";
  const u = BigInt(int + frac || "0");
  const e = Number(m[5] ?? 0);
  if (Math.abs(e) > 2147483647) throw nfe("Too many nonzero exponent digits.");
  return { u: m[1] === "-" ? -u : u, s: frac.length - e };
}
function bdExact(d: number): Big {
  if (!Number.isFinite(d)) throw nfe("Infinite or NaN");
  if (d === 0) return { u: 0n, s: 0 };
  const b = doubleBits(Math.abs(d));
  const e0 = Number(b >> 52n);
  let m = (b & ((1n << 52n) - 1n)) | (e0 === 0 ? 0n : 1n << 52n);
  let e = (e0 === 0 ? 1 : e0) - 1075;
  while (e < 0 && (m & 1n) === 0n) {
    m >>= 1n;
    e++;
  }
  const u = e >= 0 ? m << BigInt(e) : m * 5n ** BigInt(-e);
  return { u: d < 0 ? -u : u, s: e >= 0 ? 0 : -e };
}
function bdDivPrec(a: Big, b: Big, p: number, mode: number): Obj {
  const pref = a.s - b.s;
  if (a.u === 0n) return bd(0n, pref);
  let sc = p - (digits(a.u) - digits(b.u));
  for (;;) {
    const n = sc >= 0 ? a.u * p10(sc) : a.u;
    const d = sc >= 0 ? b.u : b.u * p10(-sc);
    const q = divRound(n, d, mode);
    if (digits(q) > p) {
      sc--;
      continue;
    }
    if (n % d === 0n) return bd(...strip(q, sc + pref, pref));
    return bd(q, sc + pref);
  }
}
const magHash = (v: bigint): number => {
  const t = abs(v).toString(16);
  let h = 0;
  const first = t.length % 8;
  if (first) h = Number.parseInt(t.slice(0, first), 16) | 0;
  for (let i = first; i < t.length; i += 8)
    h = (Math.imul(31, h) + Number.parseInt(t.slice(i, i + 8), 16)) | 0;
  return v < 0n ? -h | 0 : h;
};
function modPow(b0: bigint, e0: bigint, m: bigint): bigint {
  let r = 1n % m;
  let b = ((b0 % m) + m) % m;
  for (let e = e0; e > 0n; e >>= 1n) {
    if (e & 1n) r = (r * b) % m;
    b = (b * b) % m;
  }
  return r;
}
function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  const ps = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n];
  for (const p of ps) if (n % p === 0n) return n === p;
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }
  next: for (const a of ps) {
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < s; i++) {
      x = (x * x) % n;
      if (x === n - 1n) continue next;
    }
    return false;
  }
  return true;
}
function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

// ---------- Entrada padrão e Scanner ----------
interface Scan {
  text: string | null;
  pos: number;
}
const scan = (o: Obj): { s: string; at: number; set(n: number): void } => {
  const x = o.x as Scan;
  if (x.text === null) {
    const vm = current;
    return { s: vm.stdin, at: vm.stdinPos, set: (n) => (vm.stdinPos = n) };
  }
  return { s: x.text, at: x.pos, set: (n) => (x.pos = n) };
};
const WS = /[\s\p{Cc}]/u;
function token(o: Obj, take: boolean): JStr | null {
  const { s, at, set } = scan(o);
  let i = at;
  while (i < s.length && WS.test(s[i] as string)) i++;
  if (i >= s.length) return null;
  let j = i;
  while (j < s.length && !WS.test(s[j] as string)) j++;
  if (take) set(j);
  return str(s.slice(i, j));
}
function readLine(s: string, at: number): { line: string; next: number } | null {
  if (at >= s.length) return null;
  const m = /\r\n|[\n\r\u2028\u2029\u0085]/g;
  m.lastIndex = at;
  const e = m.exec(s);
  return e
    ? { line: s.slice(at, e.index), next: e.index + e[0].length }
    : { line: s.slice(at), next: s.length };
}

// ---------- Texto ----------
const JWS = (c: number): boolean =>
  (c >= 9 && c <= 13) ||
  (c >= 28 && c <= 32) ||
  c === 0x1680 ||
  (c >= 0x2000 && c <= 0x200a && c !== 0x2007) ||
  c === 0x2028 ||
  c === 0x2029 ||
  c === 0x205f ||
  c === 0x3000;
function stripWs(s: string, lead: boolean, trail: boolean): string {
  let a = 0;
  let b = s.length;
  if (lead) while (a < b && JWS(s.charCodeAt(a))) a++;
  if (trail) while (b > a && JWS(s.charCodeAt(b - 1))) b--;
  return s.slice(a, b);
}
const linesOf = (s: string): string[] => {
  const r = s.split(/\r\n|\r|\n/);
  if (r.at(-1) === "") r.pop();
  return r;
};
const is = (re: RegExp) => (c: number) => re.test(String.fromCodePoint(c));
const S = (o: Obj): string => (o.x as string | undefined) ?? "";
const setS = (o: Obj, s: string): Obj => {
  if (s.length > 50_000_000) throw new LimitSignal("memoria");
  o.x = s;
  return o;
};
const chars = (a: Arr | null): string => {
  const c = need(a, "Cannot read the array length", "value").a as Uint16Array;
  let r = "";
  for (let i = 0; i < c.length; i += 4096) r += String.fromCharCode(...c.subarray(i, i + 4096));
  return r;
};
function cmpStr(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const d = a.charCodeAt(i) - b.charCodeAt(i);
    if (d !== 0) return d;
  }
  return a.length - b.length;
}
const fold = (s: string): string => {
  let r = "";
  for (const c of s) {
    const u = c.toUpperCase();
    const l = (u.length === c.length ? u : c).toLowerCase();
    r += l.length === c.length ? l : c;
  }
  return r;
};
const code1 = (c: number, f: (s: string) => string): number => {
  const r = f(String.fromCodePoint(c));
  const p = r.codePointAt(0) as number;
  return r.length === (p > 0xffff ? 2 : 1) ? p : c;
};

// ---------- Datas ----------
const NAMES: Record<string, Record<string, string[]>> = {
  en: {
    M: "January February March April May June July August September October November December".split(
      " ",
    ),
    m: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
    D: "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(" "),
    d: "Mon Tue Wed Thu Fri Sat Sun".split(" "),
  },
  pt: {
    M: "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(
      " ",
    ),
    m: "jan. fev. mar. abr. mai. jun. jul. ago. set. out. nov. dez.".split(" "),
    D: "segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado domingo".split(" "),
    d: "seg. ter. qua. qui. sex. sáb. dom.".split(" "),
  },
};
function dateName(lang: string, kind: string, i: number, style: string): string {
  const t = NAMES[lang === "" ? "en" : lang];
  if (!t) throw new Unsupported(`nomes de datas no idioma \`${lang}\``);
  if (lang === "") throw new Unsupported("nomes de datas com `Locale.ROOT`");
  if (style.startsWith("NARROW"))
    return ((t[kind] as string[])[i] as string)[0]?.toUpperCase() as string;
  return (t[style.startsWith("SHORT") ? kind.toLowerCase() : kind] as string[])[i] as string;
}
interface Piece {
  k: string;
  n: number;
  opt: boolean;
}
const DATE = "yuMdE";
const FIELD: Record<string, string> = {
  y: "YearOfEra",
  u: "Year",
  M: "MonthOfYear",
  d: "DayOfMonth",
  E: "DayOfWeek",
  D: "DayOfYear",
  H: "HourOfDay",
  h: "ClockHourOfAmPm",
  m: "MinuteOfHour",
  s: "SecondOfMinute",
  S: "NanoOfSecond",
  a: "AmPmOfDay",
};
function pattern(p: string): Piece[] {
  const out: Piece[] = [];
  let opt = false;
  for (let i = 0; i < p.length; i++) {
    const c = p[i] as string;
    if (c === "'") {
      let t = "";
      let j = i + 1;
      for (; j < p.length; j++) {
        if (p[j] === "'") {
          if (p[j + 1] !== "'") break;
          j++;
        }
        t += p[j];
      }
      if (j >= p.length)
        throw fail(
          "IllegalArgumentException",
          `Pattern ends with an incomplete string literal: ${p}`,
        );
      out.push({ k: `'${t === "" ? "'" : t}`, n: 0, opt });
      i = j;
    } else if (/[a-zA-Z]/.test(c)) {
      let n = 1;
      while (p[i + n] === c) n++;
      if (!(c in FIELD)) {
        if ("GQqYwWecVvzOXxZKkAnNBLFgr".includes(c))
          throw new Unsupported(`a letra \`${c}\` em \`DateTimeFormatter\``);
        throw fail("IllegalArgumentException", `Unknown pattern letter: ${c}`);
      }
      if ("dHhms".includes(c) && n > 2)
        throw fail("IllegalArgumentException", `Too many pattern letters: ${c}`);
      out.push({ k: c, n, opt });
      i += n - 1;
    } else if (c === "[") opt = true;
    else if (c === "]") opt = false;
    else if ("{}#".includes(c))
      throw fail("IllegalArgumentException", `Pattern includes reserved character: '${c}'`);
    else out.push({ k: `'${c}`, n: 0, opt });
  }
  return out;
}
const pad = (v: number, n: number): string => String(v).padStart(n, "0");

// ---------- Ordenação nativa ----------
function sortCells(a: Cells, from: number, to: number, cmp?: (x: Value, y: Value) => number): void {
  if (Array.isArray(a)) {
    const part = a.slice(from, to).sort(cmp);
    for (let i = 0; i < part.length; i++) a[from + i] = part[i] as Value;
  } else (a.subarray(from, to) as Float64Array).sort();
}
const cmpNum = (x: Value, y: Value): number => {
  const a = x as number;
  const b = y as number;
  if (a < b) return -1;
  if (a > b) return 1;
  if (a === b && a !== 0) return 0;
  // -0.0 vem antes de 0.0 e NaN vai para o fim, como Double.compare.
  if (a === b) return Object.is(a, b) ? 0 : Object.is(a, -0) ? -1 : 1;
  return Number.isNaN(a) ? (Number.isNaN(b) ? 0 : 1) : -1;
};

function wrapper(cls: string): NativeTable {
  const k = `java.lang.${cls}`;
  return {
    [`${k}.$v`]: (o: Box) => o.v,
    [`${k}.booleanValue`]: (o: Box) => o.v,
    [`${k}.charValue`]: (o: Box) => o.v,
    [`${k}.equals`]: (o: Box, x: Value) => x instanceof Box && x.c === o.c && Object.is(x.v, o.v),
  };
}
const typeArg = (o: Obj): Type => o.x as Type;
const symArg = (o: Obj): ClassSym | null => {
  const t = typeArg(o);
  return t.tag === "class" ? t.sym : null;
};
const simple = (t: Type): string =>
  t.tag === "array"
    ? `${simple(t.elem)}[]`
    : t.tag === "class"
      ? t.sym.anon
        ? ""
        : t.sym.name
      : typeName(t);
const canonical = (t: Type): string | null => {
  if (t.tag === "array") {
    const e = canonical(t.elem);
    return e === null ? null : `${e}[]`;
  }
  return t.tag === "class" ? (t.sym.local ? null : t.sym.full) : typeName(t);
};
const frames = (o: Obj): { c: string; m: string; l: number }[] => {
  const t = o.x as Trace | undefined;
  const out: { c: string; m: string; l: number }[] = [];
  if (t)
    for (const [i, code] of t.codes.entries()) {
      if (code.hidden || code.m?.name.startsWith("$")) continue;
      const dot = code.name.lastIndexOf(".");
      const l = lineAt(code, t.pcs[i] as number);
      out.push({ c: code.name.slice(0, dot), m: code.name.slice(dot + 1), l });
    }
  return out;
};
/** Linha do código da pessoa para uma posição do programa. */
export function lineAt(code: Code, pc: number): number {
  const ls = code.lines;
  let r = 0;
  for (let i = 0; i < ls.length && (ls[i] as number) <= pc; i += 2) r = ls[i + 1] as number;
  return r;
}
export const userFrames = frames;

const M = (f: (...x: number[]) => number) => (a: number, b: number) => f(a, b);

export const NATIVES: NativeTable = {
  // ---------- Object, Class, Enum ----------
  "java.lang.Object.getClass": (o: Ref) =>
    current.classObj(o instanceof Obj ? o.c.type : typeOf(o)),
  "java.lang.Object.hashCode": (o: Obj) => identityHash(o),
  "java.lang.Object.clone": (o: Ref) => {
    if (o instanceof Arr) return new Arr(o.t, o.a.slice());
    if (!o.c.isSubclassOf(core().Cloneable)) throw fail("CloneNotSupportedException", o.c.bin);
    const r = new Obj(o.c, (o as Obj).f.slice());
    r.x = (o as Obj).x;
    return r;
  },
  "java.lang.Class.getName": (o: Obj) => str(typeName(typeArg(o))),
  "java.lang.Class.getSimpleName": (o: Obj) => str(simple(typeArg(o))),
  "java.lang.Class.getCanonicalName": (o: Obj) => {
    const n = canonical(typeArg(o));
    return n === null ? null : str(n);
  },
  "java.lang.Class.getTypeName": (o: Obj) => {
    let t = typeArg(o);
    let d = "";
    while (t.tag === "array") {
      t = t.elem;
      d += "[]";
    }
    return str(typeName(t) + d);
  },
  "java.lang.Class.getPackageName": (o: Obj) => {
    let c = symArg(o);
    if (!c) return str("java.lang");
    while (c.outer) c = c.outer;
    return str(c.pkg);
  },
  "java.lang.Class.isInstance": (o: Obj, v: Value) => instOf(v, typeArg(o)),
  "java.lang.Class.isInterface": (o: Obj) => symArg(o)?.isInterface ?? false,
  "java.lang.Class.isArray": (o: Obj) => typeArg(o).tag === "array",
  "java.lang.Class.isPrimitive": (o: Obj) => isPrim(typeArg(o)),
  "java.lang.Class.isEnum": (o: Obj) => symArg(o)?.kind === "enum",
  "java.lang.Class.isRecord": (o: Obj) => symArg(o)?.kind === "record",
  "java.lang.Class.getSuperclass": (o: Obj) => {
    const t = typeArg(o);
    if (t.tag === "array") return current.classObj(core().Object.type);
    if (t.tag !== "class" || t.sym.isInterface || !t.sym.sup) return null;
    return current.classObj(t.sym.sup.sym.type);
  },
  "java.lang.Enum.getDeclaringClass": (o: Obj) => {
    const s = o.c.sup?.sym as ClassSym;
    return current.classObj(s === core().Enum ? o.c.type : s.type);
  },
  "java.lang.Enum.$values": (o: Obj) => {
    const c = symArg(o);
    if (c?.kind !== "enum") return null;
    current.ready(c);
    const v = c.fields.get("$VALUES") as VarSym;
    const a = rt(c).statics[v.idx] as Arr;
    return new Arr(a.t, a.a.slice());
  },

  // ---------- System ----------
  "java.lang.System.currentTimeMillis": () => Date.now(),
  "java.lang.System.nanoTime": () => Math.round(performance.now() * 1e6),
  "java.lang.System.identityHashCode": (o: Value) =>
    o === null ? 0 : o instanceof JStr ? strHash(o) ^ 0x5bd1e995 : identityHash(o as Obj),
  "java.lang.System.exit": (n: number) => {
    throw new ExitSignal(n);
  },
  "java.lang.System.$unsupported": (s: JStr) => {
    throw new Unsupported(`\`${s.s}\``);
  },
  "java.lang.System.arraycopy": (s: Value, sp: number, d: Value, dp: number, n: number) => {
    if (s === null || d === null) throw fail("NullPointerException");
    if (!(s instanceof Arr))
      throw fail(
        "ArrayStoreException",
        `arraycopy: source type ${typeName(typeOf(s as Ref))} is not an array`,
      );
    if (!(d instanceof Arr))
      throw fail(
        "ArrayStoreException",
        `arraycopy: destination type ${typeName(typeOf(d as Ref))} is not an array`,
      );
    const prim = isPrim(s.t) || isPrim(d.t);
    const nm = (t: Type): string => (isPrim(t) ? `${typeName(t)}[]` : "object array[]");
    if (prim && typeName(s.t) !== typeName(d.t))
      throw fail(
        "ArrayStoreException",
        `arraycopy: type mismatch: can not copy ${nm(s.t)} into ${nm(d.t)}`,
      );
    const what = (a: Arr): string =>
      isPrim(a.t) ? `${typeName(a.t)}[${a.a.length}]` : `object array[${a.a.length}]`;
    const oob = (m: string): JavaThrow => fail("ArrayIndexOutOfBoundsException", `arraycopy: ${m}`);
    if (sp < 0) throw oob(`source index ${sp} out of bounds for ${what(s)}`);
    if (dp < 0) throw oob(`destination index ${dp} out of bounds for ${what(d)}`);
    if (n < 0) throw oob(`length ${n} is negative`);
    if (sp + n > s.a.length) throw oob(`last source index ${sp + n} out of bounds for ${what(s)}`);
    if (dp + n > d.a.length)
      throw oob(`last destination index ${dp + n} out of bounds for ${what(d)}`);
    const a = s.a;
    const b = d.a;
    if (!Array.isArray(a)) {
      (b as Int32Array).set((a as Int32Array).subarray(sp, sp + n), dp);
      return undefined;
    }
    const c = b as Value[];
    const check = !prim && !(d.t.tag === "class" && d.t.sym === core().Object) && s.t !== d.t;
    const put = (i: number): void => {
      const v = a[sp + i] as Value;
      if (check && v !== null && !instOf(v, d.t))
        throw fail(
          "ArrayStoreException",
          `arraycopy: element type mismatch: can not cast one of the elements of ${typeName(s.t)}[] to the type of the destination array, ${typeName(d.t)}`,
        );
      c[dp + i] = v;
    };
    if (a === c && sp < dp) for (let i = n - 1; i >= 0; i--) put(i);
    else for (let i = 0; i < n; i++) put(i);
    return undefined;
  },
  "java.io.InputStream.$In.read": () => readByte(),
  "java.io.InputStreamReader.read": () => readByte(),
  "java.io.InputStreamReader.$line": () => {
    const l = readLine(current.stdin, current.stdinPos);
    if (!l) return null;
    current.stdinPos = l.next;
    return str(l.line);
  },
  "java.io.PrintStream.$w": (_o: Obj, err: boolean, s: JStr) => {
    if (!err || current.errToOut) current.print(s.s);
  },

  // ---------- Wrappers ----------
  ...wrapper("Integer"),
  ...wrapper("Long"),
  ...wrapper("Short"),
  ...wrapper("Byte"),
  ...wrapper("Double"),
  ...wrapper("Float"),
  ...wrapper("Boolean"),
  ...wrapper("Character"),
  "java.lang.Integer.$new": (v: number) => new Box(core().Integer, v),
  "java.lang.Long.$new": (v: number | bigint) => new Box(core().Long, v),
  "java.lang.Short.$new": (v: number) => new Box(core().Short, v),
  "java.lang.Byte.$new": (v: number) => new Box(core().Byte, v),
  "java.lang.Double.$new": (v: number) => new Box(core().Double, v),
  "java.lang.Float.$new": (v: number) => new Box(core().Float, v),
  "java.lang.Boolean.$new": (v: boolean) => new Box(core().Boolean, v),
  "java.lang.Character.$new": (v: number) => new Box(core().Character, v),
  "java.lang.Integer.toString": (v: number, r: number) =>
    str(v.toString(r >= 2 && r <= 36 ? r : 10)),
  "java.lang.Integer.toHexString": (v: number) => str(u32(v).toString(16)),
  "java.lang.Integer.toOctalString": (v: number) => str(u32(v).toString(8)),
  "java.lang.Integer.toBinaryString": (v: number) => str(u32(v).toString(2)),
  "java.lang.Integer.parseInt": (s: JStr | null, r = 10) => Number(parseInteger(s, r, 32)),
  "java.lang.Integer.bitCount": (v: number) => bitCount(u32(v).toString(2)),
  "java.lang.Integer.reverse": (v: number) =>
    Number.parseInt([...u32(v).toString(2).padStart(32, "0")].reverse().join(""), 2) | 0,
  "java.lang.Integer.highestOneBit": (v: number) => (v === 0 ? 0 : (1 << (31 - Math.clz32(v))) | 0),
  "java.lang.Integer.lowestOneBit": (v: number) => v & -v,
  "java.lang.Integer.numberOfLeadingZeros": (v: number) => Math.clz32(v),
  "java.lang.Integer.numberOfTrailingZeros": (v: number) =>
    v === 0 ? 32 : 31 - Math.clz32(v & -v),
  "java.lang.Long.toString": (v: Long, r: number) => str(v.toString(r >= 2 && r <= 36 ? r : 10)),
  "java.lang.Long.toHexString": (v: Long) => str(u64(v).toString(16)),
  "java.lang.Long.toOctalString": (v: Long) => str(u64(v).toString(8)),
  "java.lang.Long.toBinaryString": (v: Long) => str(u64(v).toString(2)),
  "java.lang.Long.parseLong": (s: JStr | null, r = 10) => normLong(parseInteger(s, r, 64)),
  "java.lang.Long.bitCount": (v: Long) => bitCount(u64(v).toString(2)),
  "java.lang.Long.numberOfLeadingZeros": (v: Long) =>
    64 - (u64(v) === 0n ? 0 : u64(v).toString(2).length),
  "java.lang.Long.numberOfTrailingZeros": (v: Long) =>
    u64(v) === 0n ? 64 : (/0*$/.exec(u64(v).toString(2)) as RegExpExecArray)[0].length,
  "java.lang.Double.parseDouble": parseDouble,
  "java.lang.Double.hashCode(double)": (d: number) => doubleHash(d),
  "java.lang.Double.doubleToLongBits": (d: number) => normLong(doubleBits(d)),
  "java.lang.Double.longBitsToDouble": (v: number | bigint) => {
    const d = new DataView(new ArrayBuffer(8));
    d.setBigInt64(0, BigInt(v));
    return d.getFloat64(0);
  },
  "java.lang.Double.compare": cmpNum,
  "java.lang.Float.parseFloat": (s: JStr | null) => Math.fround(parseDouble(s)),
  "java.lang.Float.hashCode(float)": (d: number) => floatBits(d),
  "java.lang.Character.toString(int)": (c: number) => {
    if (c < 0 || c > 0x10ffff)
      throw fail(
        "IllegalArgumentException",
        `Not a valid Unicode code point: 0x${u32(c).toString(16).toUpperCase()}`,
      );
    return str(String.fromCodePoint(c));
  },
  "java.lang.Character.isLowerCase": is(/^\p{Lowercase}$/u),
  "java.lang.Character.isUpperCase": is(/^\p{Uppercase}$/u),
  "java.lang.Character.isDigit": is(/^\p{Nd}$/u),
  "java.lang.Character.isLetter": is(/^\p{L}$/u),
  "java.lang.Character.isLetterOrDigit": is(/^[\p{L}\p{Nd}]$/u),
  "java.lang.Character.isAlphabetic": is(/^\p{Alphabetic}$/u),
  "java.lang.Character.isWhitespace": JWS,
  "java.lang.Character.isSpaceChar": is(/^\p{Z}$/u),
  "java.lang.Character.toLowerCase": (c: number) => code1(c, (s) => s.toLowerCase()),
  "java.lang.Character.toUpperCase": (c: number) => code1(c, (s) => s.toUpperCase()),
  "java.lang.Character.digit": (c: number, r: number) => {
    const d = digitOf(c);
    return d >= 0 && d < r ? d : -1;
  },

  // ---------- Math ----------
  "java.lang.Math.sin": Math.sin,
  "java.lang.Math.log1p": Math.log1p,
  "java.lang.Math.expm1": Math.expm1,
  "java.lang.Math.copySign": (a: number, b: number) =>
    b < 0 || Object.is(b, -0) ? -Math.abs(a) : Math.abs(a),
  "java.lang.Math.cos": Math.cos,
  "java.lang.Math.tan": Math.tan,
  "java.lang.Math.asin": Math.asin,
  "java.lang.Math.acos": Math.acos,
  "java.lang.Math.atan": Math.atan,
  "java.lang.Math.sinh": Math.sinh,
  "java.lang.Math.cosh": Math.cosh,
  "java.lang.Math.tanh": Math.tanh,
  "java.lang.Math.exp": Math.exp,
  "java.lang.Math.log": Math.log,
  "java.lang.Math.log10": Math.log10,
  "java.lang.Math.sqrt": Math.sqrt,
  "java.lang.Math.cbrt": Math.cbrt,
  "java.lang.Math.ceil": Math.ceil,
  "java.lang.Math.floor": Math.floor,
  "java.lang.Math.rint": (d: number) => {
    const f = Math.floor(d);
    const r = d - f;
    if (r < 0.5) return f === 0 && d < 0 ? -0 : f;
    if (r > 0.5) return f + 1 === 0 ? -0 : f + 1;
    const e = f % 2 === 0 ? f : f + 1;
    return e === 0 && d < 0 ? -0 : e;
  },
  "java.lang.Math.atan2": M(Math.atan2),
  "java.lang.Math.pow": (a: number, b: number) =>
    Math.abs(a) === 1 && !Number.isFinite(b) ? Number.NaN : a ** b,
  "java.lang.Math.hypot": M(Math.hypot),
  "java.lang.Math.round(float)": (d: number) => round(d, -2147483648n, 2147483647n),
  "java.lang.Math.round(double)": (d: number) =>
    round(d, -9223372036854775808n, 9223372036854775807n),
  "java.lang.Math.random": () => Math.random(),
  "java.lang.Math.multiplyExact": (a: Long, b: Long) => {
    const r = BigInt(a) * BigInt(b);
    if (BigInt.asIntN(64, r) !== r) throw fail("ArithmeticException", "long overflow");
    return normLong(r);
  },
  "java.lang.Math.abs": Math.abs,
  "java.lang.Math.max": M(Math.max),
  "java.lang.Math.min": M(Math.min),
  "java.lang.Math.nextDown": (d: number) => step(d, false),
  "java.lang.Math.nextUp": (d: number) => step(d, true),

  // ---------- String ----------
  "java.lang.String.$new()": () => str(""),
  "java.lang.String.$new(String)": (s: JStr | null) =>
    str(need(s, 'Cannot read field "value"', "original").s),
  "java.lang.String.$new(char[])": (a: Arr) => str(chars(a)),
  "java.lang.String.$new(char[],int,int)": (a: Arr, o: number, n: number) => str(sub(a, o, n)),
  "java.lang.String.$bytes": (s: JStr, kind: number) => {
    if (kind === 0) return new Arr(BYTE, new Int8Array(new TextEncoder().encode(s.s)));
    const max = kind === 1 ? 255 : 127;
    return new Arr(
      BYTE,
      Int8Array.from([...s.s], (c) =>
        (c.codePointAt(0) as number) > max ? 63 : (c.codePointAt(0) as number),
      ),
    );
  },
  "java.lang.String.$text": (a: Arr | null, kind: number) => {
    const b = Uint8Array.from(need(a, "Cannot read the array length", "bytes").a as Int8Array);
    if (kind === 0) return str(new TextDecoder("utf-8", { ignoreBOM: true }).decode(b));
    return str(
      Array.from(b, (x) => String.fromCharCode(kind === 2 && x > 127 ? 0xfffd : x)).join(""),
    );
  },
  "java.lang.String.length": (s: JStr) => s.s.length,
  "java.lang.String.isEmpty": (s: JStr) => s.s.length === 0,
  "java.lang.String.charAt": (s: JStr, i: number) => {
    if (i < 0 || i >= s.s.length) throw strIndex(i, s.s.length);
    return s.s.charCodeAt(i);
  },
  "java.lang.String.codePointAt": (s: JStr, i: number) => {
    if (i < 0 || i >= s.s.length) throw strIndex(i, s.s.length);
    return s.s.codePointAt(i);
  },
  "java.lang.String.equals": (s: JStr, o: Value) => o instanceof JStr && o.s === s.s,
  "java.lang.String.equalsIgnoreCase": (s: JStr, o: JStr | null) =>
    o !== null && fold(o.s) === fold(s.s),
  "java.lang.String.compareTo": (s: JStr, o: JStr | null) =>
    cmpStr(s.s, need(o, 'Cannot read field "value"', "anotherString").s),
  "java.lang.String.compareToIgnoreCase": (s: JStr, o: JStr | null) =>
    cmpStr(fold(s.s), fold(need(o, 'Cannot read field "value"', "s2").s)),
  "java.lang.String.startsWith": (s: JStr, p: JStr | null, i = 0) => {
    const t = need(p, 'Cannot read field "value"', "prefix").s;
    return i >= 0 && i <= s.s.length && s.s.startsWith(t, i);
  },
  "java.lang.String.endsWith": (s: JStr, p: JStr | null) =>
    s.s.endsWith(need(p, 'Cannot invoke "String.length()"', "suffix").s),
  "java.lang.String.hashCode": strHash,
  "java.lang.String.indexOf(int)": (s: JStr, c: number) =>
    c < 0 ? -1 : s.s.indexOf(String.fromCodePoint(c)),
  "java.lang.String.indexOf(int,int)": (s: JStr, c: number, i: number) =>
    c < 0 ? -1 : s.s.indexOf(String.fromCodePoint(c), i),
  "java.lang.String.lastIndexOf(int)": (s: JStr, c: number) =>
    c < 0 ? -1 : s.s.lastIndexOf(String.fromCodePoint(c)),
  "java.lang.String.lastIndexOf(int,int)": (s: JStr, c: number, i: number) =>
    c < 0 || i < 0 ? -1 : s.s.lastIndexOf(String.fromCodePoint(c), i),
  "java.lang.String.indexOf(String)": (s: JStr, t: JStr | null) =>
    s.s.indexOf(need(t, 'Cannot invoke "String.coder()"', "str").s),
  "java.lang.String.indexOf(String,int)": (s: JStr, t: JStr, i: number) =>
    s.s.indexOf(need(t, 'Cannot invoke "String.coder()"', "str").s, i),
  "java.lang.String.lastIndexOf(String)": (s: JStr, t: JStr) =>
    s.s.lastIndexOf(need(t, 'Cannot read field "value"', "tgtStr").s),
  "java.lang.String.lastIndexOf(String,int)": (s: JStr, t: JStr, i: number) =>
    i < 0 ? -1 : s.s.lastIndexOf(need(t, 'Cannot read field "value"', "tgtStr").s, i),
  "java.lang.String.substring": (s: JStr, a: number, b = s.s.length) => {
    if (a < 0 || b > s.s.length || a > b) throw strRange(a, b, s.s.length);
    return a === 0 && b === s.s.length ? s : str(s.s.slice(a, b));
  },
  "java.lang.String.concat": (s: JStr, t: JStr | null) => {
    const x = need(t, 'Cannot invoke "String.isEmpty()"', "str");
    return x.s === "" ? s : text(s.s + x.s);
  },
  "java.lang.String.replace(char,char)": (s: JStr, a: number, b: number) => {
    const x = String.fromCharCode(a);
    return s.s.includes(x) ? str(s.s.replaceAll(x, () => String.fromCharCode(b))) : s;
  },
  "java.lang.String.$replace": (s: JStr, a: JStr, b: JStr) =>
    a.s === "" || s.s.includes(a.s) ? text(s.s.replaceAll(a.s, () => b.s)) : s,
  "java.lang.String.matches": (s: JStr, p: JStr) =>
    exec(rx(need(p, 'Cannot invoke "String.length()"', "this.pattern").s), s.s, 0, 2) !== null,
  "java.lang.String.replaceFirst": (s: JStr, p: JStr, t: JStr) =>
    replaceRx(
      s.s,
      need(p, 'Cannot invoke "String.length()"', "this.pattern").s,
      need(t, "replacement").s,
      false,
    ),
  "java.lang.String.replaceAll": (s: JStr, p: JStr, t: JStr) =>
    replaceRx(
      s.s,
      need(p, 'Cannot invoke "String.length()"', "this.pattern").s,
      need(t, "replacement").s,
      true,
    ),
  "java.lang.String.split": (s: JStr, p: JStr, n = 0) =>
    split(s, need(p, 'Cannot invoke "String.length()"', "regex").s, n),
  "java.lang.String.toLowerCase": (s: JStr) => str(s.s.toLowerCase()),
  "java.lang.String.toUpperCase": (s: JStr) => str(s.s.toUpperCase()),
  "java.lang.String.trim": (s: JStr) => str(s.s.replace(/^[\0- ]+|[\0- ]+$/g, "")),
  "java.lang.String.strip": (s: JStr) => str(stripWs(s.s, true, true)),
  "java.lang.String.stripLeading": (s: JStr) => str(stripWs(s.s, true, false)),
  "java.lang.String.stripTrailing": (s: JStr) => str(stripWs(s.s, false, true)),
  "java.lang.String.isBlank": (s: JStr) => stripWs(s.s, true, false) === "",
  "java.lang.String.$lines": (s: JStr) => strArr(linesOf(s.s)),
  "java.lang.String.indent": (s: JStr, n: number) => {
    const ls = linesOf(s.s).map((l) => {
      if (n >= 0) return " ".repeat(n) + l;
      let k = 0;
      while (k < -n && k < l.length && JWS(l.charCodeAt(k))) k++;
      return l.slice(k);
    });
    return str(ls.length === 0 ? "" : `${ls.join("\n")}\n`);
  },
  "java.lang.String.stripIndent": (s: JStr) => {
    if (s.s === "") return str("");
    const ls = s.s.split(/\r\n|\r|\n/);
    const lastLine = ls.at(-1) as string;
    let min = Number.POSITIVE_INFINITY;
    for (const [i, l] of ls.entries())
      if (stripWs(l, true, true) !== "" || i === ls.length - 1)
        min = Math.min(min, l.length - stripWs(l, true, false).length);
    if (stripWs(lastLine, true, true) === "") min = Math.min(min, lastLine.length);
    return str(
      ls
        .map((l) => (stripWs(l, true, true) === "" ? "" : stripWs(l.slice(min), false, true)))
        .join("\n"),
    );
  },
  "java.lang.String.translateEscapes": (s: JStr) => {
    const one: Record<string, string> = { b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", s: " " };
    return str(
      s.s.replace(/\\(?:([0-3]?[0-7]{1,2})|(\r\n|[\s\S])|$)/g, (_, oct?: string, c?: string) => {
        if (oct) return String.fromCharCode(Number.parseInt(oct, 8));
        if (c === "\n" || c === "\r" || c === "\r\n") return "";
        if (c === "'" || c === '"' || c === "\\") return c;
        const r = c === undefined ? undefined : one[c];
        if (r !== undefined) return r;
        throw new JavaThrow(
          "java.lang.IllegalArgumentException",
          `Invalid escape sequence: \\${c ?? "\0"} \\\\u${(c ?? "\0").charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}`,
        );
      }),
    );
  },
  "java.lang.String.$chars": (s: JStr) => {
    current.alloc(s.s.length);
    return new Arr(
      INT,
      Int32Array.from({ length: s.s.length }, (_, i) => s.s.charCodeAt(i)),
    );
  },
  "java.lang.String.$cps": (s: JStr) => {
    current.alloc(s.s.length);
    return new Arr(
      INT,
      Int32Array.from([...s.s], (c) => c.codePointAt(0) as number),
    );
  },
  "java.lang.String.toCharArray": (s: JStr) => {
    current.alloc(s.s.length);
    return new Arr(
      CHAR,
      Uint16Array.from({ length: s.s.length }, (_, i) => s.s.charCodeAt(i)),
    );
  },
  "java.lang.String.valueOf(char[])": (a: Arr) => str(chars(a)),
  "java.lang.String.valueOf(char[],int,int)": (a: Arr, o: number, n: number) => str(sub(a, o, n)),
  "java.lang.String.valueOf(char)": (c: number) => str(String.fromCharCode(c)),
  "java.lang.String.intern": (s: JStr) => intern(s.s),
  "java.lang.String.repeat": (s: JStr, n: number) => {
    if (n < 0) throw fail("IllegalArgumentException", `count is negative: ${n}`);
    if (s.s.length * n > 50_000_000) throw new LimitSignal("memoria");
    return n === 1 ? s : str(s.s.repeat(n));
  },

  // ---------- StringBuilder ----------
  ...builder("StringBuilder"),
  ...builder("StringBuffer"),

  // ---------- Throwable ----------
  "java.lang.Throwable.$fill": (o: Obj) => {
    current.fillTrace(o);
    const t = o.x as Trace;
    t.own = t.codes[0] !== undefined && !t.codes[0].cls.lib;
  },
  "java.lang.Throwable.$trace": (o: Obj, over: Obj | null) => {
    const f = frames(o);
    let n = f.length;
    if (over) {
      const g = frames(over);
      let j = g.length;
      const eq = (): boolean => {
        const a = f[n - 1];
        const b = g[j - 1];
        return !!a && !!b && a.c === b.c && a.m === b.m && a.l === b.l;
      };
      while (eq()) {
        n--;
        j--;
      }
    }
    const t = f.slice(0, n).map((x) => `\tat ${x.c}.${x.m}(Main.java:${x.l})\n`);
    return str(t.join("") + (n < f.length ? `\t... ${f.length - n} more\n` : ""));
  },
  "java.lang.Throwable.$depth": (o: Obj) => frames(o).length,
  "java.lang.Throwable.$at": (o: Obj, i: number, what: number) => {
    const f = frames(o)[i] as { c: string; m: string; l: number };
    return str(what === 0 ? f.c : what === 1 ? f.m : String(f.l));
  },

  // ---------- java.util ----------
  "java.util.Arrays.$like": (a: Arr, n: number) =>
    current.newArray(need(a, 'Cannot invoke "Object.getClass()"', "original").t, n),
  "java.util.Arrays.$psort": (o: Arr, from: number, to: number) => {
    sortCells(o.a, from, to, cmpNum);
  },
  "java.util.Arrays.$nsort": (o: Arr, from: number, to: number) => {
    const a = o.a as Value[];
    const c = core();
    const first = a[from] as Ref | null;
    if (!(first instanceof JStr || first instanceof Box)) return false;
    for (let i = from; i < to; i++) {
      const v = a[i] as Ref | null;
      if (v === null || v.c !== first.c) return false;
    }
    if (first instanceof JStr)
      sortCells(a, from, to, (x, y) => cmpStr((x as JStr).s, (y as JStr).s));
    else if (first.c === c.Boolean) return false;
    else sortCells(a, from, to, (x, y) => cmpNum((x as Box).v, (y as Box).v));
    return true;
  },
  "java.util.Locale.$fmt": (lang: JStr, f: JStr, args: Arr, texts: Arr) =>
    text(
      format(
        lang.s,
        f.s,
        args.a as Value[],
        (texts.a as JStr[]).map((t) => t.s),
        (v) => {
          if (!(v instanceof Obj)) return null;
          if (v.c.full === BI) return { u: v.x as bigint, s: 0 };
          return v.c.full === BD ? (v.x as Big) : null;
        },
      ),
    ),
  "java.util.Random.$fresh": () => Math.floor(Math.random() * 2 ** 48),
  "java.util.Scanner.$init": (o: Obj, s: JStr | null) => {
    o.x = { text: s?.s ?? null, pos: 0 } satisfies Scan;
  },
  "java.util.Scanner.$peek": (o: Obj) => token(o, false),
  "java.util.Scanner.$take": (o: Obj) => token(o, true),
  "java.util.Scanner.$line": (o: Obj, take: boolean) => {
    const { s, at, set } = scan(o);
    const l = readLine(s, at);
    if (!l) return null;
    if (take) set(l.next);
    return str(l.line);
  },
  "java.util.Scanner.$end": (o: Obj) => {
    const { s, at } = scan(o);
    return at >= s.length;
  },
  "java.util.regex.Pattern.quote": (s: JStr) =>
    str(`\\Q${s.s.replaceAll("\\E", "\\E\\\\E\\Q")}\\E`),
  "java.util.regex.Matcher.$ok": (p: JStr, f: number) => {
    if (f & ~(CASE_INSENSITIVE | 8 | 32)) throw new Unsupported("esta opção de `Pattern.compile`");
    rx(p.s, f);
  },
  "java.util.regex.Matcher.$run": (p: JStr, f: number, s: JStr, from: number, mode: number) => {
    const g = exec(rx(p.s, f), s.s, from, mode);
    return g ? new Arr(INT, Int32Array.from(g)) : null;
  },
  "java.util.regex.Matcher.$named": (p: JStr, n: JStr) => rx(p.s).names.get(n.s) ?? -1,
  "java.util.regex.Matcher.$count": (p: JStr) => rx(p.s).groups,
  "java.util.regex.Matcher.$sub": (t: JStr, s: JStr, g: Arr, p: JStr) =>
    str(expand(t.s, s.s, [...(g.a as Int32Array)], rx(p.s))),

  // ---------- java.math ----------
  [`${BI}.$init`]: (o: Obj, s: JStr, r: number) => {
    const t = s.s;
    if (t === "") throw nfe("Zero length BigInteger");
    const m = /^([+-]?)([0-9a-zA-Z]+)$/.exec(t);
    let v = 0n;
    if (!m) throw nfe(`For input string: "${t}"`);
    for (const c of m[2] as string) {
      const d = digitOf(c.charCodeAt(0));
      if (d < 0 || d >= r) throw nfe(`For input string: "${t}"`);
      if (r === 10) continue;
      v = v * BigInt(r) + BigInt(d);
    }
    if (r === 10) v = BigInt(m[2] as string);
    o.x = m[1] === "-" ? -v : v;
  },
  [`${BI}.valueOf`]: (v: Long) => bi(BigInt(v)),
  [`${BI}.add`]: (a: Obj, b: Obj) => bi(iv(a) + iv(b)),
  [`${BI}.subtract`]: (a: Obj, b: Obj) => bi(iv(a) - iv(b)),
  [`${BI}.multiply`]: (a: Obj, b: Obj) => bi(iv(a) * iv(b)),
  [`${BI}.divide`]: (a: Obj, b: Obj) => {
    if (iv(b) === 0n) throw fail("ArithmeticException", "BigInteger divide by zero");
    return bi(iv(a) / iv(b));
  },
  [`${BI}.remainder`]: (a: Obj, b: Obj) => {
    if (iv(b) === 0n) throw fail("ArithmeticException", "BigInteger divide by zero");
    return bi(iv(a) % iv(b));
  },
  [`${BI}.mod`]: (a: Obj, b: Obj) => {
    const m = iv(b);
    if (m <= 0n) throw fail("ArithmeticException", "BigInteger: modulus not positive");
    return bi(((iv(a) % m) + m) % m);
  },
  [`${BI}.pow`]: (a: Obj, n: number) => {
    if (n < 0) throw fail("ArithmeticException", "Negative exponent");
    const v = iv(a);
    if (abs(v) > 1n && v.toString(2).length * n > 2_000_000) throw new LimitSignal("memoria");
    return bi(abs(v) <= 1n && n > 2 ? v ** BigInt(2 - (n % 2)) : v ** BigInt(n));
  },
  [`${BI}.modPow`]: (a: Obj, e: Obj, m: Obj) => {
    if (iv(m) <= 0n) throw fail("ArithmeticException", "BigInteger: modulus not positive");
    if (iv(e) < 0n) throw new Unsupported("`BigInteger.modPow` com expoente negativo");
    return bi(modPow(iv(a), iv(e), iv(m)));
  },
  [`${BI}.gcd`]: (a: Obj, b: Obj) => {
    let x = abs(iv(a));
    let y = abs(iv(b));
    while (y) [x, y] = [y, x % y];
    return bi(x);
  },
  [`${BI}.sqrt`]: (a: Obj) => {
    if (iv(a) < 0n) throw fail("ArithmeticException", "Negative BigInteger");
    return bi(isqrt(iv(a)));
  },
  [`${BI}.signum`]: (a: Obj) => (iv(a) > 0n ? 1 : iv(a) < 0n ? -1 : 0),
  [`${BI}.shiftLeft`]: (a: Obj, n: number) => {
    if (n > 2_000_000) throw new LimitSignal("memoria");
    return bi(iv(a) << BigInt(n));
  },
  [`${BI}.shiftRight`]: (a: Obj, n: number) => bi(iv(a) >> BigInt(n)),
  [`${BI}.and`]: (a: Obj, b: Obj) => bi(iv(a) & iv(b)),
  [`${BI}.or`]: (a: Obj, b: Obj) => bi(iv(a) | iv(b)),
  [`${BI}.xor`]: (a: Obj, b: Obj) => bi(iv(a) ^ iv(b)),
  [`${BI}.bitLength`]: (a: Obj) => {
    const v = iv(a);
    const x = v < 0n ? -v - 1n : v;
    return x === 0n ? 0 : x.toString(2).length;
  },
  [`${BI}.isProbablePrime`]: (a: Obj) => isPrime(abs(iv(a))),
  [`${BI}.compareTo`]: (a: Obj, b: Obj) => (iv(a) < iv(b) ? -1 : iv(a) > iv(b) ? 1 : 0),
  [`${BI}.hashCode`]: (a: Obj) => magHash(iv(a)),
  [`${BI}.toString`]: (a: Obj, r: number) => str(iv(a).toString(r)),
  [`${BI}.intValue`]: (a: Obj) => Number(BigInt.asIntN(32, iv(a))),
  [`${BI}.longValue`]: (a: Obj) => normLong(iv(a)),
  [`${BI}.doubleValue`]: (a: Obj) => Number(iv(a)),
  [`${BD}.$init(String)`]: (o: Obj, s: JStr) => {
    o.x = bdParse(s.s);
  },
  [`${BD}.$init(double)`]: (o: Obj, d: number) => {
    o.x = bdExact(d);
  },
  [`${BD}.valueOf(long,int)`]: (u: Long, s: number) => bd(BigInt(u), s),
  [`${BD}.add`]: (a: Obj, b: Obj) => {
    const [x, y, s] = align(dv(a), dv(b));
    return bd(x + y, s);
  },
  [`${BD}.subtract`]: (a: Obj, b: Obj) => {
    const [x, y, s] = align(dv(a), dv(b));
    return bd(x - y, s);
  },
  [`${BD}.multiply`]: (a: Obj, b: Obj) => bd(dv(a).u * dv(b).u, dv(a).s + dv(b).s),
  [`${BD}.$div(BigDecimal)`]: (o: Obj, p: Obj) => {
    const a = dv(o);
    const b = dv(p);
    const pref = a.s - b.s;
    if (a.u === 0n) return bd(0n, pref);
    let g = abs(a.u);
    for (let y = abs(b.u); y; ) [g, y] = [y, g % y];
    let d = abs(b.u) / g;
    let k = 0;
    for (; d % 10n === 0n; k++) d /= 10n;
    for (; d % 2n === 0n; k++) d /= 2n;
    for (; d % 5n === 0n; k++) d /= 5n;
    if (d !== 1n)
      throw fail(
        "ArithmeticException",
        "Non-terminating decimal expansion; no exact representable decimal result.",
      );
    const q = (a.u * p10(k)) / b.u;
    return bd(...strip(q, pref + k, pref));
  },
  [`${BD}.$div(BigDecimal,int,int)`]: (o: Obj, p: Obj, s: number, mode: number) => {
    const a = dv(o);
    const b = dv(p);
    if (b.u === 0n) throw fail("ArithmeticException", "/ by zero");
    const k = s + b.s - a.s;
    return bd(k >= 0 ? divRound(a.u * p10(k), b.u, mode) : divRound(a.u, b.u * p10(-k), mode), s);
  },
  [`${BD}.$divp`]: (o: Obj, p: Obj, n: number, mode: number) => bdDivPrec(dv(o), dv(p), n, mode),
  [`${BD}.divideToIntegralValue`]: (o: Obj, p: Obj) => {
    const a = dv(o);
    const b = dv(p);
    if (b.u === 0n)
      throw fail("ArithmeticException", a.u === 0n ? "Division undefined" : "Division by zero");
    const [x, y] = align(a, b);
    const q = x / y;
    const pref = a.s - b.s;
    if (q === 0n) return bd(0n, pref);
    return pref >= 0 ? bd(q * p10(pref), pref) : bd(...strip(q, 0, pref));
  },
  [`${BD}.pow`]: (o: Obj, n: number) => {
    if (n < 0 || n > 999999999) throw fail("ArithmeticException", "Invalid operation");
    const a = dv(o);
    if (abs(a.u) > 1n && a.u.toString(2).length * n > 2_000_000) throw new LimitSignal("memoria");
    return bd(a.u ** BigInt(n), a.s * n);
  },
  [`${BD}.negate`]: (o: Obj) => bd(-dv(o).u, dv(o).s),
  [`${BD}.$round`]: (o: Obj, p: number, mode: number) => {
    let { u, s } = dv(o);
    while (digits(u) > p) {
      const d = digits(u) - p;
      u = divRound(u, p10(d), mode);
      s -= d;
    }
    return bd(u, s);
  },
  [`${BD}.signum`]: (o: Obj) => (dv(o).u > 0n ? 1 : dv(o).u < 0n ? -1 : 0),
  [`${BD}.scale`]: (o: Obj) => dv(o).s,
  [`${BD}.precision`]: (o: Obj) => digits(dv(o).u),
  [`${BD}.$digits`]: (o: Obj) => str(dv(o).u.toString()),
  [`${BD}.$scale`]: (o: Obj, s: number, mode: number) => bd(rescale(dv(o), s, mode), s),
  [`${BD}.movePointLeft`]: (o: Obj, n: number) => {
    const a = dv(o);
    if (n === 0) return o;
    const s = a.s + n;
    return s < 0 ? bd(a.u * p10(-s), 0) : bd(a.u, s);
  },
  [`${BD}.scaleByPowerOfTen`]: (o: Obj, n: number) => bd(dv(o).u, dv(o).s - n),
  [`${BD}.stripTrailingZeros`]: (o: Obj) =>
    dv(o).u === 0n ? bd(0n, 0) : bd(...strip(dv(o).u, dv(o).s, Number.NEGATIVE_INFINITY)),
  [`${BD}.compareTo`]: (a: Obj, b: Obj) => {
    const [x, y] = align(dv(a), dv(b));
    return x < y ? -1 : x > y ? 1 : 0;
  },
  [`${BD}.equals`]: (a: Obj, b: Value) =>
    b instanceof Obj && b.c === a.c && dv(a).u === dv(b).u && dv(a).s === dv(b).s,
  [`${BD}.hashCode`]: (o: Obj) => (Math.imul(31, magHash(dv(o).u)) + dv(o).s) | 0,
  [`${BD}.toString`]: (o: Obj) => str(bdText(dv(o))),
  [`${BD}.toPlainString`]: (o: Obj) =>
    str((dv(o).u < 0n ? "-" : "") + plain(abs(dv(o).u).toString(), dv(o).s)),

  // ---------- java.time ----------
  "java.time.format.DateTimeFormatter.$check": (p: JStr) => {
    pattern(p.s);
  },
  "java.time.format.DateTimeFormatter.$nameOf": (l: JStr, k: JStr, i: number, s: JStr) =>
    str(dateName(l.s, k.s, i, s.s)),
  "java.time.format.DateTimeFormatter.$fmt": (p: JStr, lang: JStr, a: Arr) => {
    const f = a.a as Int32Array;
    const v = (i: number): number => f[i] as number;
    let out = "";
    for (const x of pattern(p.s)) {
      if (x.k[0] === "'") {
        out += x.k.slice(1);
        continue;
      }
      const isDate = DATE.includes(x.k) || x.k === "D";
      if (!(v(0) & (isDate ? 1 : 2))) {
        if (x.opt) continue;
        throw fail(
          "java.time.temporal.UnsupportedTemporalTypeException",
          `Unsupported field: ${FIELD[x.k]}`,
        );
      }
      switch (x.k) {
        case "y":
        case "u": {
          const y = x.k === "y" && v(1) <= 0 ? 1 - v(1) : v(1);
          out += x.n === 2 ? pad(((y % 100) + 100) % 100, 2) : pad(y, x.n);
          break;
        }
        case "M":
          out +=
            x.n <= 2
              ? pad(v(2), x.n)
              : dateName(
                  lang.s,
                  "M",
                  v(2) - 1,
                  x.n === 3 ? "SHORT" : x.n === 4 ? "FULL" : "NARROW",
                );
          break;
        case "d":
          out += pad(v(3), x.n);
          break;
        case "D":
          out += pad(v(9), x.n);
          break;
        case "E":
          out += dateName(
            lang.s,
            "D",
            v(4) - 1,
            x.n <= 3 ? "SHORT" : x.n === 4 ? "FULL" : "NARROW",
          );
          break;
        case "H":
          out += pad(v(5), x.n);
          break;
        case "h":
          out += pad(v(5) % 12 || 12, x.n);
          break;
        case "m":
          out += pad(v(6), x.n);
          break;
        case "s":
          out += pad(v(7), x.n);
          break;
        case "S":
          out += pad(v(8), 9).slice(0, x.n);
          break;
        default:
          if (lang.s !== "en" && lang.s !== "pt")
            throw new Unsupported(`AM/PM no idioma \`${lang.s}\``);
          out += v(5) < 12 ? "AM" : "PM";
      }
    }
    return str(out);
  },
  "java.time.format.DateTimeFormatter.$read": (p: JStr, s0: JStr, iso: boolean) => {
    const s = s0.s;
    const f = new Int32Array(9);
    f[0] = -1;
    const err = (at: number, rest = 0): Arr => new Arr(INT, Int32Array.of(at, rest));
    const at: Record<string, number> = { y: 2, u: 2, M: 3, d: 4, H: 5, m: 6, s: 7, S: 8 };
    const list = pattern(p.s);
    let i = 0;
    let pm = -1;
    let h12 = -1;
    for (let q = 0; q < list.length; q++) {
      const x = list[q] as Piece;
      if (x.k[0] === "'") {
        if (!s.startsWith(x.k.slice(1), i)) {
          if (x.opt) {
            while (list[q + 1]?.opt) q++;
            continue;
          }
          return err(i);
        }
        i += x.k.length - 1;
        continue;
      }
      if (x.k === "a") {
        const t = s.slice(i, i + 2);
        if (t !== "AM" && t !== "PM") return err(i);
        pm = t === "PM" ? 1 : 0;
        i += 2;
        continue;
      }
      if ((x.k === "M" && x.n > 2) || x.k === "E" || x.k === "D")
        throw new Unsupported("ler nomes de mês ou de dia com `DateTimeFormatter`");
      const yy = "yu".includes(x.k) && x.n === 2;
      const m = (
        x.n === 1
          ? /^\d{1,19}/
          : "yu".includes(x.k) && x.n > 2
            ? /^\d{4,19}/
            : new RegExp(`^\\d{${x.n}}`)
      ).exec(s.slice(i));
      if (!m) return err(i);
      let t = m[0];
      if (iso && x.k === "y") t = t.slice(0, 4);
      if (x.n === 1 && list[q + 1] && list[q + 1]?.k[0] !== "'")
        throw new Unsupported("este padrão de `DateTimeFormatter` para leitura");
      const n = x.k === "S" ? Number(t.padEnd(9, "0")) : Number(t) + (yy ? 2000 : 0);
      if (x.k === "h") h12 = n;
      else f[at[x.k] as number] = n;
      f[1] = (f[1] as number) | (DATE.includes(x.k) ? 1 : "Hh".includes(x.k) ? 2 : 0);
      i += t.length;
      if (iso && x.k === "s" && s[i] === ".") {
        const g = /^\.(\d{0,9})/.exec(s.slice(i)) as RegExpExecArray;
        f[8] = Number((g[1] as string).padEnd(9, "0"));
        i += g[0].length;
      }
    }
    if (h12 >= 0) {
      if (pm < 0) f[1] = (f[1] as number) & 1;
      f[5] = (h12 % 12) + (pm === 1 ? 12 : 0);
    }
    return i < s.length ? err(i, 1) : new Arr(INT, f);
  },
};
function sub(a: Arr | null, o: number, n: number): string {
  const s = chars(a);
  if (o < 0 || n < 0 || o + n > s.length)
    throw fail(
      "StringIndexOutOfBoundsException",
      `Range [${o}, ${o} + ${n}) out of bounds for length ${s.length}`,
    );
  return s.slice(o, o + n);
}
function readByte(): number {
  const vm = current;
  if (vm.stdinPos >= vm.stdin.length) return -1;
  const c = vm.stdin.charCodeAt(vm.stdinPos++);
  if (c > 127) throw new Unsupported("ler acentos byte a byte com `System.in.read()`");
  return c;
}
function builder(cls: string): NativeTable {
  const k = `java.lang.${cls}`;
  return {
    [`${k}.append(String)`]: (o: Obj, s: JStr | null) =>
      setS(o, S(o) + (s === null ? "null" : s.s)),
    [`${k}.append(char)`]: (o: Obj, c: number) => setS(o, S(o) + String.fromCharCode(c)),
    [`${k}.toString`]: (o: Obj) => str(S(o)),
    [`${k}.length`]: (o: Obj) => S(o).length,
    [`${k}.charAt`]: (o: Obj, i: number) => {
      if (i < 0 || i >= S(o).length) throw strIndex(i, S(o).length);
      return S(o).charCodeAt(i);
    },
    [`${k}.setCharAt`]: (o: Obj, i: number, c: number) => {
      const s = S(o);
      if (i < 0 || i >= s.length) throw strIndex(i, s.length);
      setS(o, s.slice(0, i) + String.fromCharCode(c) + s.slice(i + 1));
    },
    [`${k}.deleteCharAt`]: (o: Obj, i: number) => {
      const s = S(o);
      if (i < 0 || i >= s.length) throw strIndex(i, s.length);
      return setS(o, s.slice(0, i) + s.slice(i + 1));
    },
    [`${k}.delete`]: (o: Obj, a: number, b0: number) => {
      const s = S(o);
      const b = Math.min(b0, s.length);
      if (a < 0 || a > b) throw strRange(a, b, s.length);
      return setS(o, s.slice(0, a) + s.slice(b));
    },
    [`${k}.replace`]: (o: Obj, a: number, b0: number, t: JStr) => {
      const s = S(o);
      const b = Math.min(b0, s.length);
      if (a < 0 || a > b) throw strRange(a, b, s.length);
      return setS(o, s.slice(0, a) + t.s + s.slice(b));
    },
    [`${k}.insert(int,String)`]: (o: Obj, i: number, t: JStr | null) => {
      const s = S(o);
      if (i < 0 || i > s.length) throw strRange(i, s.length, s.length);
      return setS(o, s.slice(0, i) + (t === null ? "null" : t.s) + s.slice(i));
    },
    [`${k}.reverse`]: (o: Obj) => {
      const s = S(o);
      return setS(
        o,
        /[\ud800-\udfff]/.test(s) ? [...s].reverse().join("") : s.split("").reverse().join(""),
      );
    },
    [`${k}.repeat`]: (o: Obj, t: JStr, n: number) => {
      if (n < 0) throw fail("IllegalArgumentException", `count is negative: ${n}`);
      if (t.s.length * n > 50_000_000) throw new LimitSignal("memoria");
      return setS(o, S(o) + t.s.repeat(n));
    },
    [`${k}.setLength`]: (o: Obj, n: number) => {
      if (n < 0) throw fail("StringIndexOutOfBoundsException", `String index out of range: ${n}`);
      setS(o, S(o).slice(0, n).padEnd(n, "\0"));
    },
    [`${k}.substring`]: (o: Obj, a: number, b: number) => {
      const s = S(o);
      if (a < 0 || b > s.length || a > b) throw strRange(a, b, s.length);
      return str(s.slice(a, b));
    },
  };
}
