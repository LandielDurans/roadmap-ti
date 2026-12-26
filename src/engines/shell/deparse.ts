// Mostra uma função como o bash mostra em `type` e `declare -f`: reformatada, não como foi digitada.
import {
  type AndOr,
  type Assign,
  type Cond,
  isAssign,
  type List,
  type Node,
  type Pipeline,
} from "./syntax";

const assign = (a: Assign): string =>
  `${a.name}${a.index ? `[${a.index.raw}]` : ""}${a.append ? "+" : ""}=${
    a.array
      ? `(${a.array.map((x) => `${x.index ? `[${x.index.raw}]=` : ""}${x.value.raw}`).join(" ")})`
      : (a.value?.raw ?? "")
  }`;
function cond(c: Cond): string {
  switch (c.c) {
    case "and":
      return `${cond(c.a)} && ${cond(c.b)}`;
    case "or":
      return `${cond(c.a)} || ${cond(c.b)}`;
    case "not":
      return `! ${cond(c.a)}`;
    case "un":
      return `${c.op} ${c.a.raw}`;
    case "bin":
      return `${c.a.raw} ${c.op} ${c.b.raw}`;
    default:
      return c.a.raw;
  }
}
/** Comandos de um corpo, separados por ";" e quebra de linha. */
function body(l: List, ind: string, last: boolean): string {
  return l
    .map((ao, i) => {
      const text =
        pipeline(ao.first, ind) + ao.rest.map((r) => ` ${r.op} ${pipeline(r.pipe, ind)}`).join("");
      return `${ind}${text}${ao.bg ? " &" : i < l.length - 1 || last ? ";" : ""}\n`;
    })
    .join("");
}
const inline = (l: List, ind: string): string =>
  l
    .map(
      (ao) =>
        pipeline(ao.first, ind) + ao.rest.map((r) => ` ${r.op} ${pipeline(r.pipe, ind)}`).join(""),
    )
    .join("; ");
const pipeline = (p: Pipeline, ind: string): string =>
  (p.timed ? "time " : "") + (p.neg ? "! " : "") + p.cmds.map((c) => node(c, ind)).join(" | ");

function node(n: Node, ind: string): string {
  const more = `${ind}    `;
  const redirs = n.redirs
    .map(
      (r) =>
        ` ${r.fd ?? ""}${r.op}${/^(>&|<&|<<)/.test(r.op) && r.op !== "<<<" ? "" : " "}${r.target.raw}`,
    )
    .join("");
  const docs = n.redirs
    .filter((r) => r.body)
    .map((r) => `\n${r.body?.raw}${r.target.raw.replace(/["'\\]/g, "")}\n`)
    .join("");
  const end = redirs + docs;
  switch (n.k) {
    case "simple":
      return (
        [...n.assigns.map(assign), ...n.words.map((w) => (isAssign(w) ? assign(w) : w.raw))].join(
          " ",
        ) + end
      );
    case "group":
      return `{ \n${body(n.body, more, false)}${ind}}${end}`;
    case "subshell":
      return `( ${inline(n.body, ind)} )${end}`;
    case "if": {
      const clauses = n.clauses
        .map(
          (c, i) =>
            `${i === 0 ? "if" : `${ind}elif`} ${inline(c.cond, ind)}; then\n${body(c.body, more, true)}`,
        )
        .join("");
      return `${clauses}${n.other ? `${ind}else\n${body(n.other, more, true)}` : ""}${ind}fi${end}`;
    }
    case "for":
    case "select":
      return `${n.k} ${n.name}${n.words ? ` in ${n.words.map((w) => w.raw).join(" ")}` : ' in "$@"'};\n${ind}do\n${body(n.body, more, true)}${ind}done${end}`;
    case "cfor":
      return `for ((${n.init.raw}; ${n.test.raw.trim()}; ${n.step.raw.trim()}))\n${ind}do\n${body(n.body, more, true)}${ind}done${end}`;
    case "while":
      return `${n.until ? "until" : "while"} ${inline(n.cond, ind)}; do\n${body(n.body, more, true)}${ind}done${end}`;
    case "case":
      return `case ${n.word.raw} in \n${n.items
        .map(
          (i) =>
            `${more}${i.pats.map((p) => p.raw).join(" | ")})\n${body(i.body, `${more}    `, false)}${more}${i.end}\n`,
        )
        .join("")}${ind}esac${end}`;
    case "cond":
      return `[[ ${cond(n.expr)} ]]${end}`;
    case "arith":
      return `((${n.expr.raw}))${end}`;
    case "func":
      return `function ${n.name} () \n${ind}${node(n.body, ind)}`;
  }
}
/** Um comando numa linha, como o `$BASH_COMMAND` mostra. */
export const commandText = (n: Node): string => node(n, "");
const PIPES = new WeakMap<Pipeline, string>();
/** Um pipe, como aparece no `jobs` e na mensagem de um sinal. */
export function pipeText(p: Pipeline): string {
  let s = PIPES.get(p);
  if (s === undefined) {
    s =
      (p.timed ? "time " : "") +
      p.cmds
        .map((c) =>
          c.k === "group"
            ? node(c, "").replace(/^\{ [\s\S]*\n\}/, `{ ${inline(c.body, "")}; }`)
            : node(c, ""),
        )
        .join(" | ");
    PIPES.set(p, s);
  }
  return s;
}
/** Um trabalho em segundo plano, como o `jobs` mostra. */
export const describeJob = (ao: AndOr): string =>
  pipeText(ao.first) +
  ao.rest.map((r) => ` ${r.op} ${r.pipe.neg ? "! " : ""}${pipeText(r.pipe)}`).join("");
/** Função exportada com `export -f`, como vai no ambiente. */
export const exportedText = (f: Extract<Node, { k: "func" }>): string => `() ${node(f.body, "")}`;
export const deparse = (f: Extract<Node, { k: "func" }>): string =>
  `${f.name} () \n${node(f.body, "")}`;
