import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed10-achar-fanout": {
    accept: [{ answer: ["3", "6"] }, { answer: ["6", "3"] }],
    reject: [
      { why: "marcou só o LEFT JOIN", answer: ["6"] },
      { why: "marcou o GROUP BY em vez da soma inflada", answer: ["6", "7"] },
    ],
  },
  "ed10-codigo-pre-agregacao": {
    accept: [
      {
        answer: `SELECT
  m.porto_origem,
  SUM(m.valor_frete) AS total_frete,
  COALESCE(SUM(oc.qtd), 0) AS total_ocorrencias
FROM manifestos m
LEFT JOIN (
  SELECT manifesto_id, COUNT(*) AS qtd
  FROM ocorrencias
  GROUP BY manifesto_id
) oc ON oc.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
ORDER BY m.porto_origem;`,
      },
    ],
    reject: [
      {
        why: "JOIN direto sem pré-agregação infla o frete",
        answer: `SELECT
  m.porto_origem,
  SUM(m.valor_frete) AS total_frete,
  COUNT(o.id) AS total_ocorrencias
FROM manifestos m
LEFT JOIN ocorrencias o ON o.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
ORDER BY m.porto_origem;`,
      },
      {
        why: "usa INNER JOIN e perde o porto sem ocorrências",
        swap: [["LEFT JOIN oc", "INNER JOIN oc"]],
      },
      {
        why: "esquece COALESCE e devolve NULL no lugar de 0",
        swap: [["COALESCE(SUM(oc.qtd), 0)", "SUM(oc.qtd)"]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer: "VALUES ('PRT-MAN', 1500, 3), ('PRT-SAN', 800, 0);",
      },
    ],
  },
  "ed10-codigo-filtro-condicional": {
    accept: [
      {
        answer: `SELECT
  porto_origem,
  COUNT(*) AS total_viagens,
  SUM(CASE WHEN status = 'atrasado' THEN 1 ELSE 0 END) AS viagens_atrasadas,
  SUM(CASE WHEN tipo = 'FRIA' THEN valor_frete ELSE 0 END) AS frete_fria
FROM manifestos
GROUP BY porto_origem
ORDER BY porto_origem;`,
      },
    ],
    reject: [
      {
        why: "esquece COALESCE e devolve NULL em frete_fria quando não há carga FRIA",
        swap: [
          [
            "COALESCE(SUM(valor_frete) FILTER (WHERE tipo = 'FRIA'), 0)",
            "SUM(valor_frete) FILTER (WHERE tipo = 'FRIA')",
          ],
        ],
      },
      {
        why: "filtra no WHERE e elimina portos sem atraso",
        answer: `SELECT
  porto_origem,
  COUNT(*) AS total_viagens,
  COUNT(*) AS viagens_atrasadas,
  COALESCE(SUM(valor_frete) FILTER (WHERE tipo = 'FRIA'), 0) AS frete_fria
FROM manifestos
WHERE status = 'atrasado'
GROUP BY porto_origem
ORDER BY porto_origem;`,
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer: "VALUES ('PRT-MAN', 3, 2, 1500), ('PRT-SAN', 1, 0, 0);",
      },
    ],
  },
  "ed10-prever-nulos-avg": {
    accept: [{ answer: "4, 3, 4.0" }, { answer: "4, 3, 4" }],
    reject: [
      { why: "dividiu a soma por 4 em vez de 3", answer: "4, 3, 3.0" },
      { why: "achou que COUNT(temp_c) também conta o NULL", answer: "4, 4, 3.0" },
    ],
  },
  "ed10-lacunas-taxa-segura": {
    accept: [{ answer: ["1.0", "NULLIF"] }, { answer: ["1.0", "nullif"] }],
    reject: [
      { why: "usou 1 inteiro e manteve divisão inteira", answer: ["1", "NULLIF"] },
      { why: "usou COALESCE no lugar de NULLIF", answer: ["1.0", "COALESCE"] },
    ],
  },
  "ed10-numero-conferencia": {
    accept: [{ answer: "6500" }],
    reject: [
      { why: "respondeu o valor real sem fan-out", answer: "3000" },
      { why: "esqueceu de somar M-3 que entrou via LEFT JOIN", answer: "6000" },
    ],
  },
  "ed10-desafio-resumo-analitico": {
    accept: [
      {
        answer: `WITH graves AS (
  SELECT
    manifesto_id,
    SUM(CASE WHEN severidade = 'alta' THEN 1 ELSE 0 END) AS qtd_graves
  FROM ocorrencias
  GROUP BY manifesto_id
)
SELECT
  m.porto_origem,
  COUNT(*) AS total_manifestos,
  SUM(m.valor_frete) AS total_frete,
  COALESCE(SUM(g.qtd_graves), 0) AS ocorrencias_graves,
  ROUND(
    SUM(CASE WHEN m.status = 'atrasado' THEN 1.0 ELSE 0.0 END)
    / NULLIF(COUNT(*), 0),
    2
  ) AS taxa_atraso
FROM manifestos m
LEFT JOIN graves g ON g.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
HAVING SUM(m.valor_frete) >= 1000
ORDER BY m.porto_origem;`,
      },
    ],
    reject: [
      {
        why: "JOIN direto causa fan-out e infla frete e contagem",
        answer: `SELECT
  m.porto_origem,
  COUNT(m.manifesto_id) AS total_manifestos,
  SUM(m.valor_frete) AS total_frete,
  COUNT(o.id) FILTER (WHERE o.severidade = 'alta') AS ocorrencias_graves,
  ROUND(COUNT(*) FILTER (WHERE m.status = 'atrasado') * 1.0 / NULLIF(COUNT(*), 0), 2) AS taxa_atraso
FROM manifestos m
LEFT JOIN ocorrencias o ON o.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
HAVING SUM(m.valor_frete) >= 1000
ORDER BY m.porto_origem;`,
      },
      {
        why: "usa > 1000 em vez de >= 1000 e exclui porto no limite exato",
        swap: [["HAVING SUM(m.valor_frete) >= 1000", "HAVING SUM(m.valor_frete) > 1000"]],
      },
      {
        why: "divisão inteira trunca taxa_atraso para 0",
        swap: [["* 1.0", ""]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer: "VALUES ('PRT-MAN', 3, 2000, 2, 0.33), ('PRT-SAN', 1, 1200, 0, 0);",
      },
    ],
  },
};
