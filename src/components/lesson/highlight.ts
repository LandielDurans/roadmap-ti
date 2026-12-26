// Realce do código só de leitura, na aula e nos exercícios. O editor da bancada tem o dele.
import type { CodeLang } from "@/domain/lesson";

/** k palavra-chave · s texto · c comentário · n número · f função, seletor ou tag · p propriedade */
export type TokenKind = "k" | "s" | "c" | "n" | "f" | "p" | "";
export interface Token {
  kind: TokenKind;
  text: string;
}

type Rule = [TokenKind, RegExp];

const words = (list: string, flags = "y") =>
  new RegExp(`\\b(?:${list.trim().split(/\s+/).join("|")})\\b`, flags);
const DQ = /"(?:[^"\\\n]|\\.)*"?/y;
const SQ = /'(?:[^'\\\n]|\\.)*'?/y;
const NUM = /\b(?:0[xXbB][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)[a-zA-Z%]*/y;
const CALL = /[A-Za-z_$][\w$]*(?=\s*\()/y;
const LINE = /\/\/[^\n]*/y;
const BLOCK = /\/\*[\s\S]*?(?:\*\/|$)/y;

const JS_WORDS =
  "const let var function return if else for while do switch case break continue new class extends implements interface type enum import export from default async await try catch finally throw typeof instanceof in of this super null undefined true false void as readonly keyof";
const JAVA_WORDS =
  "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new null package private protected public record return sealed permits short static strictfp super switch synchronized this throw throws transient true false try var void volatile while yield";
const C_WORDS =
  "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false NULL uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t size_t";
const PY_WORDS =
  "and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield match case self";
const SQL_WORDS =
  "select from where group by order having join inner left right full outer cross on as and or not null is in exists between like limit offset insert into values update set delete create table index view primary key foreign references unique check default constraint alter add drop distinct union all case when then else end with recursive begin commit rollback count sum avg min max over partition explain analyze integer text numeric timestamp boolean asc desc";
const SH_WORDS =
  "if then else elif fi for in do done while until case esac function return exit export local set source sudo";

const RULES: Record<CodeLang, Rule[]> = {
  js: [
    ["c", LINE],
    ["c", BLOCK],
    ["s", DQ],
    ["s", SQ],
    ["s", /`(?:[^`\\]|\\.)*`?/y],
    ["k", words(JS_WORDS)],
    ["f", CALL],
    ["n", NUM],
  ],
  ts: [],
  java: [
    ["c", LINE],
    ["c", BLOCK],
    ["s", /"""[\s\S]*?(?:"""|$)/y],
    ["s", DQ],
    ["s", SQ],
    ["p", /@\w+/y],
    ["k", words(JAVA_WORDS)],
    ["f", CALL],
    ["n", NUM],
  ],
  c: [
    ["c", LINE],
    ["c", BLOCK],
    ["p", /#\s*\w+/y],
    ["s", DQ],
    ["s", SQ],
    ["s", /<[\w/.]+\.h>/y],
    ["k", words(C_WORDS)],
    ["f", CALL],
    ["n", NUM],
  ],
  python: [
    ["c", /#[^\n]*/y],
    ["s", /[rbfu]*"""[\s\S]*?(?:"""|$)/y],
    ["s", /[rbfu]*'''[\s\S]*?(?:'''|$)/y],
    ["s", /[rbfu]?"(?:[^"\\\n]|\\.)*"?/y],
    ["s", /[rbfu]?'(?:[^'\\\n]|\\.)*'?/y],
    ["p", /@[\w.]+/y],
    ["k", words(PY_WORDS)],
    ["f", CALL],
    ["n", NUM],
  ],
  sql: [
    ["c", /--[^\n]*/y],
    ["c", BLOCK],
    ["s", SQ],
    ["k", words(SQL_WORDS, "iy")],
    ["n", NUM],
  ],
  bash: [
    ["c", /#[^\n]*/y],
    ["s", DQ],
    ["s", /'[^']*'?/y],
    ["p", /\$(?:\{[^}]*\}|\w+|[?#@*!$])/y],
    ["k", words(SH_WORDS)],
    ["n", /(?<=\s)--?[A-Za-z][\w-]*/y],
  ],
  html: [
    ["c", /<!--[\s\S]*?(?:-->|$)/y],
    ["k", /<!doctype[^>]*>/iy],
    ["f", /<\/?[A-Za-z][\w-]*/y],
    ["f", /\/?>/y],
    ["s", DQ],
    ["p", /[A-Za-z_:@][\w:.-]*(?==)/y],
  ],
  css: [
    ["c", BLOCK],
    ["s", DQ],
    ["s", SQ],
    ["k", /@[\w-]+/y],
    ["p", /(?:--)?[A-Za-z-]+(?=\s*:\s)/y],
    ["n", /#[\da-fA-F]{3,8}\b/y],
    ["n", /-?\b\d*\.?\d+(?:%|[a-z]+)?/y],
    ["f", /[.#&:*]?:?[A-Za-z][\w-]*(?=[^;{}]*\{)/y],
  ],
  yaml: [
    ["c", /#[^\n]*/y],
    ["p", /[\w./-]+(?=:(?:\s|$))/my],
    ["s", DQ],
    ["s", SQ],
    ["k", /\b(?:true|false|null)\b/y],
    ["n", NUM],
  ],
  json: [
    ["p", /"(?:[^"\\\n]|\\.)*"(?=\s*:)/y],
    ["s", DQ],
    ["k", /\b(?:true|false|null)\b/y],
    ["n", NUM],
  ],
  http: [
    ["k", /^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/my],
    ["k", /^HTTP\/[\d.]+ \d{3}[^\n]*/my],
    ["p", /^[A-Za-z][\w-]*(?=:\s)/my],
    ["s", DQ],
    ["n", NUM],
  ],
  texto: [],
};
RULES.ts = RULES.js;

/** Trechos do código, linha a linha. Juntar o texto dos trechos devolve o código original. */
export function highlight(code: string, lang: CodeLang): Token[][] {
  const rules = RULES[lang];
  const lines: Token[][] = [[]];
  const push = (kind: TokenKind, text: string) => {
    for (const [i, part] of text.split("\n").entries()) {
      if (i > 0) lines.push([]);
      const line = lines[lines.length - 1] as Token[];
      const last = line[line.length - 1];
      if (part === "") continue;
      if (last && last.kind === kind) last.text += part;
      else line.push({ kind, text: part });
    }
  };
  let at = 0;
  while (at < code.length) {
    let hit = false;
    for (const [kind, re] of rules) {
      re.lastIndex = at;
      const m = re.exec(code);
      if (!m?.[0]) continue;
      push(kind, m[0]);
      at += m[0].length;
      hit = true;
      break;
    }
    if (hit) continue;
    // Sem regra: anda uma palavra inteira, para "forma" não virar a palavra-chave "for".
    const plain = /[\p{L}\p{N}_$]+|[\s\S]/uy;
    plain.lastIndex = at;
    const text = plain.exec(code)?.[0] ?? code.charAt(at);
    push("", text);
    at += text.length;
  }
  return lines;
}
