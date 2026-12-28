import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "as-mais-lentas": {
    accept: [
      {
        answer: `SELECT c.id, c.motivo, c.ms FROM chamadas AS c
WHERE c.versao LIKE 'v1' ORDER BY c.ms DESC, c.id ASC LIMIT 3;
`,
      },
      {
        answer: `WITH postas AS (
  SELECT id, motivo, ms, ROW_NUMBER() OVER (ORDER BY ms DESC, id) AS p
  FROM chamadas WHERE versao = 'v1'
)
SELECT id, motivo, ms FROM postas WHERE p <= 3 ORDER BY p;
`,
      },
    ],
    reject: [
      { why: "não filtra a versão", swap: [["WHERE versao = 'v1'\n", ""]] },
      { why: "ordena da menor para a maior", swap: [["ms DESC", "ms"]] },
      { why: "desempata ao contrário", swap: [["ms DESC, id", "ms DESC, id DESC"]] },
      { why: "não desempata", swap: [["ms DESC, id", "ms DESC"]] },
      {
        why: "copia as linhas da tela",
        answer: "VALUES (4, NULL, 5000), (2, 'corte', 2100), (6, 'fim', 1100);\n",
      },
    ],
  },
  "a-taxa-de-falha": {
    accept: [
      {
        answer: `SELECT versao, COUNT(*), COUNT(*) - COUNT(*) FILTER (WHERE motivo = 'fim'),
       ROUND(1 - 1.0 * COUNT(*) FILTER (WHERE motivo = 'fim') / COUNT(*), 3)
FROM chamadas GROUP BY versao ORDER BY versao DESC;
`,
      },
      {
        answer: `SELECT versao, COUNT(*) AS chamadas,
       SUM(CASE WHEN COALESCE(motivo, 'nada') <> 'fim' THEN 1 ELSE 0 END) AS falhas,
       ROUND(AVG(CASE WHEN COALESCE(motivo, 'nada') <> 'fim' THEN 1.0 ELSE 0 END), 3) AS taxa
FROM chamadas GROUP BY 1;
`,
      },
    ],
    reject: [
      {
        why: "perde o motivo nulo",
        answer: `SELECT versao, COUNT(*), COUNT(*) FILTER (WHERE motivo <> 'fim'),
       ROUND(1.0 * COUNT(*) FILTER (WHERE motivo <> 'fim') / COUNT(*), 3)
FROM chamadas GROUP BY versao;
`,
      },
      { why: "divide inteiro por inteiro", swap: [["1.0 * COUNT", "COUNT"]] },
      { why: "devolve em porcentagem", swap: [["1.0 * COUNT", "100.0 * COUNT"]] },
      {
        why: "tira do total a chamada sem motivo",
        swap: [["FROM chamadas\nGROUP", "FROM chamadas WHERE motivo IS NOT NULL\nGROUP"]],
      },
    ],
  },
  "quantas-linhas-saem": {
    accept: [{ answer: "12" }],
    reject: [
      { why: "conta só os pares do JOIN comum", answer: "6" },
      { why: "acha que o LEFT JOIN nunca aumenta", answer: "10" },
      { why: "soma as duas tabelas", answer: "16" },
    ],
  },
  "custo-e-aprovacao": {
    accept: [
      // Sem `WITH`, com a etapa dentro da junção.
      {
        answer: `SELECT c.versao, SUM(c.custo), COALESCE(SUM(p.boa), 0)
FROM chamadas c
LEFT JOIN (
  SELECT chamada_id, CASE WHEN SUM(certo) = COUNT(*) THEN 1 ELSE 0 END AS boa
  FROM rotulos GROUP BY chamada_id
) p ON p.chamada_id = c.id
GROUP BY c.versao;
`,
      },
      // Sem junção nenhuma.
      {
        answer: `SELECT versao, SUM(custo),
       COUNT(*) FILTER (WHERE id IN (SELECT chamada_id FROM rotulos)
                          AND id NOT IN (SELECT chamada_id FROM rotulos WHERE certo = 0))
FROM chamadas GROUP BY versao;
`,
      },
    ],
    reject: [
      {
        why: "só troca JOIN por LEFT JOIN",
        answer: `SELECT c.versao, SUM(c.custo) AS custo, COUNT(*) FILTER (WHERE r.certo = 1) AS aprovadas
FROM chamadas c LEFT JOIN rotulos r ON r.chamada_id = c.id GROUP BY c.versao;
`,
      },
      {
        why: "usa DISTINCT para apagar as repetidas",
        answer: `SELECT c.versao, SUM(DISTINCT c.custo), COUNT(DISTINCT c.id) FILTER (WHERE r.certo = 1)
FROM chamadas c LEFT JOIN rotulos r ON r.chamada_id = c.id GROUP BY c.versao;
`,
      },
      { why: "perde as chamadas sem rótulo", swap: [["LEFT JOIN", "JOIN"]] },
      {
        why: "aprova com uma opinião boa, mesmo com outra ruim",
        swap: [["MIN(certo)", "MAX(certo)"]],
      },
      {
        why: "aprova pela maioria",
        swap: [
          ["MIN(certo) AS todas", "AVG(certo) AS todas"],
          ["p.todas = 1", "p.todas > 0.5"],
        ],
      },
      {
        why: "mostra nulo quando não há aprovada",
        swap: [["COUNT(*) FILTER (WHERE p.todas = 1)", "SUM(p.todas)"]],
      },
    ],
  },
  "complete-o-percentil": {
    accept: [{ answer: ["versao", "ms", "min", ">=", "group"] }],
    reject: [
      { why: "pega o maior", answer: ["versao", "ms", "MAX", ">=", "GROUP"] },
      { why: "pula a posição exata", answer: ["versao", "ms", "MIN", ">", "GROUP"] },
      { why: "numera do maior para o menor", answer: ["versao", "ms DESC", "MIN", ">=", "GROUP"] },
      { why: "numera por motivo", answer: ["motivo", "ms", "MIN", ">=", "GROUP"] },
    ],
  },
  "carregar-e-buscar": {
    accept: [
      // `with` confirma, `INSERT OR IGNORE` pula o repetido.
      {
        answer: `import sqlite3


def carregar(caminho, registros):
    con = sqlite3.connect(caminho)
    with con:
        con.execute("CREATE TABLE IF NOT EXISTS chamadas (id INTEGER PRIMARY KEY, versao TEXT, motivo TEXT, ms INTEGER, custo INTEGER)")
        for r in registros:
            con.execute(
                "INSERT OR IGNORE INTO chamadas VALUES (:id, :versao, :motivo, :ms, :custo)",
                {"motivo": None, **r},
            )
    (total,) = con.execute("SELECT COUNT(id) FROM chamadas").fetchone()
    con.close()
    return total


def ids_da_versao(caminho, versao):
    con = sqlite3.connect(caminho)
    achados = [i for (i, v) in con.execute("SELECT id, versao FROM chamadas") if v == versao]
    con.close()
    return sorted(achados)
`,
      },
    ],
    reject: [
      { why: "esquece o commit", swap: [["        banco.commit()\n", ""]] },
      { why: "quebra na segunda carga", swap: [[" ON CONFLICT(id) DO NOTHING", ""]] },
      {
        why: "apaga tudo antes de carregar e perde o que havia",
        swap: [
          [" ON CONFLICT(id) DO NOTHING", ""],
          [
            "        banco.execute(CRIAR)\n",
            '        banco.execute("DROP TABLE IF EXISTS chamadas")\n        banco.execute(CRIAR)\n',
          ],
        ],
      },
      {
        why: "um repetido no lote joga fora os novos",
        swap: [
          [" ON CONFLICT(id) DO NOTHING", ""],
          [
            "        banco.commit()\n",
            "        banco.commit()\n    except sqlite3.IntegrityError:\n        pass\n    try:\n",
          ],
        ],
      },
      { why: "grava a palavra None", swap: [['r.get("motivo")', 'str(r.get("motivo"))']] },
      { why: "exige o motivo", swap: [['r.get("motivo")', 'r["motivo"]']] },
      {
        why: "cola a versão na busca",
        swap: [
          [
            '"SELECT id FROM chamadas WHERE versao = ? ORDER BY id", (versao,)',
            "f\"SELECT id FROM chamadas WHERE versao = '{versao}' ORDER BY id\"",
          ],
        ],
      },
      {
        why: "devolve a quantidade lida, e não a gravada",
        swap: [
          [
            'return banco.execute("SELECT COUNT(*) FROM chamadas").fetchone()[0]',
            "return len(linhas)",
          ],
        ],
      },
    ],
  },
  "qual-versao-fica": {
    accept: [
      // Uma etapa por medida, juntadas no fim.
      {
        answer: `WITH base AS (
  SELECT versao, COUNT(*) AS n, SUM(custo) AS custo, SUM(CASE WHEN motivo = 'fim' THEN 0 ELSE 1 END) AS ruins
  FROM chamadas GROUP BY versao
), tarefas AS (
  SELECT versao, COUNT(*) AS boas
  FROM (SELECT DISTINCT versao, tarefa_id FROM chamadas WHERE motivo = 'fim') GROUP BY versao
), aprov AS (
  SELECT c.versao, COUNT(*) AS q FROM chamadas c
  WHERE EXISTS (SELECT 1 FROM rotulos r WHERE r.chamada_id = c.id)
    AND NOT EXISTS (SELECT 1 FROM rotulos r WHERE r.chamada_id = c.id AND r.certo = 0)
  GROUP BY c.versao
)
SELECT b.versao, b.n, ROUND(b.ruins * 1.0 / b.n, 3),
       (SELECT MIN(x.ms) FROM chamadas x WHERE x.versao = b.versao
          AND (SELECT COUNT(*) FROM chamadas y WHERE y.versao = x.versao AND y.ms <= x.ms) >= 0.95 * b.n),
       ROUND(b.custo * 1.0 / t.boas, 2),
       COALESCE(a.q, 0)
FROM base b LEFT JOIN tarefas t ON t.versao = b.versao LEFT JOIN aprov a ON a.versao = b.versao;
`,
      },
    ],
    reject: [
      {
        why: "junta os rótulos sem resumir",
        swap: [
          [
            "SELECT chamada_id, MIN(certo) AS todas\n  FROM rotulos\n  GROUP BY chamada_id",
            "SELECT chamada_id, certo AS todas\n  FROM rotulos",
          ],
        ],
      },
      {
        why: "perde a chamada sem motivo na taxa",
        swap: [["motivo IS DISTINCT FROM 'fim'", "motivo <> 'fim'"]],
      },
      {
        why: "usa o máximo como percentil",
        swap: [["MIN(ms) FILTER (WHERE posicao >= 0.95 * n)", "MAX(ms)"]],
      },
      {
        why: "pula a posição exata do percentil",
        swap: [["posicao >= 0.95 * n", "posicao > 0.95 * n"]],
      },
      {
        why: "a posição não anda no empate",
        swap: [["ROW_NUMBER()", "RANK()"]],
      },
      {
        why: "divide pelo número de chamadas boas, e não de tarefas",
        swap: [["COUNT(DISTINCT tarefa_id)", "COUNT(tarefa_id)"]],
      },
      {
        why: "deixa de fora o custo das tentativas ruins",
        swap: [["1.0 * SUM(custo)", "1.0 * SUM(custo) FILTER (WHERE motivo = 'fim')"]],
      },
      {
        why: "mostra zero quando nada foi resolvido",
        swap: [
          [
            "NULLIF(COUNT(DISTINCT tarefa_id) FILTER (WHERE motivo = 'fim'), 0)",
            "MAX(COUNT(DISTINCT tarefa_id) FILTER (WHERE motivo = 'fim'), 1)",
          ],
        ],
      },
      { why: "perde quem não tem rótulo", swap: [["LEFT JOIN opinioes", "JOIN opinioes"]] },
      { why: "divide inteiros na taxa", swap: [["1.0 * COUNT(*) FILTER", "COUNT(*) FILTER"]] },
      {
        why: "copia o quadro da tela",
        answer: "VALUES ('v1', 6, 0.333, 5000, 17.5, 1), ('v2', 4, 0.25, 1700, 8, 1);\n",
      },
    ],
  },
};
