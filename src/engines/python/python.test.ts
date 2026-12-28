// @vitest-environment node
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { passed, type RunRequest } from "@/application/practice/runner";
import { PYODIDE_INFO, PYTHON_ASSETS } from "./assets";
import { createRunner } from "./index";

// Máquina cheia: ligar o motor pode passar dos 5 s do padrão.
vi.setConfig({ testTimeout: 30_000 });
const runner = createRunner();
const run = (code: string, extra: Partial<RunRequest> = {}) =>
  runner.run({ code, tests: [], ...extra });

describe("programa", () => {
  it("é o CPython: fatia, Counter, dataclass, casamento de padrão", async () => {
    const r = await run(`
from collections import Counter
from dataclasses import dataclass

@dataclass(frozen=True)
class Item:
    nome: str
    preco: float = 0.0

print("abc"[::-1], Counter("banana").most_common(1), Item("caderno", 12.5))
match [1, 2, 3]:
    case [primeiro, *resto]:
        print(f"{primeiro=} {resto=}")
print(f"{1234.5:>10,.2f}|{0.1 + 0.2}")
`);
    expect(r).toMatchObject({ status: "ok", tests: [] });
    expect(r.stdout).toBe(
      "cba [('a', 3)] Item(nome='caderno', preco=12.5)\nprimeiro=1 resto=[2, 3]\n  1,234.50|0.30000000000000004\n",
    );
  }, 30_000);

  it("a ordem de conjuntos é a mesma em toda execução", async () => {
    const code = "print({'a', 'b', 'c', 'dado', 'erro'})";
    expect((await run(code)).stdout).toBe((await run(code)).stdout);
  });

  it("input lê a entrada e escreve o convite, como no terminal", async () => {
    const r = await run('n = input("Nome: ")\nprint("Oi,", n)', { stdin: "Ana\n" });
    expect(r.stdout).toBe("Nome: Oi, Ana\n");
  });

  it("sleep e asyncio andam no relógio acelerado", async () => {
    const before = performance.now();
    const r = await run(`
import asyncio, time
inicio = time.perf_counter()
time.sleep(30)

async def tarefa(nome, espera):
    await asyncio.sleep(espera)
    print(nome)
    return espera

async def main():
    return await asyncio.gather(tarefa("lenta", 20), tarefa("rápida", 5))

print(asyncio.run(main()), round(time.perf_counter() - inicio))
`);
    expect(r.stdout).toBe("rápida\nlenta\n[20, 5] 50\n");
    expect(performance.now() - before).toBeLessThan(4_000);
  });

  it("um programa não enxerga o que o anterior deixou", async () => {
    await run(
      "import builtins\nbuiltins.len = lambda x: 99\nresto = 1\nopen('a.txt', 'w').write('x')",
    );
    const r = await run(
      "import os\nprint(len([1]), os.listdir('.'), 'resto' in globals(), __name__)",
    );
    expect(r.stdout).toBe("1 [] False __main__\n");
  });
});

describe("testes do exercício", () => {
  const tests = [
    { name: "média", expr: "media([7, 8])", expect: "7.5", hint: "some e divida" },
    { name: "vazia", expr: "media([])", expect: "None" },
  ];
  it("compara o repr", async () => {
    const r = await run("def media(n):\n    return sum(n) / len(n) if n else None\n", { tests });
    expect(passed(r)).toBe(true);
  });
  it("exceção dentro de um teste vira o recebido dele", async () => {
    const r = await run("def media(n):\n    return sum(n) / len(n)\n", { tests });
    expect(r.status).toBe("ok");
    expect(r.tests.map((t) => t.pass)).toEqual([true, false]);
    expect(r.tests[1]?.got).toBe("ZeroDivisionError: division by zero");
  });
  it("saída por entrada, corrotina e código escondido", async () => {
    const r = await run(
      "async def dobro(n):\n    return DOIS * n\nif __name__ == '__main__':\n    print(int(input()) * DOIS)",
      {
        setup: "DOIS = 2",
        tests: [
          { name: "3", stdin: "3", stdout: "6" },
          { name: "5", stdin: "5\n", stdout: "10" },
          { name: "corrotina", stdin: "1", expr: "dobro(4)", expect: "8" },
        ],
      },
    );
    expect(passed(r)).toBe(true);
    expect(r.stdout).toBe("6\n");
  });
});

describe("erros", () => {
  it.each([
    ["print('oi'", 1, "erro-compilacao", /`\(` aberto nesta linha/, /'\(' was never closed/],
    ["if True\n    print(1)", 1, "erro-compilacao", /Falta o `:`/, /expected ':'/],
    ["if True:\nprint(1)", 2, "erro-compilacao", /linha 1 está vazio/, /expected an indented/],
    ["x = 1\n  y = 2", 2, "erro-compilacao", /recuada sem motivo/, /unexpected indent/],
    ["print 'oi'", 1, "erro-compilacao", /com parênteses/, /Missing parentheses/],
    ["a = 5\nif a = 5:\n    pass", 2, "erro-compilacao", /use `==`/, /invalid syntax/],
    ["t = 'abc", 1, "erro-compilacao", /sem fechá-las/, /unterminated string/],
    ["\nprint(nome)", 2, "erro-execucao", /`nome` não existe/, /NameError: name 'nome'/],
    [
      "idade = 3\nprint('x' + idade)",
      2,
      "erro-execucao",
      /juntar texto com número inteiro/,
      /TypeError/,
    ],
    ["def f(a, b): pass\nf(1)", 2, "erro-execucao", /Faltou passar `b`/, /missing 1 required/],
    ["l = [1]\nl[3]", 2, "erro-execucao", /posição pedida não existe/, /IndexError/],
    ["d = {}\nd['x']", 2, "erro-execucao", /chave `'x'` não existe/, /KeyError: 'x'/],
    ["int('12a')", 1, "erro-execucao", /`12a` não é um número inteiro/, /ValueError/],
    ["x = None\nx.append(1)", 2, "erro-execucao", /faltou o `return`/, /AttributeError/],
    [
      "def f(n):\n    return f(n)\nf(1)",
      2,
      "erro-execucao",
      /se chamou vezes demais/,
      /RecursionError/,
    ],
    ["t = 0,5\n3 / t", 2, "erro-execucao", /escreva com ponto: `0\.5`/, /TypeError/],
    ["t = 0,5\nt > 1", 2, "erro-execucao", /escreva com ponto: `0\.5`/, /TypeError/],
    ["1 / 0", 1, "erro-execucao", /Divisão por zero/, /ZeroDivisionError: division by zero/],
    [
      "raise ValueError('saldo negativo')",
      1,
      "erro-execucao",
      /saldo negativo/,
      /ValueError: saldo/,
    ],
    ["import sys\nsys.exit(3)", undefined, "erro-execucao", /código 3/, undefined],
    ["input()", 1, "erro-execucao", /já tinha acabado/, /EOFError/],
  ] as const)("%s", async (code, line, status, message, original) => {
    const r = await run(code);
    expect(r.status).toBe(status);
    expect(r.error?.message).toMatch(message);
    expect(r.error?.line).toBe(line);
    if (original) expect(r.error?.original).toMatch(original);
  });

  it("o texto original é igual ao do python3, só com o arquivo da pessoa", async () => {
    const code = "def dividir(a, b):\n    return a / b\n\nprint(dividir(1, 0))\n";
    const r = await run(code);
    expect(r.error?.original).toBe(
      [
        "Traceback (most recent call last):",
        '  File "programa.py", line 4, in <module>',
        "    print(dividir(1, 0))",
        "          ~~~~~~~^^^^^^",
        '  File "programa.py", line 2, in dividir',
        "    return a / b",
        "           ~~^~~",
        "ZeroDivisionError: division by zero",
      ].join("\n"),
    );
  });

  it("grupo de tarefas com uma falha só mostra a causa; com duas, o grupo", async () => {
    const lote = (corpo: string) =>
      `import asyncio\n\nasync def uma(n):\n    ${corpo}\n\nasync def main():\n    async with asyncio.TaskGroup() as g:\n        for n in range(2):\n            g.create_task(uma(n))\n\nasyncio.run(main())`;
    const uma = await run(lote("print(vagas if n else n)"));
    expect(uma.error?.message).toMatch(/`vagas` não existe/);
    expect(uma.error?.line).toBe(4);
    expect(uma.error?.original).toMatch(/unhandled errors in a TaskGroup \(1 sub-exception\)/);
    const duas = await run(lote("print(vagas)"));
    expect(duas.error?.message).toMatch(/2 sub-exceptions/);
    expect(duas.error?.line).toBe(7);
  });

  it("biblioteca que não vem com o Python, thread e rede não contam como erro", async () => {
    for (const code of [
      "import numpy as np",
      "from pypdf import PdfReader",
      "import threading\nthreading.Thread(target=print).start()",
    ])
      expect((await run(code)).status, code).toBe("nao-suportado");
    expect((await run("import maths")).status).toBe("erro-execucao");
  });
});

describe("não trava", () => {
  it("laço sem fim é encerrado, guarda o que já saiu e o motor volta", async () => {
    const r = await run("print('começou')\nwhile True:\n    pass");
    expect(r.status).toBe("tempo-esgotado");
    expect(r.stdout).toBe("começou\n");
    expect((await run("print(1)")).stdout).toBe("1\n");
  }, 40_000);
  it("dá para interromper", async () => {
    const stop = new AbortController();
    setTimeout(() => stop.abort(), 200);
    const r = await run("while True: pass", { signal: stop.signal });
    expect(r.error?.message).toContain("interrompeu");
  }, 20_000);
});

it("a lista de arquivos do site bate com o pacote instalado", async () => {
  const { engineFiles } = (await import("../../../scripts/copy-engines.mjs")) as {
    engineFiles(): Map<string, Buffer>;
  };
  const files = engineFiles();
  for (const a of PYTHON_ASSETS)
    expect(files.get(a.path.replace("motores/", ""))?.length, a.path).toBe(a.bytes);
  const lock = JSON.parse(fs.readFileSync("node_modules/pyodide/pyodide-lock.json", "utf8"));
  expect(PYODIDE_INFO).toMatchObject({ ...lock.info });
});
