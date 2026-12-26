// Leitura do código JavaScript da pessoa sem executar: chave sem par e guarda de laço infinito.
import { parser } from "@lezer/javascript";

export interface Unbalanced {
  /** O sinal sem par: um de `( [ {` aberto demais, ou um de `) ] }` sobrando. */
  char: string;
  /** Linha onde ele está (1 = primeira). */
  line: number;
}

const PAIR: Readonly<Record<string, string>> = { ")": "(", "]": "[", "}": "{" };
const lineOf = (code: string, at: number) => code.slice(0, at).split("\n").length;

/** Primeiro sinal sem par, ignorando texto, comentário e expressão regular. */
export function findUnbalanced(code: string): Unbalanced | null {
  const open: { char: string; at: number }[] = [];
  let extra: Unbalanced | null = null;
  parser.parse(code).iterate({
    enter(node) {
      if (extra || node.to - node.from < 1) return;
      const name = node.name === "InterpolationStart" ? "{" : node.name;
      const closes = node.name === "InterpolationEnd" ? "}" : name;
      if (name === "(" || name === "[" || name === "{") open.push({ char: name, at: node.from });
      else if (closes in PAIR) {
        if (open.at(-1)?.char === PAIR[closes]) open.pop();
        else {
          const last = open.at(-1);
          extra = last
            ? { char: last.char, line: lineOf(code, last.at) }
            : { char: closes, line: lineOf(code, node.from) };
        }
      }
    },
  });
  if (extra) return extra;
  const last = open.at(-1);
  return last ? { char: last.char, line: lineOf(code, last.at) } : null;
}

/** Nome da função global que o laço chama a cada volta. */
export const LOOP_GUARD = "__volta";

/**
 * Põe `__volta();` no começo do corpo de cada laço, na mesma linha, para um laço infinito ser
 * interrompido sem travar a página. Código com erro de sintaxe volta como está: ele nem roda.
 */
export function guardLoops(code: string): string {
  const inserts: { at: number; text: string }[] = [];
  let broken = false;
  parser.parse(code).iterate({
    enter(node) {
      if (node.type.isError) broken = true;
      if (!/^(?:For|While|Do)Statement$/.test(node.name)) return;
      let body = node.node.lastChild;
      if (node.name === "DoStatement") body = node.node.firstChild?.nextSibling ?? null;
      // `for (...) ;` e afins: o ponto e vírgula sozinho é um corpo vazio.
      if (!body) return;
      if (body.name === "Block") inserts.push({ at: body.from + 1, text: `${LOOP_GUARD}();` });
      else {
        inserts.push({ at: body.from, text: `{${LOOP_GUARD}();` });
        inserts.push({ at: body.to, text: "}" });
      }
    },
  });
  if (broken) return code;
  // Laço dentro de laço sem chaves fecha no mesmo ponto: a ordem de inserção é indiferente ali.
  inserts.sort((a, b) => b.at - a.at);
  let out = code;
  for (const { at, text } of inserts) out = out.slice(0, at) + text + out.slice(at);
  return out;
}
