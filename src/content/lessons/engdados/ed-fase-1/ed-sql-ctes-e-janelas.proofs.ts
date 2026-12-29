import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed11-achar-where-janela": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "marcou o SELECT com ROW_NUMBER que é válido", answer: ["4"] },
      { why: "marcou duas linhas quando só a linha 6 tem erro", answer: ["4", "6"] },
    ],
  },
  "ed11-codigo-deduplicar": {
    accept: [
      {
        answer: `SELECT manifesto_id, status, lote_id
FROM (
  SELECT
    manifesto_id,
    status,
    lote_id,
    ROW_NUMBER() OVER (PARTITION BY manifesto_id ORDER BY atualizado_em DESC, lote_id DESC) AS pos
  FROM eventos_manifesto
) t
WHERE pos = 1
ORDER BY manifesto_id;`,
      },
    ],
    reject: [
      {
        why: "ordena por atualizado_em ASC pegando o evento mais antigo",
        swap: [
          ["ORDER BY atualizado_em DESC, lote_id DESC", "ORDER BY atualizado_em ASC, lote_id ASC"],
        ],
      },
      {
        why: "desempata por lote_id ASC e escolhe o lote errado no empate",
        swap: [["lote_id DESC", "lote_id ASC"]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer: "VALUES ('M-10', 'entregue', 3), ('M-20', 'atrasado', 2);",
      },
    ],
  },
  "ed11-prever-empates": {
    accept: [{ answer: "4, 4, 3" }, { answer: "4,4,3" }],
    reject: [
      { why: "achou que RANK não pula posição", answer: "4, 3, 3" },
      { why: "achou que DENSE_RANK pula posição", answer: "4, 4, 4" },
    ],
  },
  "ed11-codigo-lag-variacao": {
    accept: [
      {
        answer: `WITH anterior AS (
  SELECT
    embarcacao_id,
    leitura_ts,
    temp_c,
    LAG(temp_c, 1) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts) AS prev_temp
  FROM leituras_fria
)
SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  ROUND(temp_c - prev_temp, 1) AS delta_temp
FROM anterior
ORDER BY embarcacao_id, leitura_ts;`,
      },
    ],
    reject: [
      {
        why: "esquece PARTITION BY embarcacao_id e mistura EMB-014 com EMB-022",
        swap: [
          ["PARTITION BY embarcacao_id ORDER BY leitura_ts", "ORDER BY embarcacao_id, leitura_ts"],
        ],
      },
      {
        why: "inverte o sinal fazendo anterior - atual",
        swap: [
          [
            "temp_c - LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts)",
            "LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts) - temp_c",
          ],
        ],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer:
          "VALUES ('EMB-014', '2026-05-10 08:00', 2.0, NULL), ('EMB-014', '2026-05-10 08:15', 2.5, 0.5), ('EMB-014', '2026-05-10 08:30', 9.0, 6.5), ('EMB-022', '2026-05-10 08:00', 1.5, NULL), ('EMB-022', '2026-05-10 08:15', 1.2, -0.3);",
      },
    ],
  },
  "ed11-lacunas-moldura-movel": {
    accept: [{ answer: ["ROWS", "2"] }, { answer: ["rows", "2"] }],
    reject: [
      { why: "usou 3 PRECEDING que inclui 4 linhas", answer: ["ROWS", "3"] },
      { why: "usou RANGE em vez de ROWS", answer: ["RANGE", "2"] },
    ],
  },
  "ed11-desafio-telemetria-janelas": {
    accept: [
      {
        answer: `WITH limpos AS (
  SELECT evento_id, embarcacao_id, leitura_ts, temp_c
  FROM (
    SELECT
      evento_id,
      embarcacao_id,
      leitura_ts,
      temp_c,
      ROW_NUMBER() OVER (PARTITION BY evento_id ORDER BY ingerido_em DESC, leitura_ts DESC) AS r
    FROM telemetria_bruta
  )
  WHERE r = 1
)
SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  ROUND(temp_c - LAG(temp_c, 1) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts), 2) AS delta_temp,
  ROUND(AVG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3
FROM limpos
ORDER BY embarcacao_id, leitura_ts;`,
      },
    ],
    reject: [
      {
        why: "não deduplica antes de calcular LAG e média móvel",
        answer: `SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  ROUND(temp_c - LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts), 2) AS delta_temp,
  ROUND(AVG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3
FROM telemetria_bruta
ORDER BY embarcacao_id, leitura_ts;`,
      },
      {
        why: "usa média acumulada desde UNBOUNDED PRECEDING em vez das últimas 3 leituras",
        swap: [
          [
            "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW",
            "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
          ],
        ],
      },
      {
        why: "deduplica pegando ingerido_em ASC (versão antiga)",
        swap: [
          [
            "ORDER BY ingerido_em DESC, leitura_ts DESC",
            "ORDER BY ingerido_em ASC, leitura_ts DESC",
          ],
        ],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer:
          "VALUES ('EMB-014', '2026-05-10 08:00', 2.2, NULL, 2.2), ('EMB-014', '2026-05-10 08:15', 2.8, 0.6, 2.5), ('EMB-014', '2026-05-10 08:30', 9.1, 6.3, 4.7), ('EMB-014', '2026-05-10 08:45', 4.0, -5.1, 5.3), ('EMB-022', '2026-05-10 08:00', 1.0, NULL, 1.0), ('EMB-022', '2026-05-10 08:15', 1.6, 0.6, 1.3);",
      },
    ],
  },
};
