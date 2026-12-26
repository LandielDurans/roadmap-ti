// `printf` do shell e do awk: conversões do C com largura, precisão e as extensões do bash.
import { hasControl } from "./ansi";
import { fromBytes } from "./bytes";

/** Número em C: %d %i %u %o %x %X %f %F %e %E %g %G %c %s. */
export function convert(
  spec: string,
  type: string,
  value: string | number | bigint,
  width: number | undefined,
  prec: number | undefined,
): string {
  const left = spec.includes("-");
  const plus = spec.includes("+");
  const space = spec.includes(" ");
  const alt = spec.includes("#");
  const group = spec.includes("'");
  let zero = spec.includes("0") && !left;
  let sign = "";
  let body = "";
  const signed = (neg: boolean) => (neg ? "-" : plus ? "+" : space ? " " : "");
  switch (type) {
    case "d":
    case "i": {
      const n = big(value);
      sign = signed(n < 0n);
      body = String(n < 0n ? -n : n);
      if (group) body = body.replace(/\B(?=(\d{3})+$)/g, ",");
      if (prec !== undefined) {
        body = body.padStart(prec, "0");
        zero = false;
      }
      break;
    }
    case "u":
    case "o":
    case "x":
    case "X": {
      const n = BigInt.asUintN(64, big(value));
      body = n.toString(type === "u" ? 10 : type === "o" ? 8 : 16);
      if (prec !== undefined) {
        body = body.padStart(prec, "0");
        zero = false;
      }
      if (alt && n !== 0n) sign = type === "o" ? "0" : type === "u" ? "" : "0x";
      if (type === "X") {
        body = body.toUpperCase();
        sign = sign.toUpperCase();
      }
      break;
    }
    case "f":
    case "F":
    case "e":
    case "E":
    case "g":
    case "G": {
      const n = Number(value);
      const abs = Math.abs(n);
      sign = signed(n < 0 || Object.is(n, -0));
      if (!Number.isFinite(n)) {
        body = Number.isNaN(n) ? "nan" : "inf";
        zero = false;
      } else {
        const lower = type.toLowerCase();
        const p = prec ?? 6;
        if (lower === "f") body = fixed(abs, p);
        else if (lower === "e") body = expo(abs, p);
        else {
          const digits = p === 0 ? 1 : p;
          const x = abs === 0 ? 0 : Number(abs.toExponential(digits - 1).split("e")[1]);
          body = x < -4 || x >= digits ? expo(abs, digits - 1) : fixed(abs, digits - 1 - x);
          if (!alt && body.includes(".")) body = body.replace(/\.?0+(?=e|$)/, "");
        }
        if (alt && !body.includes(".")) body += ".";
      }
      if (type === "E" || type === "G" || type === "F") body = body.toUpperCase();
      break;
    }
    case "c":
      body = typeof value === "number" ? String.fromCodePoint(value) : (String(value)[0] ?? "");
      zero = false;
      break;
    default:
      body = String(value);
      if (prec !== undefined) body = [...body].slice(0, prec).join("");
      zero = false;
  }
  const len = [...body].length + sign.length;
  const fill = Math.max(0, (width ?? 0) - len);
  if (left) return sign + body + " ".repeat(fill);
  return zero ? sign + "0".repeat(fill) + body : " ".repeat(fill) + sign + body;
}
function big(v: string | number | bigint): bigint {
  if (typeof v === "bigint") return v;
  if (typeof v === "string") return BigInt(v || "0");
  if (!Number.isFinite(v)) return v > 0 ? 9223372036854775807n : -9223372036854775808n;
  return BigInt(Math.trunc(v));
}
/** `toFixed` exato: arredonda pelo valor binário real, como a glibc. */
export function fixed(n: number, p: number): string {
  if (n < 1e21 && p <= 100) return even(n.toFixed(p), n, p, (x, q) => x.toFixed(q));
  return BigInt(n).toString() + (p > 0 ? `.${"0".repeat(p)}` : "");
}
/** Empate exato (2.25 com uma casa) vai para o algarismo par; o JavaScript sobe. */
function even(s: string, n: number, p: number, to: (n: number, p: number) => string): string {
  if (p > 60) return s;
  const [digits = "", tail = ""] = to(n, 100).split(/(?=e)/);
  const cut = digits.length - (100 - p);
  const rest = digits.slice(cut).replace(".", "");
  if (!/^50*$/.test(rest)) return s;
  const low = digits.slice(0, cut).replace(/\.$/, "");
  return /[02468]$/.test(low) ? low + tail : s;
}
const expo = (n: number, p: number) =>
  even(n.toExponential(Math.min(100, p)), n, p, (x, q) => x.toExponential(q)).replace(
    /e([+-])(\d)$/,
    "e$10$2",
  );

/** Escapes de `echo -e` e `printf`. `stop` marca `\c`. */
export function escapes(
  s: string,
  o: { echo?: boolean; fmt?: boolean } = {},
): { text: string; stop: boolean } {
  let out = "";
  const bytes: number[] = [];
  const flush = () => {
    if (bytes.length > 0) out += fromBytes(bytes.splice(0));
  };
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== "\\" || i + 1 >= s.length) {
      flush();
      out += s[i];
      continue;
    }
    const c = s[++i] as string;
    const rest = s.slice(i + 1);
    const simple: Record<string, string> = {
      a: "\x07",
      b: "\b",
      e: "\x1b",
      E: "\x1b",
      f: "\f",
      n: "\n",
      r: "\r",
      t: "\t",
      v: "\v",
      "\\": "\\",
    };
    if (simple[c] !== undefined) {
      flush();
      out += simple[c];
      continue;
    }
    if (c === "c") {
      flush();
      return { text: out, stop: true };
    }
    let m: RegExpExecArray | null;
    if (c === "x") {
      m = /^[0-9a-fA-F]{1,2}/.exec(rest);
      if (m) {
        bytes.push(Number.parseInt(m[0], 16));
        i += m[0].length;
        continue;
      }
    } else if (c === "u" || c === "U") {
      m = (c === "u" ? /^[0-9a-fA-F]{1,4}/ : /^[0-9a-fA-F]{1,8}/).exec(rest);
      if (m) {
        flush();
        out += String.fromCodePoint(Number.parseInt(m[0], 16));
        i += m[0].length;
        continue;
      }
    } else if (/[0-7]/.test(c)) {
      // No `echo -e` o octal exige o zero na frente: \0NNN.
      if (!o.echo || c === "0") {
        m = (c === "0" && !o.fmt ? /^[0-7]{0,3}/ : /^[0-7]{0,2}/).exec(rest);
        bytes.push(Number.parseInt((c === "0" && !o.fmt ? "0" : c) + (m?.[0] ?? ""), 8) & 255);
        i += m?.[0].length ?? 0;
        continue;
      }
    } else if (o.fmt && (c === '"' || c === "'")) {
      flush();
      out += c;
      continue;
    }
    flush();
    out += `\\${c}`;
  }
  flush();
  return { text: out, stop: false };
}

/** Aspas de `printf %q`. */
export function quoteQ(s: string): string {
  if (s === "") return "''";
  // Caractere de controle precisa de $'…'.
  if (hasControl(s, true))
    return `$'${s.replace(/[\\']/g, "\\$&").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/\r/g, "\\r").split("\x1b").join("\\E")}'`;
  return s.replace(/[^\w@%+=:./,\-\u0080-\uffff]/g, "\\$&").replace(/^~/, "\\~");
}

const SPEC =
  /%([-+ 0#']*)(\*|\d+)?(?:\.(\*|-?\d+)?)?(?:hh|h|ll|l|L|q|j|z|t)?(\([^)]*\)T|[a-zA-Z%])/y;

/** `printf` do shell: repete o formato enquanto houver argumentos. */
export function shellPrintf(
  fmt: string,
  args: readonly string[],
  o: {
    warn: (msg: string) => void;
    date?: (fmt: string, arg: string | undefined) => string;
    quote?: (s: string) => string;
  },
): { text: string; bad: boolean } {
  let out = "";
  let bad = false;
  let i = 0;
  const number = (s: string | undefined, float: boolean): string | bigint | number => {
    if (s === undefined || s === "") return float ? 0 : 0n;
    if (/^["']/.test(s)) return BigInt(s.codePointAt(1) ?? 0);
    if (float) {
      const m =
        /^\s*[-+]?(?:\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|inf(?:inity)?|nan)/i.exec(s);
      if (!m || m[0].length !== s.length) {
        o.warn(`${s}: invalid number`);
        bad = true;
      }
      return m ? Number(m[0].replace(/inf\w*/i, "Infinity")) : 0;
    }
    const m = /^\s*([-+]?)(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9]\d*)/.exec(s);
    if (!m || m[0].length !== s.length) {
      o.warn(`${s}: invalid ${m && /^0\d/.test(s.trim()) ? "octal number" : "number"}`);
      bad = true;
    }
    if (!m) return 0n;
    const raw = m[2] as string;
    const v = BigInt(/^0[0-7]+$/.test(raw) ? `0o${raw.slice(1)}` : raw);
    return m[1] === "-" ? -v : v;
  };
  do {
    const before = i;
    for (let p = 0; p < fmt.length; ) {
      const c = fmt[p] as string;
      if (c === "\\") {
        let len = 2;
        const m = /^\\(?:x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{1,4}|U[0-9a-fA-F]{1,8}|[0-7]{1,3})/.exec(
          fmt.slice(p),
        );
        if (m) {
          len = m[0].length;
          // Bytes seguidos podem formar um caractere UTF-8.
          for (
            let n = /^\\(?:x[0-9a-fA-F]{1,2}|[0-7]{1,3})/.exec(fmt.slice(p + len));
            n;
            n = /^\\(?:x[0-9a-fA-F]{1,2}|[0-7]{1,3})/.exec(fmt.slice(p + len))
          )
            len += n[0].length;
        }
        const e = escapes(fmt.slice(p, p + len), { fmt: true });
        out += e.text;
        if (e.stop) return { text: out, bad };
        p += len;
        continue;
      }
      if (c !== "%") {
        out += c;
        p++;
        continue;
      }
      SPEC.lastIndex = p;
      const m = SPEC.exec(fmt);
      if (!m) {
        const ch = fmt[p + 1];
        o.warn(ch ? `\`${ch}': invalid format character` : "`%': missing format character");
        return { text: out, bad: true };
      }
      p = SPEC.lastIndex;
      let flags = m[1] ?? "";
      const type = m[4] as string;
      if (type === "%") {
        out += "%";
        continue;
      }
      let width = m[2] === "*" ? Number(number(args[i++], false)) : m[2] ? Number(m[2]) : undefined;
      if (width !== undefined && width < 0) {
        flags += "-";
        width = -width;
      }
      const hasPrec = /\./.test(m[0]);
      const prec = hasPrec
        ? m[3] === "*"
          ? Number(number(args[i++], false))
          : Number(m[3] ?? 0)
        : undefined;
      if (type.startsWith("(")) {
        out += convert(flags, "s", o.date?.(type.slice(1, -2), args[i++]) ?? "", width, prec);
        continue;
      }
      const arg = args[i++];
      if (type === "s") out += convert(flags, "s", arg ?? "", width, prec);
      else if (type === "b") {
        const e = escapes(arg ?? "");
        out += convert(flags, "s", e.text, width, prec);
        if (e.stop) return { text: out, bad };
      } else if (type === "q")
        out += convert(flags, "s", (o.quote ?? quoteQ)(arg ?? ""), width, prec);
      else if (type === "c") out += convert(flags, "c", arg ?? "", width, prec);
      else if ("diuoxX".includes(type))
        out += convert(flags, type, number(arg, false), width, prec);
      else if ("fFeEgG".includes(type)) out += convert(flags, type, number(arg, true), width, prec);
      else {
        o.warn(`\`${type}': invalid format character`);
        return { text: out, bad: true };
      }
    }
    if (i === before) break;
  } while (i < args.length);
  return { text: out, bad };
}
