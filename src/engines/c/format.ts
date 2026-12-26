// printf e scanf byte a byte iguais aos da glibc. Números com vírgula são arredondados com
// aritmética exata (metade vai para o par), que `toFixed` não garante.
import type { W } from "./arith";
import { Fault, type Loc, Unsupported } from "./diagnostics";
import type { Machine } from "./machine";
import { type CType, typeName, unqual } from "./types";

const enc = new TextEncoder();

/** x = m × 2^e, com m inteiro. */
function split(x: number): [bigint, number] {
  const d = new DataView(new ArrayBuffer(8));
  d.setFloat64(0, x);
  const hi = d.getUint32(0);
  const exp = (hi >>> 20) & 2047;
  const frac = (BigInt(hi & 0xfffff) << 32n) | BigInt(d.getUint32(4));
  return exp ? [frac | (1n << 52n), exp - 1075] : [frac, -1074];
}
/** num/den arredondado para o inteiro mais próximo, metade para o par. */
function divRound(num: bigint, den: bigint): bigint {
  const q = num / den;
  const r = (num % den) * 2n;
  return r > den || (r === den && q % 2n === 1n) ? q + 1n : q;
}
function scaled(x: number, dec: number): bigint {
  const [m, e] = split(x);
  let num = m;
  let den = 1n;
  if (dec >= 0) num *= 10n ** BigInt(dec);
  else den *= 10n ** BigInt(-dec);
  if (e >= 0) num <<= BigInt(e);
  else den <<= BigInt(-e);
  return divRound(num, den);
}
function fixed(x: number, prec: number): string {
  const s = scaled(x, prec)
    .toString()
    .padStart(prec + 1, "0");
  return prec ? `${s.slice(0, -prec)}.${s.slice(-prec)}` : s;
}
/** Dígitos e expoente de x em notação científica. */
function sci(x: number, prec: number): [string, number] {
  if (x === 0) return ["0".repeat(prec + 1), 0];
  let k = Math.floor(Math.log10(x));
  for (;;) {
    const s = scaled(x, prec - k).toString();
    if (s.length > prec + 1) k++;
    else if (s.length < prec + 1) k--;
    else return [s, k];
    // Arredondar 9,99 para cima dá um dígito a mais: a volta seguinte acerta o expoente.
  }
}
const expo = (k: number) => `e${k < 0 ? "-" : "+"}${String(Math.abs(k)).padStart(2, "0")}`;
const point = (d: string) => (d.length > 1 ? `${d[0]}.${d.slice(1)}` : d);

/** Corpo de `%f`, `%e` ou `%g` para x ≥ 0 finito. */
export function floatText(x: number, conv: string, prec: number, alt = false): string {
  if (conv === "f") return fixed(x, prec) + (alt && !prec ? "." : "");
  if (conv === "e") {
    const [d, k] = sci(x, prec);
    return point(d) + (alt && !prec ? "." : "") + expo(k);
  }
  const p = prec || 1;
  const [d, k] = sci(x, p - 1);
  let s: string;
  let tail = "";
  if (k < p && k >= -4) s = fixed(x, p - 1 - k);
  else {
    s = point(d);
    tail = expo(k);
  }
  if (!alt && s.includes(".")) s = s.replace(/\.?0+$/, "");
  return s + tail;
}

export interface Arg {
  v: number;
  t: CType;
}
const SIZES: Record<string, number> = { hh: 1, h: 2, "": 4, ll: 8, j: 8 };

/** Monta o texto do printf. `next` entrega o próximo argumento. */
export function format(
  m: Machine,
  fmtAddr: number,
  next: () => Arg | undefined,
  loc: Loc,
): number[] {
  const fmt = m.cstr(fmtAddr, loc).slice();
  const out: number[] = [];
  let count = 0;
  const wrong = (spec: string, want: string, a: Arg, tip: string): never => {
    throw new Fault(
      `\`${spec}\` espera ${want}, mas o ${count}º valor é \`${typeName(unqual(a.t))}\`. ${tip}`,
      `format '${spec}' expects argument of a different type, but argument ${count + 1} has type '${typeName(unqual(a.t))}' [-Wformat=]`,
      loc,
    );
  };
  const take = (spec: string): Arg => {
    count++;
    const a = next();
    if (!a)
      throw new Fault(
        `\`${spec}\` pede um ${count}º valor depois do texto, mas ele não foi passado.`,
        `format '${spec}' expects a matching argument [-Wformat=]`,
        loc,
      );
    return a;
  };
  const warn = (message: string, original: string) => {
    if (
      loc.from === "pessoa" &&
      !m.warnings.some((w) => w.line === loc.line && w.message === message)
    )
      m.warnings.push({ message, original, line: loc.line });
  };
  for (let i = 0; i < fmt.length; ) {
    const c = fmt[i] as number;
    if (c !== 37) {
      out.push(c);
      i++;
      continue;
    }
    const rest = String.fromCharCode(...fmt.subarray(i, i + 40));
    const r = /^%([-+ #0']*)(\*|\d+)?(?:\.(\*|-?\d*))?(hh|h|ll|l|L|j|z|t|q)?([\s\S]?)/.exec(
      rest,
    ) as RegExpExecArray;
    const spec = r[0];
    i += spec.length;
    const conv = r[5] ?? "";
    if (conv === "%") {
      out.push(37);
      continue;
    }
    let flags = r[1] ?? "";
    let width = 0;
    if (r[2] === "*") {
      const w = take("*");
      if (w.t.k !== "int") wrong("*", "um inteiro (a largura)", w, "");
      width = Number(w.v);
      if (width < 0) {
        flags += "-";
        width = -width;
      }
    } else if (r[2]) width = Number(r[2]);
    let prec = -1;
    if (r[3] === "*") {
      const p = take(".*");
      if (p.t.k !== "int") wrong(".*", "um inteiro (a precisão)", p, "");
      prec = Number(p.v);
    } else if (r[3] !== undefined) prec = Number(r[3] || 0);
    const len = r[4] ?? "";
    const left = flags.includes("-");
    const alt = flags.includes("#");
    let zero = flags.includes("0") && !left;
    let sign = "";
    let body: string | number[] = "";
    const plus = flags.includes("+") ? "+" : flags.includes(" ") ? " " : "";
    switch (conv) {
      case "d":
      case "i":
      case "u":
      case "x":
      case "X":
      case "o":
      case "b":
      case "B": {
        const a = take(spec);
        if (a.t.k === "float")
          wrong(
            spec,
            "um inteiro",
            a,
            "Para número com vírgula use `%f`, ou converta com `(int)`.",
          );
        if (a.t.k === "ptr")
          wrong(
            spec,
            "um inteiro",
            a,
            "Para mostrar um endereço use `%p`; para o valor, `*ponteiro`.",
          );
        const size =
          len === "l" || len === "z" || len === "t"
            ? len === "l"
              ? m.ptr
              : m.ptr
            : (SIZES[len === "q" ? "ll" : len] ?? 4);
        const have = a.t.k === "int" ? a.t.size : 4;
        const pass = Math.max(size, 4);
        let v = BigInt(a.v);
        if (have !== pass) {
          if (m.ptr === 4)
            wrong(
              spec,
              `um valor de ${pass} bytes`,
              a,
              "Num processador de 32 bits isso desalinha todos os valores seguintes. Use `%lld` ou `%llu` para 64 bits.",
            );
          warn(
            `\`${spec}\` é para ${pass} bytes, mas o valor é \`${typeName(unqual(a.t))}\`, de ${have}. Em outro processador isso imprime lixo.`,
            `format '${spec}' expects a different argument size, but argument ${count + 1} has type '${typeName(unqual(a.t))}' [-Wformat=]`,
          );
          // No x86-64, `int` passado num registrador de 64 bits chega com a metade alta zerada.
          if (have < pass) v = BigInt.asUintN(32, v);
        }
        const bits = size * 8;
        const signed = conv === "d" || conv === "i";
        v = signed ? BigInt.asIntN(bits, v) : BigInt.asUintN(bits, v);
        if (signed) {
          sign = v < 0n ? "-" : plus;
          if (v < 0n) v = -v;
          body = v.toString();
        } else {
          const base = conv === "u" ? 10 : conv === "o" ? 8 : conv === "b" || conv === "B" ? 2 : 16;
          body = v.toString(base);
          if (conv === "X") body = body.toUpperCase();
          if (alt && v !== 0n && base !== 10 && base !== 8) sign = `0${conv}`;
          if (alt && base === 8 && body[0] !== "0") body = `0${body}`;
        }
        if (prec >= 0) {
          zero = false;
          body = prec === 0 && v === 0n ? "" : (body as string).padStart(prec, "0");
        }
        break;
      }
      case "f":
      case "F":
      case "e":
      case "E":
      case "g":
      case "G": {
        const a = take(spec);
        if (a.t.k !== "float")
          wrong(
            spec,
            "um número com vírgula (`double`)",
            a,
            a.t.k === "ptr" ? "Isto é um endereço." : "Converta com `(double)valor`, ou use `%d`.",
          );
        const x = a.v;
        sign = x < 0 || Object.is(x, -0) ? "-" : plus;
        if (Number.isFinite(x))
          body = floatText(Math.abs(x), conv.toLowerCase(), prec < 0 ? 6 : prec, alt);
        else {
          body = Number.isNaN(x) ? "nan" : "inf";
          if (Number.isNaN(x)) sign = plus;
          zero = false;
        }
        if (conv < "a") body = body.toUpperCase();
        break;
      }
      case "c": {
        const a = take(spec);
        if (a.t.k !== "int") wrong(spec, "um caractere", a, "Para texto use `%s`.");
        body = [Number(BigInt.asUintN(8, BigInt(a.v)))];
        zero = false;
        break;
      }
      case "s": {
        const a = take(spec);
        if (a.t.k !== "ptr")
          wrong(
            spec,
            "um texto (`char *`)",
            a,
            a.t.k === "int" && a.t.size <= 4
              ? "Para um caractere use `%c`; para um número, `%d`."
              : "Para número com vírgula use `%f`.",
          );
        const to = (a.t as Extract<CType, { k: "ptr" }>).to;
        if (to.k !== "void" && !(to.k === "int" && to.size === 1))
          wrong(spec, "um texto (`char *`)", a, "Isto aponta para outro tipo de dado.");
        if (a.v === 0) {
          warn(
            "`%s` recebeu um ponteiro nulo. A glibc mostra `(null)`, mas em outra biblioteca isso derruba o programa.",
            "'%s' directive argument is null [-Wformat-overflow=]",
          );
          body = prec >= 0 && prec < 6 ? "" : "(null)";
        } else body = [...m.cstr(a.v, loc, prec < 0 ? undefined : prec)];
        zero = false;
        break;
      }
      case "p": {
        const a = take(spec);
        if (a.t.k !== "ptr")
          wrong(spec, "um ponteiro", a, "Para mostrar o endereço de uma variável use `&`.");
        body = a.v === 0 ? "(nil)" : `0x${a.v.toString(16)}`;
        zero = false;
        break;
      }
      case "n":
      case "a":
      case "A":
        throw new Unsupported(`\`${spec}\` não é simulado aqui.`, loc);
      default:
        throw new Fault(
          conv
            ? `\`${spec}\` não existe no \`printf\`. Para mostrar o sinal de porcentagem, escreva \`%%\`.`
            : "O texto do `printf` termina com `%` solto. Para mostrar o sinal de porcentagem, escreva `%%`.",
          conv
            ? `unknown conversion type character '${conv}' in format [-Wformat=]`
            : "spurious trailing '%' in format [-Wformat=]",
          loc,
        );
    }
    const bytes = typeof body === "string" ? enc.encode(body) : body;
    const pad = width - bytes.length - sign.length;
    if (pad > 0 && !left && !zero) out.push(...Array(pad).fill(32));
    out.push(...enc.encode(sign));
    if (pad > 0 && zero) out.push(...Array(pad).fill(48));
    for (const b of bytes) out.push(b);
    if (pad > 0 && left) out.push(...Array(pad).fill(32));
  }
  if (next())
    warn(
      "Há mais valores do que `%` no texto do `printf`: os que sobram são ignorados.",
      "too many arguments for format [-Wformat-extra-args]",
    );
  return out;
}

// ---------- leitura ----------

export interface Source {
  peek(): number;
  next(): number;
}
const isSpace = (c: number) => c === 32 || (c >= 9 && c <= 13);

/** Lê um inteiro como `strtol`. Devolve null se não havia número. */
export function readInt(s: Source, base0: number, width = Number.POSITIVE_INFINITY): bigint | null {
  let left = width;
  let neg = false;
  let any = false;
  const eat = () => {
    left--;
    return s.next();
  };
  while (isSpace(s.peek())) s.next();
  if (left > 0 && (s.peek() === 43 || s.peek() === 45)) neg = eat() === 45;
  let base = base0;
  if (left > 0 && s.peek() === 48 && (base === 0 || base === 16)) {
    eat();
    any = true;
    if (left > 0 && (s.peek() | 32) === 120) {
      eat();
      base = 16;
      any = false;
    } else if (base === 0) base = 8;
  } else if (base === 0) base = 10;
  let v = 0n;
  while (left > 0) {
    const c = s.peek();
    const d = c >= 48 && c <= 57 ? c - 48 : (c | 32) >= 97 && (c | 32) <= 122 ? (c | 32) - 87 : 99;
    if (d >= base) break;
    eat();
    v = v * BigInt(base) + BigInt(d);
    any = true;
  }
  return any ? (neg ? -v : v) : null;
}
export function readFloat(s: Source, width = Number.POSITIVE_INFINITY): number | null {
  while (isSpace(s.peek())) s.next();
  let t = "";
  while (t.length < width) {
    const c = s.peek();
    if (c < 0) break;
    const x = t + String.fromCharCode(c);
    if (
      !/^[+-]?(\d*\.?\d*([eE][+-]?\d*)?|i(n(f)?)?|n(a(n)?)?)$/i.test(x) ||
      /^[+-]?\.?[eE]/.test(x)
    )
      break;
    t = x;
    s.next();
  }
  if (/inf/i.test(t)) return t[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  if (/nan/i.test(t)) return Number.NaN;
  const n = Number.parseFloat(t);
  return Number.isNaN(n) ? null : n;
}

/** scanf. `next` entrega o endereço de destino e o tipo dele. */
export function scan(
  m: Machine,
  src: Source,
  fmtAddr: number,
  next: () => Arg | undefined,
  loc: Loc,
): number {
  const fmt = m.cstr(fmtAddr, loc).slice();
  let done = 0;
  const dest = (spec: string, ok: (t: CType) => boolean, want: string): Arg => {
    const a = next();
    if (!a)
      throw new Fault(
        `\`${spec}\` precisa do endereço de uma variável, e ele não foi passado.`,
        `format '${spec}' expects a matching argument [-Wformat=]`,
        loc,
      );
    if (a.t.k !== "ptr")
      throw new Fault(
        `O \`scanf\` precisa saber onde guardar o valor lido: passe o endereço, com \`&\` antes da variável.`,
        `format '${spec}' expects argument of type '${want} *', but argument has type '${typeName(unqual(a.t))}' [-Wformat=]`,
        loc,
      );
    if (!ok(a.t.to))
      throw new Fault(
        `\`${spec}\` guarda um \`${want}\`, mas a variável é \`${typeName(unqual(a.t.to))}\`: os tamanhos não combinam e a leitura estraga a memória.`,
        `format '${spec}' expects argument of type '${want} *', but argument has type '${typeName(unqual(a.t))}' [-Wformat=]`,
        loc,
      );
    return a;
  };
  for (let i = 0; i < fmt.length; ) {
    const c = fmt[i] as number;
    if (isSpace(c)) {
      while (isSpace(src.peek())) src.next();
      i++;
      continue;
    }
    if (c !== 37) {
      if (src.peek() !== c) return src.peek() < 0 && !done ? -1 : done;
      src.next();
      i++;
      continue;
    }
    const rest = String.fromCharCode(...fmt.subarray(i));
    const r = /^%(\*)?(\d+)?(hh|h|ll|l|L|j|z|t)?(\[\^?\]?[^\]]*\]|[\s\S]?)/.exec(
      rest,
    ) as RegExpExecArray;
    const spec = r[0];
    i += spec.length;
    const skip = !!r[1];
    const width = r[2] ? Number(r[2]) : undefined;
    const len = r[3] ?? "";
    const conv = r[4] ?? "";
    if (conv === "%") {
      while (isSpace(src.peek())) src.next();
      if (src.peek() !== 37) return done;
      src.next();
      continue;
    }
    if (!"c[".includes(conv[0] ?? "")) while (isSpace(src.peek())) src.next();
    if (src.peek() < 0) return done || -1;
    if ("diuxXo".includes(conv) && conv) {
      const v = readInt(src, { d: 10, u: 10, x: 16, X: 16, o: 8, i: 0 }[conv] as number, width);
      if (v === null) return done;
      if (skip) continue;
      const size = len === "l" || len === "z" || len === "t" ? m.ptr : (SIZES[len] ?? 4);
      const a = dest(
        spec,
        (t) => t.k === "int" && t.size === size,
        { 1: "char", 2: "short", 4: "int", 8: "long" }[size] as string,
      );
      const to = (a.t as Extract<CType, { k: "ptr" }>).to;
      m.writer(to, loc)(a.v, (size === 8 ? big(v) : Number(BigInt.asIntN(size * 8, v))) as number);
      done++;
    } else if ("fFeEgG".includes(conv) && conv) {
      const v = readFloat(src, width);
      if (v === null) return done;
      if (skip) continue;
      const size = len === "l" ? 8 : 4;
      const a = dest(
        spec,
        (t) => t.k === "float" && t.size === size,
        size === 8 ? "double" : "float",
      );
      m.writer((a.t as Extract<CType, { k: "ptr" }>).to, loc)(a.v, v);
      done++;
    } else if (conv === "s" || conv === "c" || conv[0] === "[") {
      const set = conv[0] === "[" ? charset(conv) : null;
      const max = width ?? (conv === "c" ? 1 : Number.POSITIVE_INFINITY);
      const got: number[] = [];
      while (got.length < max) {
        const x = src.peek();
        if (x < 0 || (conv === "s" && isSpace(x)) || (set && !set(x))) break;
        got.push(src.next());
      }
      if (!got.length) return done;
      if (skip) continue;
      const a = dest(spec, (t) => t.k === "int" && t.size === 1, "char");
      if (conv !== "c") got.push(0);
      m.poke(a.v, got, loc);
      done++;
    } else throw new Unsupported(`\`${spec}\` não é simulado no \`scanf\`.`, loc);
  }
  return done;
}
const big = (v: bigint): W => {
  const x = BigInt.asIntN(64, v);
  return x >= -9007199254740991n && x <= 9007199254740991n ? Number(x) : x;
};
function charset(s: string): (c: number) => boolean {
  const neg = s[1] === "^";
  const body = s.slice(neg ? 2 : 1, -1);
  const set = new Set<number>();
  for (let i = 0; i < body.length; i++) {
    const a = body.charCodeAt(i);
    if (body[i + 1] === "-" && i + 2 < body.length) {
      for (let c = a; c <= body.charCodeAt(i + 2); c++) set.add(c);
      i += 2;
    } else set.add(a);
  }
  return (c) => set.has(c) !== neg;
}
