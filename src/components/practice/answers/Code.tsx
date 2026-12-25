// Código dos exercícios: linha numerada, quebra com recuo (nada de rolagem lateral no celular)
// e realce simples por expressão regular. Não analisa a linguagem: só ajuda o olho.
import type { ReactNode } from "react";
import type { CodeLang } from "@/domain/lesson";

const C_LIKE =
  "abstract boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public record return sealed short static super switch this throw throws true false try var void while yield";
const KEYWORDS: Partial<Record<CodeLang, string>> = {
  java: C_LIKE,
  js: `${C_LIKE} async await delete export from function let of typeof undefined`,
  ts: `${C_LIKE} as async await export from function keyof let number of readonly string type typeof undefined unknown`,
  c: `${C_LIKE} define extern include inline register signed sizeof struct typedef union unsigned volatile uint8_t uint16_t uint32_t int8_t int16_t int32_t size_t NULL`,
  python:
    "and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield",
  sql: "add all alter and as asc avg between by case check commit constraint count create cross default delete desc distinct drop else end exists foreign from full group having in index inner insert into is join key left like limit max min not null on or order outer over partition primary references right rollback select set sum table then transaction union unique update values view when where with",
  bash: "case cat cd chmod chown do done echo elif else esac exit export fi find for function grep if in local read return sudo then until while",
};
const WORDS = new Map(
  Object.entries(KEYWORDS).map(([lang, words]) => [lang, new Set(words.split(" "))]),
);
const COMMENT: Partial<Record<CodeLang, string>> = {
  java: "//.*|/\\*.*|^\\s*\\*.*",
  js: "//.*|/\\*.*|^\\s*\\*.*",
  ts: "//.*|/\\*.*|^\\s*\\*.*",
  c: "//.*|/\\*.*|^\\s*\\*.*",
  css: "/\\*.*",
  python: "#.*",
  bash: "(?<=^|\\s)#.*",
  yaml: "(?<=^|\\s)#.*",
  sql: "--.*",
  html: "<!--.*",
};
const STRING = `"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\``;
const NUMBER = "\\b(?:0x[\\da-fA-F]+|0b[01]+|\\d[\\d_]*(?:\\.\\d+)?)\\w?\\b";
/** O que é nome neste formato: tag, chave ou palavra. */
const NAME: Partial<Record<CodeLang, string>> = {
  html: "</?[\\w-]+|/?>",
  yaml: "^\\s*(?:- )?[\\w.-]+(?=:)",
  css: "[\\w-]+(?=\\s*:)",
};

export function Highlight({ text, lang }: { text: string; lang: CodeLang }) {
  if (lang === "texto" || lang === "http") return text;
  const parts = [COMMENT[lang] ?? "(?!)", STRING, NUMBER, NAME[lang] ?? "[A-Za-z_]\\w*"];
  const re = new RegExp(parts.map((p) => `(${p})`).join("|"), "g");
  const words = WORDS.get(lang);
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const [found, comment, string, number] = m;
    const isName = NAME[lang] ? true : words?.has(lang === "sql" ? found.toLowerCase() : found);
    const tone = comment ? "c" : string ? "s" : number ? "n" : isName ? "k" : null;
    if (!tone) continue;
    out.push(
      text.slice(last, m.index),
      <span key={m.index} className={`tok-${tone}`}>
        {found}
      </span>,
    );
    last = m.index + found.length;
  }
  out.push(text.slice(last));
  return out;
}

/** Recuo da linha, para a continuação de uma linha quebrada ficar alinhada a ela. */
export const indentStyle = (line: string) =>
  ({
    "--indent": (/^\s*/.exec(line)?.[0] ?? "").replace(/\t/g, "    ").length,
  }) as React.CSSProperties;

export function CodeLines({ code, lang }: { code: string; lang: CodeLang }) {
  return (
    <pre className="ex-code">
      {code.split("\n").map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: linhas de um texto imutável
        <span key={i} className="ex-line">
          <span className="ex-line-n" data-n={i + 1} />
          <code style={indentStyle(line)}>
            <Highlight text={line} lang={lang} />
            {"\n"}
          </code>
        </span>
      ))}
    </pre>
  );
}
