import { expect, test } from "vitest";
import type { TerminalExercise } from "@/domain/lesson";
import { judge } from "./testing";

// O juiz para no primeiro objetivo em aberto. Isto garante que ele ainda exige todos.
const exercicio: TerminalExercise = {
  id: "tres-arquivos",
  kind: "terminal",
  level: "pratica",
  title: "Três arquivos",
  prompt: "Crie `a`, `b` e `c`.",
  setup: {},
  goals: ["a", "b", "c"].map((f) => ({ name: `existe ${f}`, check: `[ -e /tmp/${f} ]` })),
  solution: ["touch /tmp/a /tmp/b /tmp/c"],
  hints: [],
  explain: "",
};

test.each([
  ["cumpre todos", "touch /tmp/a /tmp/b /tmp/c", true, "undefined"],
  ["falha só no último", "touch /tmp/a /tmp/b", false, "existe c"],
  ["falha só no do meio", "touch /tmp/a /tmp/c", false, "existe b"],
  ["falha só no primeiro", "touch /tmp/b /tmp/c", false, "existe a"],
])("prova de terminal: %s", async (_, comando, pass, aberto) => {
  const r = await judge(exercicio, [comando]);
  expect(r?.pass).toBe(pass);
  expect(r?.note).toContain(aberto);
});
