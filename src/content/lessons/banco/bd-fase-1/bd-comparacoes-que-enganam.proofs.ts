import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-fila-dos-textos": {
    accept: [{ answer: "1000\n205\n28\n30\n8\n" }],
    reject: [
      { why: "ordenou como número", answer: "8\n28\n30\n205\n1000" },
      { why: "parou no primeiro caractere", answer: "1000\n28\n205\n30\n8" },
    ],
  },
  "o-ponto-que-comeu-o-milhar": {
    accept: [{ answer: "1248,75" }],
    reject: [
      { why: "deu o total errado em vez da diferença", answer: "1023,75" },
      { why: "deu o peso que faltou ler", answer: "1250" },
    ],
  },
  "tres-vazios-tres-decisoes": {
    accept: [{ answer: ["COALESCE", "is distinct from", "quilos"] }],
    reject: [
      { why: "usou o diferente comum", answer: ["coalesce", "<>", "quilos"] },
      {
        why: "inventou zeros na média",
        answer: ["coalesce", "IS DISTINCT FROM", "coalesce(quilos, 0)"],
      },
      { why: "`concat` deixa a vírgula órfã", answer: ["concat", "IS DISTINCT FROM", "quilos"] },
      { why: "comparação ao contrário", answer: ["coalesce", "IS NOT DISTINCT FROM", "quilos"] },
    ],
  },
  "todas-as-zefas": {
    accept: [
      {
        answer: "SELECT id FROM cadastro WHERE upper(trim(replace(nome, char(160), ' '))) = 'ZEFA'",
      },
      {
        answer:
          "SELECT id FROM cadastro WHERE trim(nome, char(160, 32)) LIKE 'zefa' ORDER BY id DESC",
      },
      {
        answer:
          "WITH limpo AS (SELECT id, trim(nome, ' ' || char(160) || char(9)) AS nome FROM cadastro) SELECT id FROM limpo WHERE nome = 'Zefa' COLLATE NOCASE",
      },
    ],
    reject: [
      {
        why: "não tira o espaço não separável",
        swap: [["trim(nome, ' ' || char(160))", "trim(nome)"]],
      },
      {
        why: "não ignora maiúscula",
        swap: [
          ["lower(", "("],
          ["'zefa'", "'Zefa'"],
        ],
      },
      {
        why: "tira também o espaço do meio",
        answer:
          "SELECT id FROM cadastro WHERE lower(replace(replace(nome, ' ', ''), char(160), '')) = 'zefa'",
      },
      {
        why: "aceita Zefa Lima",
        answer: "SELECT id FROM cadastro WHERE trim(nome, ' ' || char(160)) LIKE 'zefa%'",
      },
      {
        why: "tira os dois espaços um depois do outro e perde a mistura",
        answer: "SELECT id FROM cadastro WHERE lower(trim(trim(nome), char(160))) = 'zefa'",
      },
      {
        why: "alterna os dois `trim` três vezes, e uma quarta camada escapa",
        answer: "SELECT id FROM cadastro WHERE lower(trim(trim(trim(nome), char(160)))) = 'zefa'",
      },
      { why: "copiou à mão", answer: "VALUES (1), (2), (3), (4)" },
    ],
  },
  "tres-marcos-diferentes": {
    accept: [{ answer: "3\n4\n5" }],
    reject: [
      { why: "achou que `BETWEEN` cobre o dia 31 inteiro", answer: "4\n4\n5" },
      { why: "excluiu a meia-noite do dia 31", answer: "2\n4\n5" },
      { why: "achou que o fim do `BETWEEN` fica de fora", answer: "3\n4\n4" },
    ],
  },
  "peso-que-veio-como-texto": {
    accept: [
      {
        answer:
          "SELECT id, IIF(SUBSTR(peso,1,1) BETWEEN '0' AND '9', REPLACE(peso, ',', '.') + 0.0, NULL), CASE WHEN peso IS NULL OR peso = '' OR SUBSTR(peso,1,1) NOT BETWEEN '0' AND '9' THEN 'sem leitura' WHEN REPLACE(peso, ',', '.') + 0 > 100 THEN 'acima' ELSE 'dentro' END FROM leitura",
      },
      {
        answer:
          "SELECT id, CAST(REPLACE(peso, ',', '.') AS NUMERIC) AS kg, CASE WHEN CAST(REPLACE(peso, ',', '.') AS NUMERIC) <= 100 THEN 'dentro' ELSE 'acima' END FROM leitura WHERE peso GLOB '[0-9]*' UNION ALL SELECT id, NULL, 'sem leitura' FROM leitura WHERE peso IS NULL OR peso NOT GLOB '[0-9]*'",
      },
    ],
    reject: [
      {
        why: "o ilegível vira zero",
        answer:
          "SELECT id, CAST(REPLACE(peso, ',', '.') AS REAL), CASE WHEN peso IS NULL THEN 'sem leitura' WHEN CAST(REPLACE(peso, ',', '.') AS REAL) > 100 THEN 'acima' ELSE 'dentro' END FROM leitura",
      },
      { why: "a vírgula corta o número", swap: [["replace(peso, ',', '.')", "peso"]] },
      {
        why: "zero lido tratado como falha",
        answer:
          "SELECT id, NULLIF(CAST(REPLACE(peso, ',', '.') AS REAL), 0), CASE WHEN COALESCE(CAST(REPLACE(peso, ',', '.') AS REAL), 0) = 0 THEN 'sem leitura' WHEN CAST(REPLACE(peso, ',', '.') AS REAL) > 100 THEN 'acima' ELSE 'dentro' END FROM leitura",
      },
      {
        why: "não separa o que não foi lido",
        swap: [["WHEN kg IS NULL THEN 'sem leitura'\n            ", ""]],
      },
      { why: "100 exatos não passam de 100", swap: [["kg > 100", "kg >= 100"]] },
    ],
  },
  "revise-a-importacao": {
    accept: [{ answer: ["10", "15", "16", "18"] }],
    reject: [
      { why: "deixou passar o nome em maiúscula", answer: ["10", "15", "18"] },
      { why: "culpou o fuso, que está certo", answer: ["4", "10", "15", "18"] },
      { why: "não viu a ordem de texto", answer: ["10", "15", "16"] },
    ],
  },
};
