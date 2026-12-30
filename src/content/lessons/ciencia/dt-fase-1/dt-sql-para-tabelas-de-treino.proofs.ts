import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-sql-achar-vazamento": {
    accept: [{ answer: ["8"] }],
    reject: [
      { why: "marcou o join de talhao_id que está correto", answer: ["7"] },
      { why: "marcou o GROUP BY em vez da condição temporal", answer: ["9"] },
    ],
  },
  "dt-sql-lacunas-janela": {
    accept: [{ answer: ["ROWS", "3", "1"] }, { answer: ["rows", "3", "1"] }],
    reject: [
      { why: "usou RANGE em vez de ROWS", answer: ["RANGE", "3", "1"] },
      { why: "incluiu a linha atual com 0 PRECEDING", answer: ["ROWS", "3", "0"] },
    ],
  },
  "dt-sql-codigo-media-passada": {
    accept: [
      {
        answer: `SELECT
  TALHAO_ID,
  DATA_NOITE,
  TEMP_MIN_C,
  ROUND(AVG(TEMP_MIN_C) OVER w_media, 2) AS media_3_ant,
  LAG(TEMP_MIN_C) OVER (PARTITION BY TALHAO_ID ORDER BY DATA_NOITE) AS temp_ontem
FROM NOITES_TEMP
WINDOW w_media AS (
  PARTITION BY TALHAO_ID
  ORDER BY DATA_NOITE
  ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING
)
ORDER BY TALHAO_ID, DATA_NOITE;`,
      },
    ],
    reject: [
      {
        why: "vaza a linha atual na janela usando CURRENT ROW em vez de 1 PRECEDING",
        swap: [
          ["ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING", "ROWS BETWEEN 3 PRECEDING AND CURRENT ROW"],
        ],
      },
      {
        why: "esquece PARTITION BY talhao_id no LAG e mistura T1 com T2",
        swap: [
          ["PARTITION BY talhao_id\n    ORDER BY data_noite", "ORDER BY talhao_id, data_noite"],
        ],
      },
      {
        why: "usa LEAD em vez de LAG e vaza a noite seguinte",
        swap: [["LAG(temp_min_c, 1)", "LEAD(temp_min_c, 1)"]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer:
          "VALUES ('T1', '2026-06-01', 4.0, NULL, NULL), ('T1', '2026-06-02', 2.0, 4.0, 4.0), ('T1', '2026-06-03', 0.0, 3.0, 2.0), ('T1', '2026-06-04', 6.0, 2.0, 0.0), ('T1', '2026-06-05', 3.0, 2.67, 6.0), ('T2', '2026-06-01', 8.0, NULL, NULL), ('T2', '2026-06-02', 5.0, 8.0, 8.0);",
      },
    ],
  },
  "dt-sql-codigo-ultima-leitura": {
    accept: [
      {
        answer: `SELECT
  S.TALHAO_ID,
  S.DATA_NOITE,
  (
    SELECT L.TEMP_C
    FROM LEITURAS_SENSOR L
    WHERE L.TALHAO_ID = S.TALHAO_ID
      AND L.DATA_NOITE = S.DATA_NOITE
      AND L.HORA_LEITURA <= S.HORA_CORTE
    ORDER BY L.HORA_LEITURA DESC, L.LEITURA_ID DESC
    LIMIT 1
  ) AS temp_c
FROM SPINE_NOITES S
ORDER BY S.TALHAO_ID, S.DATA_NOITE;`,
      },
    ],
    reject: [
      {
        why: "remove filtro de corte temporal e vaza leitura das 19:30 e 20:00",
        swap: [["\n   AND l.hora_leitura <= s.hora_corte", ""]],
      },
      {
        why: "desempata por leitura_id ASC e escolhe leitura 2 em vez da 3",
        swap: [["l.leitura_id DESC", "l.leitura_id ASC"]],
      },
      {
        why: "usa INNER JOIN no SELECT final e descarta noites sem leitura",
        swap: [["LEFT JOIN validas v", "INNER JOIN validas v"]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer:
          "VALUES ('T1', '2026-06-01', 5.8), ('T1', '2026-06-02', NULL), ('T2', '2026-06-01', NULL);",
      },
    ],
  },
  "dt-sql-desafio-tabela-treino": {
    accept: [
      {
        answer: `WITH SOLO AS (
  SELECT TALHAO_ID, DATA_NOITE, ROUND(AVG(UMIDADE_PCT), 2) AS umidade_media
  FROM LEITURAS_SOLO
  GROUP BY TALHAO_ID, DATA_NOITE
),
BASE AS (
  SELECT
    N.TALHAO_ID,
    N.DATA_NOITE,
    N.TEMP_18H,
    ROUND(
      AVG(N.TEMP_18H) OVER (
        PARTITION BY N.TALHAO_ID
        ORDER BY N.DATA_NOITE
        ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING
      ),
      2
    ) AS media_3_ant,
    S.umidade_media,
    N.HOUVE_GEADA
  FROM NOITES_ALVO N
  LEFT JOIN SOLO S
    ON S.TALHAO_ID = N.TALHAO_ID AND S.DATA_NOITE = N.DATA_NOITE
)
SELECT talhao_id, data_noite, temp_18h, media_3_ant, umidade_media, houve_geada
FROM BASE
WHERE houve_geada IS NOT NULL
ORDER BY talhao_id, data_noite;`,
      },
    ],
    reject: [
      {
        why: "vaza a linha atual na janela usando CURRENT ROW em vez de 1 PRECEDING",
        swap: [
          ["ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING", "ROWS BETWEEN 3 PRECEDING AND CURRENT ROW"],
        ],
      },
      {
        why: "não filtra houve_geada IS NOT NULL e inclui noite sem horizonte fechado",
        swap: [["WHERE j.houve_geada IS NOT NULL\n", ""]],
      },
      {
        why: "troca NULL de umidade por 0 com COALESCE",
        swap: [["s.umidade_media,", "COALESCE(s.umidade_media, 0),"]],
      },
      {
        why: "usa INNER JOIN com solo_agg e descarta noites sem leitura de solo",
        swap: [["LEFT JOIN solo_agg s", "INNER JOIN solo_agg s"]],
      },
      {
        why: "solução preguiçosa com VALUES fixos",
        answer:
          "VALUES ('T1', '2026-06-01', 6.0, NULL, 75.0, 0), ('T1', '2026-06-02', 4.0, 6.0, NULL, 0), ('T1', '2026-06-03', 2.0, 5.0, 85.0, 1), ('T1', '2026-06-04', 5.0, 4.0, NULL, 0), ('T2', '2026-06-01', 9.0, NULL, NULL, 0), ('T2', '2026-06-02', 7.0, 9.0, 62.0, 0);",
      },
    ],
  },
};
