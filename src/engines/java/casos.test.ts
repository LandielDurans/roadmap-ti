// @vitest-environment node
// Os programas de `casos/` já rodaram no JDK 21, e as respostas dele estão em `casos/jdk.json`.
// Para refazer a gravação: `node scripts/compare-java.mjs --grava`.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { compare, hashOf, parseCases } from "../../../scripts/compare-java.mjs";
import { createRunner } from ".";
import { checkLibrary } from "./testing";

interface Answer {
  id: string;
  stdout?: string;
  error?: string;
  compile?: string;
}
const DIR = join(__dirname, "casos");
const answers = JSON.parse(readFileSync(join(DIR, "jdk.json"), "utf8")) as Record<string, Answer>;
const cases = readdirSync(DIR)
  .filter((f) => f.endsWith(".txt"))
  .sort()
  .flatMap((f) => parseCases(readFileSync(join(DIR, f), "utf8"), f));
const compiles = cases.filter((c) => answers[c.name]?.compile === undefined);
const broken = cases.filter((c) => answers[c.name]?.compile !== undefined);

describe("motor Java contra o JDK 21", () => {
  it("a biblioteca escrita em Java passa na própria verificação de tipos", () => {
    expect(checkLibrary()).toEqual([]);
  });

  it("todo programa tem a resposta do JDK gravada, e nenhuma sobra", () => {
    expect(cases.filter((c) => answers[c.name]?.id !== hashOf(c)).map((c) => c.name)).toEqual([]);
    expect(Object.keys(answers).sort()).toEqual(cases.map((c) => c.name).sort());
    expect(compiles.length).toBeGreaterThanOrEqual(150);
    expect(broken.length).toBeGreaterThanOrEqual(40);
  });

  const runner = createRunner();
  it.each(compiles)("$file · $name: mesma saída e mesma exceção", async (c) => {
    const r = await runner.run({ code: c.code, tests: [], stdin: c.stdin });
    expect(compare(c, answers[c.name], r)).toEqual([]);
  });

  it.each(broken)("$file · $name: não compila, na mesma linha", async (c) => {
    const r = await runner.run({ code: c.code, tests: [], stdin: c.stdin });
    expect(compare(c, answers[c.name], r)).toEqual([]);
    // Explicação em português para a tela, e a frase do javac para a pessoa aprender a ler.
    expect(r.error?.message).toMatch(/^Linha \d+: /);
    expect(r.error?.original).toMatch(/^Main\.java:\d+: error: /);
  });
});
