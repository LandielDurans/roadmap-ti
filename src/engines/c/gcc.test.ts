// @vitest-environment node
// O juiz da linguagem é o gcc: as respostas dele estão gravadas em `programas/gcc.json` por
// `node scripts/compare-c-gcc.mjs`. Aqui o motor roda cada programa e compara.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runC } from ".";

interface Answer {
  tipo: "ok" | "ub" | "nao-compila";
  stdin?: string;
  stdout?: string;
  line?: number;
  msg?: string;
  vaza?: true;
  /** Diferença de propósito, com o motivo. */
  difere?: string;
}

const dir = path.resolve(__dirname, "programas");
const answers = JSON.parse(readFileSync(path.join(dir, "gcc.json"), "utf8")) as Record<
  string,
  Answer
>;
const source = (name: string) => readFileSync(path.join(dir, `${name}.c`), "utf8");
const run = (name: string) => runC({ code: source(name), stdin: answers[name]?.stdin, tests: [] });
const of = (tipo: Answer["tipo"]) =>
  Object.entries(answers).filter(([, a]) => a.tipo === tipo && !a.difere);

describe("C igual ao gcc", () => {
  it("todo programa da pasta tem a resposta do gcc gravada", () => {
    const files = readdirSync(dir)
      .filter((f) => f.endsWith(".c"))
      .map((f) => f.slice(0, -2));
    expect(files.sort()).toEqual(Object.keys(answers).sort());
    expect(files.length).toBeGreaterThanOrEqual(120);
  });

  it.each(of("ok"))("%s: mesma saída", async (name, a) => {
    const r = await run(name);
    expect(r.error).toBeUndefined();
    expect(r.status).toBe("ok");
    expect(r.stdout).toBe(a.stdout);
    expect(!!r.warnings?.some((w) => w.message.includes("sem `free`"))).toBe(!!a.vaza);
  });

  it.each(of("ub"))("%s: acusado na mesma linha", async (name, a) => {
    const r = await run(name);
    expect(["erro-execucao", "tempo-esgotado"]).toContain(r.status);
    // Pilha estourada e salto para endereço nulo não têm linha certa no sanitizer.
    if (a.line && a.msg !== "stack-overflow") expect(r.error?.line).toBe(a.line);
    expect(r.error?.message.length).toBeGreaterThan(40);
  });

  it.each(of("nao-compila"))("%s: erro na mesma linha", async (name, a) => {
    const r = await run(name);
    expect(r.status).toBe("erro-compilacao");
    if (a.line) expect(r.error?.line).toBe(a.line);
    expect(r.error?.original).toBeTruthy();
  });
});
