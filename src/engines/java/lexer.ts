// Analisador léxico: texto → símbolos, com as mensagens de erro do `javac`.
import type { Const } from "./ast";
import { FatalDiag, type Source } from "./source";

export type TokKind =
  "id" | "kw" | "int" | "long" | "float" | "double" | "char" | "String" | "op" | "eof";

export interface Tok {
  t: TokKind;
  v: string;
  pos: number;
  end: number;
  val?: Const;
  /** Literal inteiro em base 10: só vale até 2147483647 (ou 2147483648 com `-` na frente). */
  dec?: boolean;
}

const KEYWORDS = new Set(
  "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null _".split(
    " ",
  ),
);

const OPS = [
  ">>>=",
  "<<=",
  ">>=",
  ">>>",
  "...",
  "->",
  "::",
  "++",
  "--",
  "&&",
  "||",
  "==",
  "!=",
  "<=",
  ">=",
  "+=",
  "-=",
  "*=",
  "/=",
  "&=",
  "|=",
  "^=",
  "%=",
  "<<",
  ">>",
  "(",
  ")",
  "{",
  "}",
  "[",
  "]",
  ";",
  ",",
  ".",
  "@",
  "=",
  ">",
  "<",
  "!",
  "~",
  "?",
  ":",
  "+",
  "-",
  "*",
  "/",
  "&",
  "|",
  "^",
  "%",
];
const OPS_BY_CHAR = new Map<string, string[]>();
for (const op of OPS) {
  const c = op[0] as string;
  const list = OPS_BY_CHAR.get(c);
  if (list) list.push(op);
  else OPS_BY_CHAR.set(c, [op]);
}

const isIdStart = (c: number, s: string): boolean =>
  (c >= 97 && c <= 122) ||
  (c >= 65 && c <= 90) ||
  c === 95 ||
  c === 36 ||
  (c > 127 && /\p{L}/u.test(s));
const isDigit = (c: number): boolean => c >= 48 && c <= 57;

export function lex(src: Source): Tok[] {
  const s = src.text;
  const n = s.length;
  const out: Tok[] = [];
  let i = 0;

  const fail = (pos: number, original: string, pt: string): never => {
    throw new FatalDiag({ src, pos, original, pt });
  };

  const readEscape = (): string => {
    // s[i] é a barra invertida
    const at = i;
    i++;
    const c = s[i] ?? "";
    i++;
    switch (c) {
      case "n":
        return "\n";
      case "t":
        return "\t";
      case "r":
        return "\r";
      case "b":
        return "\b";
      case "f":
        return "\f";
      case "s":
        return " ";
      case "0":
      case "1":
      case "2":
      case "3":
      case "4":
      case "5":
      case "6":
      case "7": {
        let v = c;
        while (v.length < (c <= "3" ? 3 : 2) && /[0-7]/.test(s[i] ?? "")) v += s[i++];
        return String.fromCharCode(Number.parseInt(v, 8));
      }
      case "'":
      case '"':
      case "\\":
        return c;
      case "u": {
        while (s[i] === "u") i++;
        const hex = s.slice(i, i + 4);
        if (!/^[0-9a-fA-F]{4}$/.test(hex))
          fail(at, "illegal unicode escape", "o código `\\u` precisa de 4 dígitos hexadecimais.");
        i += 4;
        return String.fromCharCode(Number.parseInt(hex, 16));
      }
      default:
        return fail(
          i - 1,
          "illegal escape character",
          `\`\\${c}\` não é uma sequência de escape de Java. Para escrever a barra invertida, use \`\\\\\`.`,
        );
    }
  };

  const textBlock = (start: number): void => {
    // i está depois das três aspas
    while (s[i] === " " || s[i] === "\t" || s[i] === "\f") i++;
    if (s[i] === "\r") i++;
    if (s[i] !== "\n")
      fail(
        start,
        "illegal text block open delimiter sequence, missing line terminator",
        'depois das três aspas que abrem o bloco de texto é preciso quebrar a linha: `"""` fica sozinho no fim da linha.',
      );
    i++;
    let raw = "";
    for (;;) {
      if (i >= n) fail(start, "unclosed text block", 'o bloco de texto não foi fechado com `"""`.');
      if (s.startsWith('"""', i)) break;
      if (s[i] === "\\") {
        raw += s[i] ?? "";
        raw += s[i + 1] ?? "";
        i += 2;
      } else raw += s[i++];
    }
    i += 3;
    const lines = raw.replace(/\r\n?/g, "\n").split("\n");
    const last = lines[lines.length - 1] ?? "";
    let indent = Number.POSITIVE_INFINITY;
    for (const [k, l] of lines.entries()) {
      const blank = l.trim() === "";
      if (blank && k !== lines.length - 1) continue;
      indent = Math.min(indent, l.length - l.trimStart().length);
      if (k === lines.length - 1 && last.trim() === "") indent = Math.min(indent, last.length);
    }
    if (!Number.isFinite(indent)) indent = 0;
    const body = lines
      .map((l) => (l.trim() === "" ? "" : l.slice(indent).replace(/[ \t\f]+$/, "")))
      .join("\n");
    // Interpreta os escapes só depois de tirar a indentação.
    const saveI = i;
    let val = "";
    let k = 0;
    while (k < body.length) {
      if (body[k] !== "\\") {
        val += body[k++];
        continue;
      }
      if (body[k + 1] === "\n") {
        k += 2;
        continue;
      }
      const two = body[k + 1] ?? "";
      const map: Record<string, string> = {
        n: "\n",
        t: "\t",
        r: "\r",
        b: "\b",
        f: "\f",
        s: " ",
        "'": "'",
        '"': '"',
        "\\": "\\",
      };
      if (two in map) {
        val += map[two];
        k += 2;
      } else if (two === "u") {
        val += String.fromCharCode(Number.parseInt(body.slice(k + 2, k + 6), 16));
        k += 6;
      } else if (/[0-7]/.test(two)) {
        const m = /^[0-3]?[0-7]{1,2}/.exec(body.slice(k + 1)) as RegExpExecArray;
        val += String.fromCharCode(Number.parseInt(m[0], 8));
        k += 1 + m[0].length;
      } else
        fail(
          start,
          "illegal escape character",
          `\`\\${two}\` não é uma sequência de escape de Java.`,
        );
    }
    i = saveI;
    out.push({ t: "String", v: s.slice(start, i), pos: start, end: i, val });
  };

  const number = (): void => {
    const start = i;
    const hexF = /^0[xX]([0-9a-fA-F_]*)\.?([0-9a-fA-F_]*)[pP]([+-]?\d+)([fFdD]?)/.exec(
      s.slice(i, i + 80),
    );
    if (hexF) {
      i += hexF[0].length;
      const frac = (hexF[2] ?? "").replace(/_/g, "");
      const n = Number.parseInt((hexF[1] ?? "").replace(/_/g, "") + frac, 16);
      const v = n * 2 ** (Number(hexF[3]) - 4 * frac.length);
      const isF = /f/i.test(hexF[4] ?? "");
      out.push({
        t: isF ? "float" : "double",
        v: s.slice(start, i),
        pos: start,
        end: i,
        val: isF ? Math.fround(v) : v,
      });
      return;
    }
    const hex = /^0[xX]([0-9a-fA-F_]*)([lL]?)/.exec(s.slice(i, i + 80));
    const bin = /^0[bB]([01_]*)([lL]?)/.exec(s.slice(i, i + 90));
    const m = hex ?? bin;
    if (m) {
      i += m[0].length;
      const digits = (m[1] ?? "").replace(/_/g, "");
      if (digits === "")
        fail(
          start,
          hex
            ? "hexadecimal numbers must contain at least one hexadecimal digit"
            : "binary numbers must contain at least one binary digit",
          "faltam os dígitos depois do prefixo do número.",
        );
      const v = BigInt((hex ? "0x" : "0b") + digits);
      const isLong = m[2] !== "";
      if (v >= (isLong ? 1n << 64n : 1n << 32n)) tooLarge(start, digits);
      out.push({
        t: isLong ? "long" : "int",
        v: s.slice(start, i),
        pos: start,
        end: i,
        val: isLong ? BigInt.asIntN(64, v) : Number(BigInt.asIntN(32, v)),
      });
      return;
    }
    const f =
      /^(?:\d[\d_]*\.(?!\.)(?:\d[\d_]*)?|\.\d[\d_]*|\d[\d_]*(?=[eEfFdD]))(?:[eE][+-]?\d[\d_]*)?([fFdD]?)/.exec(
        s.slice(i, i + 400),
      );
    if (f) {
      i += f[0].length;
      const suf = (f[1] ?? "").toLowerCase();
      const v = Number(f[0].replace(/_/g, "").replace(/[fFdD]$/, ""));
      if (/^\d[\d_]*\.?[eE]$/.test(s.slice(start, i + 1)) || /[eE]/.test(s[i] ?? ""))
        fail(
          start,
          "malformed floating-point literal",
          "o número com expoente está incompleto: escreva, por exemplo, `1e3`.",
        );
      const isF = suf === "f";
      out.push({
        t: isF ? "float" : "double",
        v: s.slice(start, i),
        pos: start,
        end: i,
        val: isF ? Math.fround(v) : v,
      });
      return;
    }
    const d = /^\d[\d_]*/.exec(s.slice(i, i + 200)) as RegExpExecArray;
    i += d[0].length;
    if (d[0].endsWith("_"))
      fail(i - 1, "illegal underscore", "o `_` só pode ficar entre dígitos do número.");
    const isLong = /[lL]/.test(s[i] ?? "");
    if (isLong) i++;
    const digits = d[0].replace(/_/g, "");
    let v: bigint;
    const octal = digits.length > 1 && digits.startsWith("0");
    if (octal) {
      if (/[89]/.test(digits))
        fail(
          start,
          `integer number too large: ${digits}`,
          "número que começa com zero é lido em base 8, e nela não existem os dígitos 8 e 9. Tire o zero da frente.",
        );
      v = BigInt(`0o${digits}`);
      if (v >= (isLong ? 1n << 64n : 1n << 32n)) tooLarge(start, digits);
      v = BigInt.asIntN(isLong ? 64 : 32, v);
    } else {
      v = BigInt(digits);
      if (v > (isLong ? 1n << 63n : 1n << 31n)) tooLarge(start, digits);
    }
    out.push({
      t: isLong ? "long" : "int",
      v: s.slice(start, i),
      pos: start,
      end: i,
      val: isLong ? v : Number(v),
      dec: !octal,
    });
  };
  const tooLarge = (pos: number, digits: string): never =>
    fail(
      pos,
      `integer number too large: ${digits}`,
      `o número ${digits} não cabe no tipo. Um \`int\` vai até 2147483647; para mais, use \`long\` com \`L\` no fim, como em \`${digits}L\`.`,
    );

  while (i < n) {
    const c = s.charCodeAt(i);
    if (c === 32 || c === 10 || c === 9 || c === 13 || c === 12) {
      i++;
      continue;
    }
    const start = i;
    if (c === 47 && s[i + 1] === "/") {
      while (i < n && s[i] !== "\n") i++;
      continue;
    }
    if (c === 47 && s[i + 1] === "*") {
      const e = s.indexOf("*/", i + 2);
      if (e < 0)
        fail(start, "unclosed comment", "o comentário aberto com `/*` não foi fechado com `*/`.");
      i = e + 2;
      continue;
    }
    if (isIdStart(c, s[i] as string)) {
      i++;
      while (i < n && (isIdStart(s.charCodeAt(i), s[i] as string) || isDigit(s.charCodeAt(i)))) i++;
      const v = s.slice(start, i);
      out.push({ t: KEYWORDS.has(v) ? "kw" : "id", v, pos: start, end: i });
      continue;
    }
    if (isDigit(c) || (c === 46 && isDigit(s.charCodeAt(i + 1)))) {
      number();
      if (i < n && isIdStart(s.charCodeAt(i), s[i] as string) && s[i] !== "_") {
        // `3abc`: o javac lê dois símbolos e reclama depois; deixamos seguir.
      }
      continue;
    }
    if (c === 34) {
      if (s.startsWith('"""', i)) {
        i += 3;
        textBlock(start);
        continue;
      }
      i++;
      let val = "";
      for (;;) {
        if (i >= n || s[i] === "\n" || s[i] === "\r")
          fail(
            start,
            "unclosed string literal",
            'o texto começou com aspas, mas a linha acabou sem fechar. Falta uma `"`.',
          );
        if (s[i] === '"') break;
        if (s[i] === "\\") val += readEscape();
        else val += s[i++];
      }
      i++;
      out.push({ t: "String", v: s.slice(start, i), pos: start, end: i, val });
      continue;
    }
    if (c === 39) {
      i++;
      if (s[i] === "'")
        fail(
          start,
          "empty character literal",
          'as aspas simples guardam exatamente um caractere. Para texto vazio, use `""`.',
        );
      if (i >= n || s[i] === "\n")
        fail(
          start,
          "illegal line end in character literal",
          "o caractere não foi fechado com `'`.",
        );
      const val = s[i] === "\\" ? readEscape() : (s[i++] as string);
      if (s[i] !== "'")
        fail(
          start,
          "unclosed character literal",
          "aspas simples guardam um único caractere. Para texto, use aspas duplas.",
        );
      i++;
      out.push({ t: "char", v: s.slice(start, i), pos: start, end: i, val: val.charCodeAt(0) });
      continue;
    }
    const ops = OPS_BY_CHAR.get(s[i] as string);
    const op = ops?.find((o) => s.startsWith(o, i));
    if (!op) {
      const ch = String.fromCodePoint(s.codePointAt(i) as number);
      const shown = c > 127 ? `\\u${c.toString(16).padStart(4, "0")}` : ch;
      const quote = /[“”‘’]/.test(ch)
        ? ' Parecem aspas copiadas de um texto formatado: troque por aspas retas (`"`).'
        : "";
      fail(
        start,
        `illegal character: '${shown}'`,
        `o caractere \`${ch}\` não existe em Java fora de um texto.${quote}`,
      );
      continue;
    }
    i += op.length;
    out.push({ t: "op", v: op, pos: start, end: i });
  }
  out.push({ t: "eof", v: "", pos: n, end: n });
  return out;
}
