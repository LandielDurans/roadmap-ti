import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed12-prever-not-in-null": {
    accept: [{ answer: "0" }],
    reject: [
      { why: "achou que NOT IN ignora o NULL e encontra M-2", answer: "1" },
      { why: "achou que devolve todas as linhas", answer: "2" },
    ],
  },
  "ed12-codigo-chaves-orfas": {
    accept: [
      {
        answer: `SELECT m.manifesto_id, m.porto_id
FROM prata_manifestos m
LEFT JOIN dim_portos d ON d.porto_id = m.porto_id
WHERE d.porto_id IS NULL
ORDER BY m.manifesto_id;`,
      },
    ],
    reject: [
      {
        why: "usa NOT IN e retorna 0 linhas por causa do NULL em dim_portos",
        answer: `SELECT manifesto_id, porto_id
FROM prata_manifestos
WHERE porto_id NOT IN (SELECT porto_id FROM dim_portos)
ORDER BY manifesto_id;`,
      },
      {
        why: "filtra m.porto_id IS NOT NULL e esconde manifesto com porto nulo",
        answer: `SELECT m.manifesto_id, m.porto_id
FROM prata_manifestos m
WHERE m.porto_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM dim_portos d WHERE d.porto_id = m.porto_id)
ORDER BY m.manifesto_id;`,
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer: "VALUES ('M-2', 'PRT-XXX'), ('M-4', NULL);",
      },
    ],
  },
  "ed12-codigo-buracos-data": {
    accept: [
      {
        answer: `WITH RECURSIVE dias(d) AS (
  SELECT '2026-05-01'
  UNION ALL
  SELECT date(d, '+1 day') FROM dias WHERE d < '2026-05-07'
)
SELECT d AS data_faltante
FROM dias
WHERE NOT EXISTS (SELECT 1 FROM cargas_diarias c WHERE c.data_op = dias.d)
ORDER BY d;`,
      },
    ],
    reject: [
      {
        why: "para antes de 2026-05-07 e não detecta buraco no último dia",
        swap: [["WHERE dia < date('2026-05-07')", "WHERE dia < date('2026-05-06')"]],
      },
      {
        why: "retorna as datas presentes em vez das faltantes",
        swap: [["WHERE d.data_op IS NULL", "WHERE d.data_op IS NOT NULL"]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer: "VALUES ('2026-05-03'), ('2026-05-06');",
      },
    ],
  },
  "ed12-achar-duplicata-falha": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "marcou o GROUP BY que está correto", answer: ["5"] },
      { why: "marcou a contagem no SELECT", answer: ["3"] },
    ],
  },
  "ed12-lacunas-full-outer": {
    accept: [
      { answer: ["COALESCE", "FULL OUTER", "IS NULL"] },
      { answer: ["coalesce", "FULL", "is null"] },
    ],
    reject: [
      { why: "usou LEFT no lugar de FULL OUTER", answer: ["COALESCE", "LEFT", "IS NULL"] },
      { why: "usou = NULL no lugar de IS NULL", answer: ["COALESCE", "FULL OUTER", "= NULL"] },
    ],
  },
  "ed12-desafio-reconciliacao-camadas": {
    accept: [
      {
        answer: `WITH b AS (
  SELECT data_op, COUNT(*) AS l, COUNT(DISTINCT manifesto_id) AS d, SUM(valor_frete) AS f
  FROM bronze_manifestos
  GROUP BY data_op
),
p AS (
  SELECT data_op, COUNT(*) AS l, COUNT(DISTINCT manifesto_id) AS d, SUM(valor_frete) AS f
  FROM prata_manifestos
  GROUP BY data_op
)
SELECT
  COALESCE(b.data_op, p.data_op) AS data_op,
  COALESCE(b.l, 0) AS linhas_bronze,
  COALESCE(p.l, 0) AS linhas_prata,
  COALESCE(b.f, 0) AS frete_bronze,
  COALESCE(p.f, 0) AS frete_prata
FROM b
FULL JOIN p ON p.data_op = b.data_op
WHERE COALESCE(b.l, 0) != COALESCE(p.l, 0)
   OR COALESCE(b.d, 0) != COALESCE(p.d, 0)
   OR COALESCE(b.f, 0) != COALESCE(p.f, 0)
ORDER BY 1;`,
      },
    ],
    reject: [
      {
        why: "usa LEFT JOIN em vez de FULL OUTER JOIN e perde data que só existe na prata",
        swap: [["FULL OUTER JOIN p", "LEFT JOIN p"]],
      },
      {
        why: "não compara COUNT(DISTINCT manifesto_id) e deixa passar duplicata compensada no dia 03",
        swap: [["   OR COALESCE(b.distintos, 0) <> COALESCE(p.distintos, 0)\n", ""]],
      },
      {
        why: "devolve todas as datas inclusive o dia íntegro 2026-05-01",
        swap: [
          [
            "WHERE COALESCE(b.linhas, 0) <> COALESCE(p.linhas, 0)\n   OR COALESCE(b.distintos, 0) <> COALESCE(p.distintos, 0)\n   OR COALESCE(b.frete, 0) <> COALESCE(p.frete, 0)\n",
            "",
          ],
        ],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer:
          "VALUES ('2026-05-02', 1, 0, 400, 0), ('2026-05-03', 2, 2, 500, 500), ('2026-05-04', 1, 1, 600, 585);",
      },
    ],
  },
};
