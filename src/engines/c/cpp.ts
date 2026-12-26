// Sketch de Arduino é C++. O que só existe lá pode estar certo no projeto da pessoa, então a
// resposta é "não suportado", com o jeito de escrever o mesmo em C (ADR 0011).
import { Unsupported } from "./diagnostics";
import type { Tok } from "./lexer";

const WORD: Record<string, string> = { and: "&&", or: "||", not: "!", xor: "^" };

/** Procura, no programa já expandido, construções que só existem em C++. */
export function cppOnly(toks: Tok[]) {
  const is = (i: number, s: string) => toks[i]?.k !== "str" && toks[i]?.s === s;
  const id = (i: number) => toks[i]?.k === "id";
  const no = (t: Tok, what: string) => {
    throw new Unsupported(`${what} é de C++, e este simulador executa C.`, t);
  };
  /** Índice do fecha que casa com o abre em `i`. */
  const close = (i: number): number => {
    let depth = 0;
    for (let j = i; j < toks.length; j++) {
      const t = toks[j] as Tok;
      if (t.k !== "p") continue;
      if ("([{".includes(t.s)) depth++;
      else if (")]}".includes(t.s) && --depth === 0) return j;
    }
    return toks.length;
  };

  /** Assinatura de cada função definida, para reconhecer a sobrecarga. */
  const seen = new Map<string, string>();
  let depth = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i] as Tok;
    if (t.k === "p") {
      if (t.s === "{") depth++;
      else if (t.s === "}") depth--;
      else if (t.s === ":" && is(i + 1, ":")) no(t, "O operador `::`");
      else if (
        t.s === "[" &&
        (is(i + 1, "]") || ((is(i + 1, "&") || is(i + 1, "=")) && is(i + 2, "]") && !id(i - 1))) &&
        (is(i - 1, "(") || is(i - 1, ",") || is(i - 1, "="))
      )
        throw new Unsupported(
          "Função sem nome (`[](){ … }`) é de C++. Em C, escreva uma função com nome e passe o nome dela.",
          t,
        );
      continue;
    }
    if (t.k !== "id") continue;
    if (t.s === "struct" && id(i + 1) && is(i + 2, "{")) {
      const name = (toks[i + 1] as Tok).s;
      for (let j = i + 3; j < close(i + 2); j++)
        if (is(j, name) && is(j + 1, "(") && !is(j - 1, "struct"))
          throw new Unsupported(
            `Construtor de \`struct\` é de C++. Em C, preencha os campos com \`= { … }\` ou numa função de início.`,
            toks[j] as Tok,
          );
    }
    if (t.s === "for" && is(i + 1, "(")) {
      const end = close(i + 1);
      const inside = toks.slice(i + 2, end);
      if (inside.some((x) => x.k === "p" && x.s === ":") && !inside.some((x) => x.s === ";"))
        throw new Unsupported(
          "`for (int x : vetor)` é de C++. Em C, percorra pelo índice: `for (int i = 0; i < n; i++)`.",
          t,
        );
    } else if (t.s === "enum" && (is(i + 1, "class") || is(i + 1, "struct"))) no(t, "`enum class`");
    else if (/^(static|const|reinterpret|dynamic)_cast$/.test(t.s))
      throw new Unsupported(`\`${t.s}\` é de C++. Em C, converta com \`(int)x\`.`, t);
    else if (Object.hasOwn(WORD, t.s) && !is(i + 1, "(") && !is(i - 1, ".") && !is(i - 1, "->"))
      throw new Unsupported(`\`${t.s}\` é de C++. Em C, use \`${WORD[t.s]}\`.`, t);
    else if (t.s === "auto" && id(i + 1) && is(i + 2, "="))
      throw new Unsupported(
        "`auto` com o tipo deduzido é de C++. Em C, escreva o tipo da variável.",
        t,
      );
    else if (
      id(i - 1) &&
      is(i + 1, "{") &&
      !/^(struct|union|enum|do|else)$/.test(toks[i - 1]?.s ?? "")
    ) {
      // `int x{5};` é C++; `void setup {` é só um `()` esquecido, e segue como erro.
      const end = close(i + 1);
      if (is(end + 1, ";") && !toks.slice(i + 2, end).some((x) => x.s === ";"))
        throw new Unsupported(`\`${t.s}{…}\` é de C++. Em C, comece a variável com \`=\`.`, t);
    } else if (depth === 0 && id(i - 1) && is(i + 1, "(")) {
      const end = close(i + 1);
      const params = toks.slice(i + 2, end);
      if (params.some((x) => x.k === "p" && x.s === "="))
        throw new Unsupported(
          "Parâmetro com valor padrão (`int b = 2`) é de C++. Em C, passe todos os valores na chamada.",
          t,
        );
      if (is(end + 1, "{")) {
        const count = String(params.filter((x) => x.s === ",").length) + (params.length ? "" : "-");
        const old = seen.get(t.s);
        if (old !== undefined && old !== count)
          throw new Unsupported(
            `Duas funções \`${t.s}\` com parâmetros diferentes (sobrecarga) é de C++. Em C, dê um nome a cada uma.`,
            t,
          );
        seen.set(t.s, count);
      }
    }
  }
}
