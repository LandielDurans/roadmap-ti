// @vitest-environment node
// Os exemplos do manual dos autores são exercícios de verdade: aqui rodam os de JavaScript, Python
// e SQL. Os de `web` precisam de navegador e rodam em `npm run verify:web`.
import { describe, expect, it, vi } from "vitest";
import { loadRunner, passed } from "@/application/practice/runner";
import type { CodeExercise, WebExercise } from "@/domain/lesson";
import { manualExercises } from "../../../scripts/verify-web-lessons-lib.mjs";

vi.setConfig({ testTimeout: 30_000 });

const all = (await manualExercises()) as (CodeExercise | WebExercise)[];

it("o manual traz três exemplos de cada motor", () => {
  const count: Record<string, number> = {};
  for (const e of all) {
    const engine = e.kind === "web" ? "web" : e.runtime;
    count[engine] = (count[engine] ?? 0) + 1;
  }
  expect(count).toEqual({ js: 3, python: 3, sql: 3, web: 3 });
  expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
});

describe("exemplos do manual", () => {
  for (const e of all) {
    if (e.kind === "web") continue;
    it(`${e.runtime}: ${e.id}`, async () => {
      const runner = await loadRunner(e.runtime);
      const base = { tests: e.tests, setup: e.setup };
      const good = await runner.run({ ...base, code: e.solution });
      expect(good.error).toBeUndefined();
      expect(good.tests.filter((t) => !t.pass)).toEqual([]);
      expect(passed(good)).toBe(true);
      const start = await runner.run({ ...base, code: e.starter });
      expect(passed(start)).toBe(false);
      expect(start.status).toMatch(/^(?:ok|erro-execucao)$/);
    });
  }
});
