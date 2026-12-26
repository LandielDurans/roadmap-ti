// Avisos: o código compila, mas tem cara de engano. Nunca reprovam ninguém.
// Os que têm `original` são os do `javac -Xlint`; os outros o `javac` não dá, mas as IDEs dão.
import type { RunError } from "@/application/practice/runner";
import type { Case, ClassDecl, Expr, Stmt } from "./ast";
import { canComplete, kids, type Node } from "./flow";
import type { Source } from "./source";
import type { Type } from "./types";

const MAX = 5;
const BOXES = new Set([
  "java.lang.Integer",
  "java.lang.Long",
  "java.lang.Short",
  "java.lang.Byte",
  "java.lang.Character",
  "java.lang.Double",
  "java.lang.Float",
]);
const full = (t: Type | undefined): string => (t?.tag === "class" ? t.sym.full : "");
const isFloating = (t: Type | undefined): boolean =>
  t?.tag === "prim" && (t.name === "double" || t.name === "float");
const bare = (e: Expr | undefined): Expr | undefined => (e?.k === "Paren" ? bare(e.e) : e);

/** `a / b` entre inteiros, com sobra perdida (ou que não dá para saber antes de rodar). */
function cutsDivision(e0: Expr | undefined): Expr | null {
  const e = bare(e0);
  if (e?.k !== "Binary" || e.op !== "/" || e.type?.tag !== "prim" || isFloating(e.type))
    return null;
  const { cv: l } = e.l;
  const { cv: r } = e.r;
  if (typeof l === "number" && typeof r === "number" && r !== 0 && l % r === 0) return null;
  return e;
}
/** Cai do caso anterior para este sem querer? Mesma regra do `javac`: grupo de `case` vazio não conta. */
const fallsInto = (prev: Case | undefined): boolean =>
  prev !== undefined &&
  !prev.arrow &&
  prev.body.length > 0 &&
  !prev.body.some((s) => s.k === "Break") &&
  canComplete({ k: "Block", body: prev.body, pos: 0, start: 0, end: 0 });

/** Avisos do código da pessoa, na ordem das linhas. Chame só depois de compilar sem erro. */
export function findWarnings(classes: readonly ClassDecl[], src: Source): RunError[] {
  const out: RunError[] = [];
  const say = (pos: number, pt: string, lint?: string): void => {
    const line = src.line(pos);
    const message = `Linha ${line}: ${pt}`;
    // Código escondido do exercício não conta, e o mesmo aviso aparece uma vez por linha.
    if (line <= 0 || out.some((w) => w.message === message)) return;
    out.push({
      message,
      line,
      column: src.column(pos),
      ...(lint ? { original: `${src.file}:${line}: warning: ${lint}` } : {}),
    });
  };
  const emptyBody = (body: Stmt, word: "for" | "while"): void => {
    if (body.k === "Empty")
      say(
        body.pos,
        `há um \`;\` logo depois do \`${word}\`, então o laço repete sem fazer nada. O bloco de baixo roda uma vez só, fora dele.`,
      );
  };
  const division = (e: Expr | undefined): void => {
    const d = cutsDivision(e);
    if (d)
      say(
        d.pos,
        "os dois lados da divisão são inteiros, então a parte decimal se perde antes de virar `double`. Para manter, converta um dos lados: `(double) a / b`.",
      );
  };
  const visit = (n: Node | undefined): void => {
    if (!n) return;
    switch (n.k) {
      case "If":
        if (n.a.k === "Empty")
          say(
            n.a.pos,
            "há um `;` logo depois do `if`, então ele não controla nada. O que vem embaixo roda sempre.",
            "[empty] empty statement after if",
          );
        break;
      case "For":
        emptyBody(n.body, "for");
        break;
      case "While":
        emptyBody(n.body, "while");
        break;
      case "Switch":
        for (const [i, c] of n.cases.entries())
          if (fallsInto(n.cases[i - 1]))
            say(
              c.pos,
              "o caso de cima não termina com `break`, então a execução continua neste também.",
              "[fallthrough] possible fall-through into case",
            );
        break;
      case "Binary":
        if (n.op === "==" || n.op === "!=") {
          const a = full(n.l.type);
          const b = full(n.r.type);
          if (a === "java.lang.String" && b === a)
            say(
              n.pos,
              `\`${n.op}\` entre textos compara se são o mesmo objeto, e não se têm as mesmas letras. Use \`equals\`.`,
            );
          else if (BOXES.has(a) && BOXES.has(b))
            say(
              n.pos,
              `\`${n.op}\` entre dois \`${a.slice(10)}\` compara os objetos, e não os números. Use \`equals\`.`,
            );
        }
        break;
      case "LocalVar":
        if (isFloating(n.sym?.type)) division(n.init);
        break;
      case "Cast":
        if (isFloating(n.type)) division(n.e);
        break;
      case "ClassDecl":
        for (const c of n.consts) for (const x of [...c.args, c.body]) visit(x);
        for (const m of n.members) {
          if (m.k === "ClassDecl") visit(m);
          else if (m.k !== "FieldDecl") visit(m.body);
          else {
            if (isFloating(m.sym?.type)) division(m.init);
            visit(m.init);
          }
        }
        break;
      default:
    }
    for (const k of kids(n)) visit(k);
  };
  for (const c of classes) visit(c);
  return out.sort((a, b) => (a.line ?? 0) - (b.line ?? 0)).slice(0, MAX);
}
