// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { passed, type RunRequest } from "@/application/practice/runner";
import { SQL_ASSETS } from "./assets";
import { createRunner, sameRows } from "./index";

// Máquina cheia: ligar o motor pode passar dos 5 s do padrão.
vi.setConfig({ testTimeout: 30_000 });
const runner = createRunner();
const setup = `
CREATE TABLE cliente (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE pedido (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES cliente(id),
  total REAL NOT NULL CHECK (total >= 0)
);
INSERT INTO cliente VALUES (1, 'Ana'), (2, 'Beto'), (3, 'Caio');
INSERT INTO pedido VALUES (10, 1, 50), (11, 1, 25.5), (12, 2, 80);
`;
const run = (code: string, extra: Partial<RunRequest> = {}) =>
  runner.run({ code, tests: [], setup, ...extra });

describe("consulta", () => {
  it("devolve cada resultado como tabela e conta o que mudou", async () => {
    const r = await run(
      "SELECT nome FROM cliente ORDER BY id LIMIT 2;\nUPDATE pedido SET total = 0 WHERE cliente_id = 1;\nSELECT count(*) AS n, NULL AS vazio FROM pedido",
    );
    expect(r.status).toBe("ok");
    expect(r.tables).toEqual([
      { columns: ["nome"], rows: [["Ana"], ["Beto"]] },
      { columns: ["n", "vazio"], rows: [[3, null]] },
    ]);
    expect(r.stdout).toBe("UPDATE: 2 linhas\n");
  });

  it("tem janela, CTE recursiva, FULL JOIN, RETURNING e JSON", async () => {
    const r = await run(`
      WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 3)
      SELECT i, sum(i) OVER (ORDER BY i) FROM n;
      SELECT c.nome, p.id FROM cliente c FULL JOIN pedido p ON p.cliente_id = c.id WHERE p.id IS NULL;
      INSERT INTO cliente (nome) VALUES ('Duda') RETURNING id;
      SELECT json_extract('{"a": [1, 2]}', '$.a[1]');
    `);
    expect(r.tables?.map((t) => t.rows)).toEqual([
      [
        [1, 1],
        [2, 3],
        [3, 6],
      ],
      [["Caio", null]],
      [[4]],
      [[2]],
    ]);
  });
});

describe("testes do exercício", () => {
  const tests = [
    {
      name: "total por cliente",
      rows: [
        ["Beto", 80],
        ["Ana", 75.5],
      ] as (string | number)[][],
      ordered: true,
    },
    {
      name: "com dados novos",
      stdin: "INSERT INTO pedido VALUES (13, 3, 200)",
      rows: [
        ["Caio", 200],
        ["Beto", 80],
        ["Ana", 75.5],
      ] as (string | number)[][],
      ordered: true,
    },
  ];
  const good =
    "SELECT c.nome, sum(p.total) AS total FROM cliente c JOIN pedido p ON p.cliente_id = c.id GROUP BY c.id ORDER BY total DESC";

  it("resposta certa passa nos dois bancos", async () => {
    expect(passed(await run(good, { tests }))).toBe(true);
  });
  it("resposta decorada falha com dado novo", async () => {
    const r = await run("SELECT 'Beto', 80 UNION ALL SELECT 'Ana', 75.5", { tests });
    expect(r.tests.map((t) => t.pass)).toEqual([true, false]);
  });
  it("só a ordem errada ganha uma dica própria", async () => {
    const r = await run(good.replace(" DESC", ""), { tests });
    expect(r.tests[0]).toMatchObject({ pass: false, got: "Ana | 75.5\nBeto | 80" });
    expect(r.tests[0]?.hint).toContain("ORDER BY");
  });
  it("comando que altera é conferido por outra consulta, cada teste num banco novo", async () => {
    const check = {
      name: "apagou só os do cliente 1",
      expr: "SELECT id FROM pedido",
      rows: [[12]],
    };
    const r = await run("DELETE FROM pedido WHERE cliente_id = 1", { tests: [check, check] });
    expect(passed(r)).toBe(true);
    expect(r.stdout).toBe("DELETE: 2 linhas\n");
  });
  it("sem consulta nenhuma, diz isso", async () => {
    const r = await run("-- nada", { tests });
    expect(r.tests[0]?.got).toContain("nenhuma consulta");
  });
  it("compara conjunto com repetição e número com folga de arredondamento", () => {
    expect(sameRows([[1], [1], [2]], [[1], [2], [2]], false)).toBe(false);
    expect(sameRows([[0.1 + 0.2]], [[0.3]], true)).toBe(true);
    expect(sameRows([["1"]], [[1]], true)).toBe(false);
  });
});

describe("erros", () => {
  it.each([
    ["SELECT nome\nFORM cliente", 2, "erro-compilacao", /perto de `cliente`|perto de `FORM`/],
    ["SELECT 1;\nSELECT nome,\nFROM cliente", 3, "erro-compilacao", /perto de `FROM`/],
    ["SELECT *\nFROM clientes", 2, "erro-compilacao", /Não existe tabela `clientes`/],
    ["SELECT nome,\n  idade\nFROM cliente", 2, "erro-compilacao", /Não existe coluna `idade`/],
    [
      "SELECT id FROM cliente JOIN pedido ON cliente_id = cliente.id",
      1,
      "erro-compilacao",
      /mais de uma tabela/,
    ],
    ["SELECT cliente_id FROM pedido\nWHERE sum(total) > 10", undefined, undefined, /HAVING/],
    ["INSERT INTO cliente VALUES (1, 'Eva')", 1, "erro-execucao", /não aceita repetição/],
    ["INSERT INTO pedido VALUES (20, 99, 1)", 1, "erro-execucao", /chave estrangeira/],
    ["INSERT INTO pedido VALUES (20, 1, -1)", 1, "erro-execucao", /não passa na regra/],
    ["SELECT nome FROM cliente WHERE (id = 1", 1, "erro-compilacao", /acabou no meio/],
    ["SELECT 'ana\nFROM cliente", 1, "erro-compilacao", /começou com aspas simples e não fechou/],
  ] as const)("%s", async (code, line, status, message) => {
    const r = await run(code);
    expect(r.error?.message).toMatch(message);
    expect(r.error?.original).toBeTruthy();
    if (line) expect(r.error?.line).toBe(line);
    if (status) expect(r.status).toBe(status);
  });

  it("texto com aspas duplas roda, mas avisa", async () => {
    const r = await run('SELECT id AS "número" FROM cliente WHERE nome = "Ana"');
    expect(r.tables?.[0]?.rows).toEqual([[1]]);
    expect(r.stdout).toContain("'Ana'");
    expect((await run('SELECT "nome" FROM cliente')).stdout).toBe("");
  });

  it("recurso de outro banco não conta como erro da pessoa", async () => {
    for (const code of [
      "SELECT total::int FROM pedido",
      "SELECT * FROM cliente WHERE nome ILIKE 'a%'",
      "SELECT now()",
      "EXPLAIN ANALYZE SELECT 1",
    ])
      expect((await run(code)).status, code).toBe("nao-suportado");
    expect((await run("SELECT '::int' FORM x")).status).toBe("erro-compilacao");
  });
});

it("consulta sem fim é encerrada e o motor volta", async () => {
  const r = await run(
    "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT count(*) FROM n",
  );
  expect(r.status).toBe("tempo-esgotado");
  expect((await run("SELECT 1")).tables?.[0]?.rows).toEqual([[1]]);
}, 15_000);

it("a lista de arquivos do site bate com o pacote instalado", async () => {
  const { engineFiles } = (await import("../../../scripts/copy-engines.mjs")) as {
    engineFiles(): Map<string, Buffer>;
  };
  const files = engineFiles();
  for (const a of SQL_ASSETS)
    expect(files.get(a.path.replace("motores/", ""))?.length, a.path).toBe(a.bytes);
});
