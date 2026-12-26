// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { passed, type RunRequest } from "@/application/practice/runner";
import { createRunner } from "./index";
import { findUnbalanced, guardLoops } from "./parse";

// Máquina cheia: ligar o motor pode passar dos 5 s do padrão.
vi.setConfig({ testTimeout: 30_000 });
const runner = createRunner();
const run = (code: string, extra: Partial<RunRequest> = {}) =>
  runner.run({ code, tests: [], ...extra });

afterEach(() => vi.useRealTimers());

describe("programa", () => {
  it("devolve a saída como o console", async () => {
    const r = await run('console.log("oi", [1, 2], { a: 1 });\nconsole.table([{ x: 1 }]);');
    expect(r.status).toBe("ok");
    expect(r.stdout).toContain("oi [ 1, 2 ] { a: 1 }\n┌");
  });

  it("cronômetros rodam em ordem e sem esperar o tempo de verdade", async () => {
    const before = performance.now();
    const r = await run(`
      const t0 = Date.now();
      setTimeout(() => console.log("depois", Date.now() - t0), 60000);
      setTimeout(() => console.log("antes"), 10);
      Promise.resolve().then(() => console.log("microtarefa"));
      console.log("síncrono");
      let n = 0;
      const id = setInterval(() => { console.log("volta", ++n); if (n === 2) clearInterval(id); }, 1000);
    `);
    expect(r.stdout.trim().split("\n")).toEqual([
      "síncrono",
      "microtarefa",
      "antes",
      "volta 1",
      "volta 2",
      "depois 60000",
    ]);
    expect(performance.now() - before).toBeLessThan(3000);
  });

  it("aceita await no topo e grupos no console", async () => {
    const r = await run(`
      const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
      await espera(500);
      console.group("nota");
      console.log("a\\nb");
      console.groupEnd();
      console.log("fim");
    `);
    expect(r.stdout).toBe("nota\n  a\n  b\nfim\n");
  });

  it("prompt lê a entrada linha por linha e devolve null no fim", async () => {
    // Com `self.`: a guarda de diálogos nativos do site (a11y-tokens) também lê os testes. A forma
    // comum, `prompt()`, é executada pelos exemplos do manual.
    const code = "console.log(self.prompt(), self.prompt(), self.prompt());";
    const r = await run(code, { stdin: "ana\n10\n" });
    expect(r.stdout).toBe("ana 10 null\n");
  });

  it("corta saída gigante em vez de guardar tudo", async () => {
    const r = await run('for (let i = 0; i < 1e5; i++) console.log("linha comprida ".repeat(5));');
    expect(r.stdout.length).toBeLessThan(210_000);
    expect(r.stdout).toContain("saída cortada");
  });
});

describe("testes do exercício", () => {
  const tests = [
    { name: "soma", expr: "soma(2, 3)", expect: "5" },
    { name: "objeto", expr: "({ a: [soma(1, 1)] })", expect: '{ "a": [2] }' },
    { name: "assíncrono", expr: "Promise.resolve(soma(1, 0))", expect: "1" },
  ];
  it("compara o valor em JSON", async () => {
    const r = await run("const soma = (a, b) => a + b;", { tests });
    expect(passed(r)).toBe(true);
  });
  it("mostra esperado e recebido quando falha", async () => {
    const r = await run("const soma = (a, b) => a - b;", { tests });
    expect(r.tests[0]).toMatchObject({ pass: false, expected: "5", got: "-1" });
  });
  it("função que não existe falha só no teste, com o erro como recebido", async () => {
    const r = await run("const some = (a, b) => a + b;", { tests });
    expect(r.status).toBe("ok");
    expect(r.tests[0]?.got).toBe("ReferenceError: soma is not defined");
  });
  it("código escondido vem antes e não desloca a linha do erro", async () => {
    const r = await run("const x = dobro(2);\nnada.b;", { setup: "const dobro = (n) => n * 2;\n" });
    expect(r.status).toBe("erro-execucao");
    expect(r.error?.line).toBe(2);
  });
  it("cada entrada roda o programa de novo", async () => {
    const code = "const n = Number(self.prompt()); console.log(n % 2 ? 'ímpar' : 'par');";
    const r = await run(code, {
      tests: [
        { name: "3", stdin: "3", stdout: "ímpar" },
        { name: "4", stdin: "4", stdout: "par\n" },
      ],
    });
    expect(passed(r)).toBe(true);
    expect(r.stdout).toBe("ímpar\n");
  });
  it("o que os testes imprimem não entra na saída do programa", async () => {
    const r = await run("const f = () => { console.log('x'); return 1; };", {
      tests: [{ name: "f", expr: "f()", expect: "1" }],
    });
    expect(r.stdout).toBe("");
    expect(passed(r)).toBe(true);
  });
});

describe("erros", () => {
  it.each([
    ["const a = 1;\na = 2;", 2, /não aceita novo valor/, /Assignment to constant/],
    ["const u = undefined;\n\nu.nome;", 3, /ler `nome` de um valor `undefined`/, /reading 'nome'/],
    ["function f() { return f(); }\nf();", 1, /pilha estourou/, /Maximum call stack/],
    ['throw new Error("saldo insuficiente");', 1, /saldo insuficiente/, /^Error: saldo/],
    ["x = 1;", 1, /`x` não existe/, /x is not defined/],
    [
      "const f = async () => { throw new TypeError('ruim'); };\nf();",
      1,
      /ruim/,
      /^TypeError: ruim$/,
    ],
    ["setTimeout(() => {\n  nada();\n}, 10);", 2, /`nada` não existe/, /nada is not defined/],
  ])("%s", async (code, line, message, original) => {
    const r = await run(code);
    expect(r.status).toBe("erro-execucao");
    expect(r.error?.message).toMatch(message);
    expect(r.error?.original).toMatch(original);
    expect(r.error?.line).toBe(line);
  });

  it.each([
    ["function f() {\n  if (true) {\n    return 1;\n}\n", 1, /`{` aberto na linha 1/],
    ["console.log('a';\n", 1, /`\(` aberto na linha 1 não foi fechado/],
    ["const a = 1;\n}\nconst b = 2;", 2, /Sobrou um `}` na linha 2/],
    ["const a = 1;\nconst b = 'oi;\n", 2, /sem fechar as aspas/],
    ["let a = 1;\nlet a = 2;", 2, /`a` já foi declarada/],
    ["const o = {\n  a: 1\n  b: 2\n};", 3, /`b` apareceu onde não devia/],
    ["return 1;", 1, /`return` só funciona dentro/],
  ])("sintaxe: %s", async (code, line, message) => {
    const r = await run(code);
    expect(r.error?.message).toMatch(message);
    if (!code.startsWith("return")) {
      expect(r.status).toBe("erro-compilacao");
      expect(r.error?.line).toBe(line);
    }
  });

  it("import de outro arquivo não é erro da pessoa", async () => {
    const r = await run('import fs from "fs";\nconsole.log(1);');
    expect(r.status).toBe("nao-suportado");
  });

  it("não alcança o ambiente do Node", async () => {
    const r = await run("console.log(typeof process, typeof require, typeof postMessage);");
    expect(r.stdout).toBe("undefined undefined undefined\n");
  });
});

describe("não trava", () => {
  it("laço infinito é encerrado e a saída até ali aparece", async () => {
    const r = await run('console.log("começou");\nwhile (true) {}');
    expect(r.status).toBe("tempo-esgotado");
    expect(r.stdout).toBe("começou\n");
  }, 10_000);
  it("setInterval sem fim termina com explicação", async () => {
    const r = await run("setInterval(() => {}, 100);");
    expect(r.status).toBe("tempo-esgotado");
    expect(r.error?.message).toContain("setInterval");
  });
  it("Promise que nunca se resolve também", async () => {
    const r = await run("await new Promise(() => {});");
    expect(r.status).toBe("tempo-esgotado");
    expect(r.error?.message).toContain("resolve");
  });
  it("dá para interromper", async () => {
    const stop = new AbortController();
    setTimeout(() => stop.abort(), 100);
    const r = await run("while (true) {}", { signal: stop.signal });
    expect(r.error?.message).toContain("interrompeu");
  });
});

describe("leitura do código", () => {
  it("acha o sinal sem par, ignorando texto e comentário", () => {
    expect(findUnbalanced('f("(");\n// {\n/[(]/.test(a);')).toBeNull();
    // biome-ignore lint/suspicious/noTemplateCurlyInString: é o código da pessoa, em texto
    expect(findUnbalanced("a(\n`x${b}`")).toEqual({ char: "(", line: 1 });
  });
  it("põe a guarda em todo laço sem mudar as linhas", () => {
    const code =
      "for (let i = 0; i < 3; i++) x++;\nwhile (a) { b(); }\ndo c(); while (d);\nfor (const x of y)\n  for (;;) z();";
    const out = guardLoops(code);
    expect(out.match(/__volta\(\)/g)).toHaveLength(5);
    expect(out.split("\n")).toHaveLength(code.split("\n").length);
    expect(() => new Function(out)).not.toThrow();
  });
  it("código com erro de sintaxe volta igual", () => {
    expect(guardLoops("while (a) {")).toBe("while (a) {");
  });
});
