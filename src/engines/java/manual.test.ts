// @vitest-environment node
// Os exercícios de docs/motores/java.md são copiados pelos autores: precisam funcionar como estão.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { passed } from "@/application/practice/runner";
import type { CodeExercise } from "@/domain/lesson";
import { createRunner } from ".";

const manual = readFileSync(join(__dirname, "../../../docs/motores/java.md"), "utf8");
const exercises = [...manual.matchAll(/```ts\n(\{\n {2}kind:[\s\S]*?\n\})\n```/g)].map(
  (m) => runInNewContext(`(${m[1]})`) as CodeExercise,
);
const runner = createRunner();

it("o manual tem três exercícios", () => expect(exercises).toHaveLength(3));

it.each(exercises)("$id: a solução passa e o ponto de partida reprova", async (e) => {
  const good = await runner.run({ code: e.solution, tests: e.tests, setup: e.setup });
  expect(good.tests.filter((t) => !t.pass)).toEqual([]);
  expect(passed(good)).toBe(true);
  expect(good.warnings).toBeUndefined();
  const start = await runner.run({ code: e.starter, tests: e.tests, setup: e.setup });
  expect(start.status).not.toMatch(/compilacao|suportado/);
  expect(passed(start)).toBe(false);
});

it("os erros mostrados no manual são os que o motor dá", async () => {
  const error = async (body: string) =>
    (
      await runner.run({
        code: `public class Main {\n    public static void main(String[] args) {\n${body}\n    }\n}\n`,
        tests: [],
      })
    ).error?.original ?? "";
  expect(manual).toContain(
    (await error('        int idade = "30";')).split("\n").slice(0, 3).join("\n"),
  );
  expect(manual).toContain(
    await error("        int soma = 0;\n        int[] v = new int[2];\n        v[2] = 1;"),
  );
});
