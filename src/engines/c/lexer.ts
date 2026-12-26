// Texto → tokens. Comentário vira espaço; `\` no fim da linha emenda.
import { CompileError, type Loc, type Origin, Unsupported } from "./diagnostics";

export interface Tok extends Loc {
  k: "id" | "num" | "str" | "chr" | "p" | "eof";
  s: string;
  /** Primeiro token da linha lógica (importa para as diretivas). */
  bol: boolean;
  /** Havia espaço antes (importa para `#` e para macro com parâmetro). */
  sp: boolean;
  /** Macros já expandidas neste token, para não repetir. */
  hide?: ReadonlySet<string>;
  /** Veio do corpo desta macro, escrito nesta posição. */
  mac?: Loc & { name: string };
}

/** Grafias antigas de `[ ] { } #`, para teclados sem essas teclas. */
const DIGRAPH: Record<string, string> = { "<:": "[", ":>": "]", "<%": "{", "%>": "}", "%:": "#" };
const PUNCT = [
  ...Object.keys(DIGRAPH),
  "<<=",
  ">>=",
  "...",
  "->",
  "++",
  "--",
  "<<",
  ">>",
  "<=",
  ">=",
  "==",
  "!=",
  "&&",
  "||",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "##",
];
const ID0 = /[A-Za-z_$\u0080-\uffff]/;
const ID = /[A-Za-z0-9_$\u0080-\uffff]/;

export function lex(src: string, from: Origin): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  let line = 1;
  let lineStart = 0;
  let bol = true;
  let sp = false;
  const n = src.length;
  /** Pula `\` + quebra de linha. */
  const splice = () => {
    while (
      src[i] === "\\" &&
      (src[i + 1] === "\n" || (src[i + 1] === "\r" && src[i + 2] === "\n"))
    ) {
      i += src[i + 1] === "\r" ? 3 : 2;
      line++;
      lineStart = i;
    }
  };
  const here = (): Loc => ({ line, col: i - lineStart + 1, from });
  const push = (k: Tok["k"], s: string, at: Loc) => {
    out.push({ k, s, bol, sp, ...at });
    bol = false;
    sp = false;
  };
  while (i < n) {
    splice();
    const c = src[i] as string;
    if (c === undefined) break;
    if (c === "\n") {
      i++;
      line++;
      lineStart = i;
      bol = true;
      sp = false;
      continue;
    }
    if (/\s|\uFEFF/.test(c)) {
      i++;
      sp = true;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      while (i < n && src[i] !== "\n") {
        splice();
        if (src[i] !== "\n") i++;
      }
      sp = true;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const at = here();
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") {
          line++;
          lineStart = i + 1;
        }
        i++;
      }
      if (i >= n)
        throw new CompileError(
          "O comentário aberto com `/*` nunca foi fechado com `*/`.",
          "unterminated comment",
          at,
        );
      i += 2;
      sp = true;
      continue;
    }
    const at = here();
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] ?? ""))) {
      let s = "";
      while (i < n) {
        const d = src[i] as string;
        if (
          /[eEpP]/.test(d) &&
          /[+-]/.test(src[i + 1] ?? "") &&
          !/^0[xX]/.test(s) === /[eE]/.test(d)
        ) {
          s += d + src[i + 1];
          i += 2;
        } else if (/[0-9A-Za-z_.]/.test(d) || (d === "'" && /[0-9a-fA-F]/.test(src[i + 1] ?? ""))) {
          s += d;
          i++;
        } else break;
      }
      push("num", s, at);
      continue;
    }
    if (ID0.test(c)) {
      let s = "";
      while (i < n && ID.test(src[i] as string)) {
        s += src[i++];
        splice();
      }
      if ((src[i] === '"' || src[i] === "'") && /^(L|u8|u|U)$/.test(s)) {
        // `u8"…"` já é o que o motor usa em todo texto.
        if (s === "u8") continue;
        throw new Unsupported(
          `\`${s}${src[i]}…${src[i]}\` é texto largo (\`wchar_t\`), que não é simulado aqui.`,
          at,
        );
      }
      push("id", s, at);
      continue;
    }
    if (c === '"' || c === "'") {
      let s = c;
      i++;
      while (i < n && src[i] !== c && src[i] !== "\n") {
        splice();
        if (src[i] === "\\") s += src[i++];
        if (i < n) s += src[i++];
      }
      if (src[i] !== c) {
        // Aspas simples soltas só importam fora de diretivas como `#error`.
        throw new CompileError(
          c === '"'
            ? "O texto entre aspas não foi fechado nesta linha: falta a aspa dupla do fim."
            : "O caractere entre aspas simples não foi fechado nesta linha.",
          `missing terminating ${c} character`,
          at,
        );
      }
      s += c;
      i++;
      push(c === '"' ? "str" : "chr", s, at);
      continue;
    }
    const p3 = src.slice(i, i + 3);
    const p2 = src.slice(i, i + 2);
    const p = PUNCT.includes(p3) ? p3 : PUNCT.includes(p2) ? p2 : c;
    if (p.length === 1 && !"+-*/%=<>!&|^~?:;,.()[]{}#".includes(p))
      throw new CompileError(
        `O caractere \`${p === "`" ? "crase" : p}\` não existe em C neste ponto.`,
        `stray '${p}' in program`,
        at,
      );
    i += p.length;
    push("p", DIGRAPH[p] ?? p, at);
  }
  out.push({ k: "eof", s: "", bol: true, sp: false, line, col: Math.max(i - lineStart, 1), from });
  return out;
}

const SIMPLE: Record<string, number> = {
  n: 10,
  t: 9,
  r: 13,
  a: 7,
  b: 8,
  f: 12,
  v: 11,
  e: 27,
  "\\": 92,
  "'": 39,
  '"': 34,
  "?": 63,
};
const utf8 = new TextEncoder();

/** Bytes de um literal, sem as aspas e sem o `\0` final. */
export function literalBytes(tok: Tok): number[] {
  const s = tok.s.slice(1, -1);
  const out: number[] = [];
  for (let i = 0; i < s.length; ) {
    const c = s[i] as string;
    if (c !== "\\") {
      const cp = s.codePointAt(i) as number;
      const ch = String.fromCodePoint(cp);
      out.push(...utf8.encode(ch));
      i += ch.length;
      continue;
    }
    const e = s[i + 1] as string;
    const oct = /^[0-7]{1,3}/.exec(s.slice(i + 1));
    if (oct) {
      out.push(Number.parseInt(oct[0], 8) & 255);
      i += 1 + oct[0].length;
    } else if (e === "x") {
      const hex = /^[0-9a-fA-F]+/.exec(s.slice(i + 2));
      if (!hex)
        throw new CompileError(
          "`\\x` precisa de dígitos hexadecimais logo depois, como em `\\x0A`.",
          "\\x used with no following hex digits",
          tok,
        );
      out.push(Number.parseInt(hex[0], 16) & 255);
      i += 2 + hex[0].length;
    } else {
      // Escape desconhecido: o gcc avisa e usa o próprio caractere.
      out.push(SIMPLE[e] ?? e.charCodeAt(0) & 255);
      i += 2;
    }
  }
  return out;
}
