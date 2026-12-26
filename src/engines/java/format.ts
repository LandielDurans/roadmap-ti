// `String.format`: mesmos arredondamentos, larguras e exceções do JDK.
import { digitsOf } from "./consts";
import { core } from "./types";
import { Box, type Value } from "./values";
import { JavaThrow, Unsupported } from "./vm";

export interface Big {
  u: bigint;
  s: number;
}
const bad = (cls: string, msg: string): JavaThrow => new JavaThrow(`java.util.${cls}`, msg);
const SPEC = /%(\d+\$)?([-#+ 0,(<]*)(\d+)?(\.\d+)?([tT])?([a-zA-Z%])/y;

/** Arredonda os dígitos (0.d1d2… × 10^exp) para `prec` casas decimais, metade para cima. */
function fixed(digits: string, exp: number, prec: number): string {
  let u = BigInt(digits);
  const scale = digits.length - exp;
  if (scale > prec) {
    const d = 10n ** BigInt(scale - prec);
    u = (u * 2n + d) / (d * 2n);
  } else u *= 10n ** BigInt(prec - scale);
  const t = u.toString().padStart(prec + 1, "0");
  return prec === 0 ? t : `${t.slice(0, -prec)}.${t.slice(-prec)}`;
}
function sci(digits: string, exp0: number, prec: number): string {
  let exp = exp0 - 1;
  let u = BigInt(digits);
  const cut = digits.length - 1 - prec;
  if (cut > 0) {
    const d = 10n ** BigInt(cut);
    u = (u * 2n + d) / (d * 2n);
    if (u.toString().length > prec + 1) {
      u /= 10n;
      exp++;
    }
  } else u *= 10n ** BigInt(-cut);
  if (u === 0n) exp = 0;
  const t = u.toString().padStart(prec + 1, "0");
  const m = prec === 0 ? t : `${t[0]}.${t.slice(1)}`;
  return `${m}e${exp < 0 ? "-" : "+"}${String(Math.abs(exp)).padStart(2, "0")}`;
}
export function separators(lang: string): { dec: string; group: string } {
  if (lang === "" || lang === "en") return { dec: ".", group: "," };
  if (lang === "pt" || lang === "es" || lang === "de" || lang === "it")
    return { dec: ",", group: "." };
  throw new Unsupported(`o formato de números do idioma \`${lang}\``);
}

export function format(
  lang: string,
  f: string,
  args: readonly Value[],
  texts: readonly string[],
  big: (v: Value) => Big | null,
): string {
  const c = core();
  let out = "";
  let next = 0;
  let last = -1;
  for (let i = 0; i < f.length; ) {
    const p = f.indexOf("%", i);
    if (p < 0) return out + f.slice(i);
    out += f.slice(i, p);
    SPEC.lastIndex = p;
    const m = SPEC.exec(f);
    if (!m)
      throw bad(
        "UnknownFormatConversionException",
        `Conversion = '${/^%[-#+ 0,(<\d$.]*(.)/.exec(f.slice(p))?.[1] ?? "%"}'`,
      );
    i = p + m[0].length;
    const spec = m[0];
    const flags = m[2] as string;
    const width = m[3] ? Number(m[3]) : -1;
    const prec = m[4] ? Number(m[4].slice(1)) : -1;
    const conv0 = m[6] as string;
    if (m[5]) throw new Unsupported("`%t` (datas) em `String.format`");
    const conv = conv0.toLowerCase();
    const up = conv0 !== conv;
    if (!"bhscdoxefga%n".includes(conv) || (up && "dofn%".includes(conv)))
      throw bad("UnknownFormatConversionException", `Conversion = '${conv0}'`);
    const left = flags.includes("-");
    if ((left || flags.includes("0")) && width < 0 && conv !== "n")
      throw bad("MissingFormatWidthException", spec);
    const pad = (s: string): string => {
      const t = up ? s.toUpperCase() : s;
      return width < 0 ? t : left ? t.padEnd(width) : t.padStart(width);
    };
    if (conv === "n") {
      out += "\n";
      continue;
    }
    if (conv === "%") {
      out += pad("%");
      continue;
    }
    let k: number;
    if (flags.includes("<")) k = last;
    else if (m[1]) k = Number.parseInt(m[1], 10) - 1;
    else k = next++;
    if (k < 0 || k >= args.length)
      throw bad("MissingFormatArgumentException", `Format specifier '${spec}'`);
    last = k;
    const v = args[k] as Value;
    const wrong = (): JavaThrow =>
      bad("IllegalFormatConversionException", `${conv} != ${(v as { c: { bin: string } }).c.bin}`);
    const cut = (s: string): string => (prec >= 0 ? s.slice(0, prec) : s);
    if (conv === "s") {
      if (flags.includes("#") || flags.includes("0") || flags.includes(",") || flags.includes("+"))
        throw bad(
          "FormatFlagsConversionMismatchException",
          `Conversion = s, Flags = ${flags.replace("-", "")}`,
        );
      out += pad(cut(texts[k] as string));
      continue;
    }
    if (conv === "b") {
      out += pad(
        cut(v === null ? "false" : v instanceof Box && v.c === c.Boolean ? String(v.v) : "true"),
      );
      continue;
    }
    if (conv === "h" || conv === "a") throw new Unsupported(`\`%${conv0}\` em \`String.format\``);
    if (v === null) {
      out += pad(cut("null"));
      continue;
    }
    if (conv === "c") {
      if (prec >= 0) throw bad("IllegalFormatPrecisionException", String(prec));
      if (!(v instanceof Box) || ![c.Character, c.Integer, c.Byte, c.Short].includes(v.c))
        throw wrong();
      out += pad(String.fromCodePoint(v.v as number));
      continue;
    }
    const b = v instanceof Box ? null : big(v);
    const isInt = v instanceof Box && [c.Integer, c.Long, c.Short, c.Byte].includes(v.c);
    const seps = separators(lang);
    let neg: boolean;
    let body: string;
    if (conv === "d" || conv === "x" || conv === "o") {
      if (prec >= 0) throw bad("IllegalFormatPrecisionException", String(prec));
      const isBig = b !== null && (v as { c: { name: string } }).c.name === "BigInteger";
      if (!isInt && !isBig) throw wrong();
      let n = isBig ? (b as Big).u : BigInt((v as Box).v as number | bigint);
      if (conv !== "d") {
        const bits = !(v instanceof Box)
          ? 0
          : v.c === c.Long
            ? 64
            : v.c === c.Short
              ? 16
              : v.c === c.Byte
                ? 8
                : 32;
        if (!isBig) n = BigInt.asUintN(bits, n);
        neg = n < 0n;
        const t = (neg ? -n : n).toString(conv === "x" ? 16 : 8);
        body = (flags.includes("#") ? (conv === "x" ? "0x" : "0") : "") + t;
        const sign = neg ? "-" : "";
        out += pad(sign + (flags.includes("0") ? body.padStart(width - sign.length, "0") : body));
        continue;
      }
      neg = n < 0n;
      body = (neg ? -n : n).toString();
    } else {
      let digits: string;
      let exp: number;
      if (b && (v as { c: { name: string } }).c.name === "BigDecimal") {
        neg = b.u < 0n;
        digits = (neg ? -b.u : b.u).toString();
        exp = digits.length - b.s;
      } else if (v instanceof Box && (v.c === c.Double || v.c === c.Float)) {
        const d = v.v as number;
        neg = d < 0 || Object.is(d, -0);
        if (!Number.isFinite(d)) {
          const t = Number.isNaN(d)
            ? "NaN"
            : neg
              ? flags.includes("(")
                ? "(Infinity)"
                : "-Infinity"
              : `${flags.includes("+") ? "+" : ""}Infinity`;
          out += pad(t);
          continue;
        }
        ({ digits, exp } = digitsOf(d));
      } else throw wrong();
      let q = prec < 0 ? 6 : prec;
      let kind = conv;
      if (conv === "g") {
        if (q === 0) q = 1;
        const r = sci(digits, exp, q - 1);
        const e = Number(r.slice(r.indexOf("e") + 1));
        if (BigInt(digits) === 0n || (e >= -4 && e < q)) {
          kind = "f";
          q = BigInt(digits) === 0n ? q - 1 : q - 1 - e;
        } else {
          kind = "e";
          q -= 1;
        }
      }
      body = kind === "f" ? fixed(digits, exp, q) : sci(digits, exp, q);
      if (flags.includes("#") && !body.includes("."))
        body = body.includes("e") ? body.replace("e", ".e") : `${body}.`;
    }
    if (flags.includes(",")) body = body.replace(/^\d+/, (t) => t.replace(/\B(?=(\d{3})+$)/g, "G"));
    body = body.replace(".", "D").replaceAll("G", seps.group).replace("D", seps.dec);
    const pre = neg
      ? flags.includes("(")
        ? "("
        : "-"
      : flags.includes("+")
        ? "+"
        : flags.includes(" ")
          ? " "
          : "";
    const post = neg && flags.includes("(") ? ")" : "";
    if (flags.includes("0")) body = body.padStart(width - pre.length - post.length, "0");
    out += pad(pre + body + post);
  }
  return out;
}
