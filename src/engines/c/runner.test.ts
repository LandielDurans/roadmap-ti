// @vitest-environment node
import { describe, expect, it } from "vitest";
import { passed } from "@/application/practice/runner";
import { createRunner, runC } from ".";

const fn = (code: string, ...tests: [string, string][]) =>
  runC({ code, tests: tests.map(([expr, expect]) => ({ name: expr, expr, expect })) });

describe("testes por expressão", () => {
  it("chama a função sem rodar o main, e cada teste começa do zero", async () => {
    const code = `#include <stdio.h>
static int n; int soma(int a, int b) { return a + b; } int conta(void) { return ++n; }
int main(void) { printf("nao aparece"); return 0; }`;
    const r = await fn(code, ["soma(2, 3)", "5"], ["conta()", "1"], ["conta()", "1"]);
    expect(passed(r)).toBe(true);
    expect(r.stdout).toBe("");
  });

  it("mostra o valor conforme o tipo", async () => {
    const code = `#include <stdint.h>
uint32_t u(void) { return ~0u; } double d(void) { return 0.1 + 0.2; } float f(void) { return 2.5f; }
const char *s(void) { return "oi"; } int *p(void) { return 0; } char c(void) { return 'A'; }
int64_t l(void) { return -9007199254740993; } void v(void) {} _Bool b(void) { return 7; }`;
    const want = {
      u: "4294967295",
      d: "0.3",
      f: "2.5",
      s: "oi",
      p: "(nil)",
      c: "65",
      l: "-9007199254740993",
      v: "",
      b: "1",
    };
    const r = await fn(
      code,
      ...Object.entries(want).map(([k, v]) => [`${k}()`, v] as [string, string]),
    );
    expect(r.tests.map((t) => t.got)).toEqual(Object.values(want));
    expect(passed(r)).toBe(true);
  });

  it("aceita bloco com `({ })` e mede memória esquecida", async () => {
    const code = `#include <stdlib.h>
int *cria(int n) { return malloc(n * sizeof(int)); } void solta(int *p) { free(p); }`;
    const r = await fn(
      code,
      ["({ int *p = cria(4); solta(p); heap_em_uso(); })", "0"],
      ["({ cria(4); heap_em_uso(); })", "16"],
      ["({ int v[3] = {1, 2, 3}; v[0] + v[2]; })", "4"],
    );
    expect(r.tests.map((t) => t.got)).toEqual(["0", "16", "4"]);
  });

  it("função que falta: diz qual, sem culpar uma linha", async () => {
    const r = await fn("int Soma(int a, int b) { return a + b; }", ["soma(1, 2)", "3"]);
    expect(r.status).toBe("erro-compilacao");
    expect(r.error?.message).toContain("procura `soma`");
    expect(r.error?.line).toBeUndefined();
  });

  it("um teste que quebra não impede os outros", async () => {
    const code = "int f(int a, int b) {\n  return a / b;\n}";
    const r = await fn(code, ["f(6, 2)", "3"], ["f(1, 0)", "0"], ["f(8, 2)", "4"]);
    expect(r.tests.map((t) => t.pass)).toEqual([true, false, true]);
    expect(r).toMatchObject({ status: "erro-execucao", error: { line: 2 } });
    expect(r.tests[1]?.got).toContain("Divisão por zero");
  });

  it("código escondido vem antes e não desloca as linhas da pessoa", async () => {
    const r = await runC({
      setup: "#include <stdint.h>\ntypedef struct { uint8_t a; } T;\nextern int x;\n",
      code: "int f(T t) {\n  return t.b;\n}",
      tests: [],
    });
    expect(r).toMatchObject({ status: "erro-compilacao", error: { line: 2 } });
  });
});

describe("testes por saída", () => {
  it("compara sem espaço no fim da linha e com entrada própria", async () => {
    const code = `#include <stdio.h>
int main(void) { int a, b; scanf("%d %d", &a, &b); printf("%d  \\n\\n", a + b); return 0; }`;
    const r = await runC({
      code,
      tests: [
        { name: "a", stdin: "2 3", stdout: "5" },
        { name: "b", stdin: "10 -4", stdout: "6\n" },
        { name: "c", stdin: "1 1", stdout: "3" },
      ],
    });
    expect(r.tests.map((t) => t.pass)).toEqual([true, true, false]);
    expect(r.stdout).toBe("2  \n\n");
  });

  it("sem main, explica", async () => {
    const r = await runC({
      code: "int f(void) { return 1; }",
      tests: [{ name: "a", stdout: "x" }],
    });
    expect(r.error?.message ?? r.tests[0]?.got).toContain("main");
    const only = await runC({ code: "int f(void) { return 1; }", tests: [] });
    expect(only.status).toBe("ok");
    expect(only.stdout).toContain("Compilou sem erros");
  });

  it("sair com código diferente de 0 é erro de execução", async () => {
    const r = await runC({ code: "int main(void) { return 3; }", tests: [] });
    expect(r).toMatchObject({ status: "erro-execucao", error: { original: "exit status 3" } });
  });
});

describe("laço que não termina", () => {
  it.each([
    ["sem mudar nada", "int main(void) { int i = 0; while (i < 3) { } return 0; }", 5000],
    ["mudando sempre", "int main(void) { unsigned i = 0; for (;;) i++; }", 20_000],
    ["imprimindo", '#include <stdio.h>\nint main(void) { while (1) puts("a"); }', 10_000],
  ])(
    "%s: para com mensagem, e a aba continua viva",
    async (_n, code, max) => {
      let beats = 0;
      const id = setInterval(() => beats++, 20);
      const t0 = performance.now();
      const r = await runC({ code, tests: [] });
      clearInterval(id);
      const took = performance.now() - t0;
      expect(r.status).toBe("tempo-esgotado");
      expect(r.error?.message).toMatch(/laço/i);
      expect(took).toBeLessThan(max);
      if (took > 500) expect(beats).toBeGreaterThan(took / 200);
    },
    30_000,
  );

  it("obedece ao cancelamento", async () => {
    const ac = new AbortController();
    setTimeout(() => ac.abort(), 50);
    const t0 = performance.now();
    const r = await runC({
      code: "int main(void) { unsigned i = 0; for (;;) i++; }",
      tests: [],
      signal: ac.signal,
    });
    expect(r.status).toBe("tempo-esgotado");
    expect(performance.now() - t0).toBeLessThan(4000);
  });
});

describe("não suportado nunca é erro da pessoa", () => {
  it.each([
    ["#include <pthread.h>\nint main(void) { return 0; }", "pthread.h"],
    ['#include <stdio.h>\nint main(void) { FILE *f = fopen("a", "r"); return !f; }', "fopen"],
    ["#include <iostream>\nint main() { std::cout << 1; }", "iostream"],
    ['#include "stm32f1xx_hal.h"\nint main(void) { HAL_Init(); }', "fsk32.h"],
    ["#include <complex.h>\nint main(void) { return 0; }", "complex.h"],
    ["#include <Keypad.h>\nint main(void) { return 0; }", "Keypad.h"],
    [
      "#include <time.h>\nint main(void) { time_t t = 0; struct tm *q = localtime(&t); return !q; }",
      "struct tm",
    ],
    ["#include <stdlib.h>\nint main(void) { return div(7, 7).rem; }", "div"],
    ["int soma(a, b) int a, b; { return a + b; }\nint main(void) { return soma(1, -1); }", "K&R"],
    ["__attribute__((constructor)) void f(void) {}\nint main(void) { return 0; }", "constructor"],
    ["int main(void) { auto x = 0; return x; }", "C23"],
    ["#define L(f, args...) f(args)\nint main(void) { return 0; }", "__VA_ARGS__"],
  ])("%s", async (code, word) => {
    const r = await runC({ code, tests: [{ name: "a", stdout: "" }] });
    expect(r.status).toBe("nao-suportado");
    expect(r.error?.message).toContain(word);
  });
});

it("novidades do C23 que o gcc atual aceita", async () => {
  const code = `#include <stdio.h>
enum modo : unsigned char { LIGADO = 1 };
[[nodiscard]] static int um(void) { return LIGADO; }
int main(void) { constexpr int n = 3; int v[n] = {}; bool b = true;
  printf("%d %zu %d %d", v[2], sizeof(enum modo), um(), b); return 0; }`;
  expect((await runC({ code, tests: [] })).stdout).toBe("0 1 1 1");
});

it("o contrato é o mesmo dos outros motores", async () => {
  const r = await createRunner().run({
    code: '#include <stdio.h>\nint main(void) { puts("oi"); }',
    tests: [{ name: "a", stdout: "oi" }],
  });
  expect(passed(r)).toBe(true);
});
