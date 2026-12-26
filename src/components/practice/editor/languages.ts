// Linguagens do editor. Cada gramática é baixada só quando alguém abre um exercício dela.
import type { Extension } from "@codemirror/state";
import type { CodeRuntime } from "@/domain/lesson";
import { type SqlTable, tablesOf } from "./schema";

export type EditorLang = CodeRuntime | "html" | "css";

/** Espaços por nível, no costume de cada linguagem. */
export const INDENT: Readonly<Record<EditorLang, number>> = {
  java: 4,
  c: 4,
  python: 4,
  js: 2,
  sql: 2,
  html: 2,
  css: 2,
};

/** Sinais que o teclado do celular esconde. */
export const SYMBOLS: Readonly<Record<EditorLang, readonly string[]>> = {
  java: ["{", "}", "(", ")", "[", "]", ";", '"', "=", "<", ">", "&", "|", "!", "+", "-", "*", "/"],
  c: ["{", "}", "(", ")", "[", "]", ";", "=", "&", "|", "~", "^", "<", ">", "*", "#", '"', "/"],
  js: ["{", "}", "(", ")", "[", "]", ";", "=", ">", '"', "`", "$", "<", "&", "|", "!", "+", "/"],
  python: [
    "(",
    ")",
    "[",
    "]",
    ":",
    "=",
    '"',
    "{",
    "}",
    "_",
    "#",
    "<",
    ">",
    "+",
    "-",
    "*",
    "/",
    "%",
  ],
  sql: ["(", ")", ",", "'", "=", "*", ".", ";", "<", ">", "_", "%", "-", "+"],
  html: ["<", ">", "/", "=", '"', "-", "!", "&", ";", "#", "."],
  css: ["{", "}", ":", ";", "-", "#", ".", "(", ")", "%", ",", "@", ">", "*"],
};

export async function loadLanguage(lang: EditorLang, setup = ""): Promise<Extension> {
  switch (lang) {
    case "java":
      return (await import("@codemirror/lang-java")).java();
    case "c":
      return (await import("@codemirror/lang-cpp")).cpp();
    case "js":
      return (await import("@codemirror/lang-javascript")).javascript();
    case "python":
      return (await import("@codemirror/lang-python")).python();
    case "sql": {
      const { sql, SQLite } = await import("@codemirror/lang-sql");
      const schema = Object.fromEntries(
        tablesOf(setup).map((t: SqlTable) => [t.name, t.columns.map((c) => c.name)]),
      );
      return sql({ dialect: SQLite, schema, upperCaseKeywords: true });
    }
    case "html":
      return (await import("@codemirror/lang-html")).html();
    case "css":
      return (await import("@codemirror/lang-css")).css();
  }
}
