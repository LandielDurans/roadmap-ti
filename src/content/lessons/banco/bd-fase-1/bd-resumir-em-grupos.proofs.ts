import type { LessonProofs } from "../../proofs";

const MUNICIPIO =
  "SELECT uf, municipio, COUNT(DISTINCT apicultor_id), SUM(quilos), COUNT(*) - COUNT(umidade) FROM tambor";

export const proofs: LessonProofs = {
  "quem-entregou-zero": {
    accept: [
      {
        answer:
          "SELECT id, nome, (SELECT count(*) FROM entrega e WHERE e.apicultor_id = a.id) AS n FROM apicultor a ORDER BY nome",
      },
      {
        answer:
          "SELECT a.id, max(a.nome), sum(CASE WHEN e.id IS NULL THEN 0 ELSE 1 END) FROM apicultor a LEFT JOIN entrega e ON a.id = e.apicultor_id GROUP BY a.id",
      },
      {
        answer:
          "WITH n AS (SELECT apicultor_id, count(*) AS q FROM entrega GROUP BY 1) SELECT id, nome, coalesce(q, 0) FROM apicultor LEFT JOIN n ON n.apicultor_id = id",
      },
    ],
    reject: [
      { why: "Dito ganha uma entrega que não fez", swap: [["count(e.id)", "count(*)"]] },
      { why: "a entrega sem peso deixa de contar", swap: [["count(e.id)", "count(e.quilos)"]] },
      { why: "junta as duas Marias", swap: [["GROUP BY a.id, a.nome", "GROUP BY a.nome"]] },
      { why: "perde quem não entregou", swap: [["LEFT JOIN", "JOIN"]] },
      {
        why: "copiou à mão",
        answer:
          "VALUES (1, 'Zefa', 3), (2, 'Nonato', 1), (3, 'Maria Alves', 1), (4, 'Maria Alves', 1), (5, 'Dito', 0)",
      },
    ],
  },
  "a-umidade-do-lote": {
    accept: [{ answer: "19,0" }],
    reject: [
      { why: "dividiu pelos cinco potes", answer: "11,4" },
      { why: "deu a soma", answer: "57" },
    ],
  },
  "a-nota-embaixo-da-tabela": {
    accept: [
      {
        answer:
          "Cada linha é um apicultor. Entram na média as entregas que já foram pesadas. Zefa fez três entregas e uma ficou de fora.",
      },
      {
        answer:
          "Uma linha por apicultor. Entrega que ainda falta pesar não entra na média. Das 3 entregas de Zefa, 1 ficou de fora.",
      },
      {
        answer:
          "Cada linha mostra um apicultor. Entregas sem peso não entram na média. Zefa fez 3 entregas e 1 ainda não foi pesada.",
      },
      {
        answer:
          "Uma linha por apicultor. A média usa apenas as entregas que já passaram pela balança e têm peso. Das três de Zefa, ficou uma de fora.",
      },
      {
        answer:
          "As linhas são pessoas, uma em cada linha: uma linha, uma pessoa. O cálculo não considera entrega que ainda não foi pesada. No caso da Zefa, 1 de 3 entregas está esperando a balança.",
      },
      {
        answer:
          "A tabela mostra um apicultor por linha. Entregas que ainda não foram pesadas não entram na média. Uma das três entregas de Zefa ficou de fora.",
      },
      {
        answer:
          "Cada linha é uma pessoa. A média ignora as entregas ainda não pesadas. No caso da Zefa, 1 de 3 ficou de fora.",
      },
      {
        answer:
          "Cada linha representa um apicultor. A média usa as entregas que já têm peso; as que ainda não foram pesadas ficam de fora. Zefa tem 3 entregas e 1 ficou de fora.",
      },
    ],
    reject: [
      {
        why: "diz que a entrega sem peso entra como zero",
        answer:
          "Cada linha é um apicultor. A entrega que ainda não foi pesada entra na média como zero. Zefa tem 1 de 3 nessa situação.",
      },
      {
        why: "só explica a função",
        answer: "A média foi calculada com avg(quilos), que soma e divide. A de Zefa deu 30,25.",
      },
      {
        why: "não diz quantas ficaram de fora",
        answer:
          "Cada linha é um apicultor. A média considera só as entregas pesadas. Pode mudar depois.",
      },
      {
        why: "não diz o que é uma linha",
        answer: "A média considera só as entregas já pesadas. Uma das três de Zefa ficou de fora.",
      },
    ],
  },
  "a-coluna-sem-pilha": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "culpou o nome, que a chave determina", answer: ["2"] },
      { why: "marcou o agrupamento", answer: ["8"] },
      { why: "marcou os dois", answer: ["2", "3"] },
    ],
  },
  "uma-linha-por-municipio": {
    accept: [
      {
        answer:
          "SELECT uf, municipio, COUNT(DISTINCT apicultor_id) n, SUM(quilos), SUM(CASE WHEN umidade IS NULL THEN 1 ELSE 0 END) FROM tambor GROUP BY municipio, uf HAVING n > 1 ORDER BY quilos DESC",
      },
      {
        answer:
          "WITH r AS (SELECT uf, municipio, COUNT(DISTINCT apicultor_id) AS n, SUM(quilos) AS q, COUNT(*) FILTER (WHERE umidade IS NULL) AS s FROM tambor GROUP BY 1, 2) SELECT * FROM r WHERE n >= 2",
      },
    ],
    reject: [
      {
        why: "conta tambores em vez de gente",
        answer:
          "SELECT uf, municipio, COUNT(*), SUM(quilos), COUNT(*) - COUNT(umidade) FROM tambor GROUP BY uf, municipio HAVING COUNT(*) >= 2",
      },
      { why: "junta os dois Santa Rita", swap: [["GROUP BY uf, municipio", "GROUP BY municipio"]] },
      { why: "conta os medidos", swap: [["COUNT(*) - COUNT(umidade)", "COUNT(umidade)"]] },
      { why: "tambor de peso igual some da soma", swap: [["SUM(quilos)", "SUM(DISTINCT quilos)"]] },
      {
        why: "esqueceu o corte de dois apicultores",
        answer: `${MUNICIPIO} GROUP BY uf, municipio`,
      },
      {
        why: "jogou fora os tambores sem medida antes de somar",
        answer: `${MUNICIPIO} WHERE umidade IS NOT NULL GROUP BY uf, municipio HAVING COUNT(DISTINCT apicultor_id) >= 2`,
      },
      {
        why: "copiou à mão",
        answer: "VALUES ('PB', 'Santa Rita', 2, 870, 1), ('PI', 'Picos', 3, 910, 2)",
      },
    ],
  },
  "o-total-no-pe": {
    accept: [
      { answer: ["filter", "GROUPING", "rollup"] },
      // O teclado do celular começa com maiúscula.
      { answer: ["Filter", "Grouping", "Rollup"] },
    ],
    reject: [
      { why: "trocou o recorte por `HAVING`", answer: ["HAVING", "grouping", "ROLLUP"] },
      { why: "usou `sum` para marcar o total", answer: ["FILTER", "sum", "ROLLUP"] },
      { why: "inverteu as duas últimas", answer: ["FILTER", "ROLLUP", "grouping"] },
    ],
  },
  "cada-lista-no-seu-grao": {
    accept: [
      {
        answer:
          "SELECT id, nome, coalesce((SELECT sum(quilos) FROM colheita c WHERE c.apiario_id = p.id), 0), coalesce((SELECT sum(minutos) FROM inspecao i WHERE i.apiario_id = p.id), 0) FROM apiario p ORDER BY id DESC",
      },
      {
        answer:
          "SELECT p.id, p.nome, sum(t.q) AS quilos, sum(t.m) AS minutos FROM apiario p JOIN (SELECT id AS apiario_id, 0 AS q, 0 AS m FROM apiario UNION ALL SELECT apiario_id, coalesce(quilos, 0), 0 FROM colheita UNION ALL SELECT apiario_id, 0, minutos FROM inspecao) t ON t.apiario_id = p.id GROUP BY p.id, p.nome",
      },
      {
        answer:
          "SELECT p.id, p.nome, coalesce(a.s, 0), coalesce(b.s, 0) FROM apiario p LEFT JOIN (SELECT apiario_id, sum(quilos) s FROM colheita GROUP BY 1) a ON a.apiario_id = p.id LEFT JOIN (SELECT apiario_id, sum(minutos) s FROM inspecao GROUP BY 1) b ON b.apiario_id = p.id",
      },
    ],
    reject: [
      {
        why: "junta as duas listas e só depois soma",
        answer:
          "SELECT p.id, p.nome, coalesce(sum(c.quilos), 0), coalesce(sum(i.minutos), 0) FROM apiario p LEFT JOIN colheita c ON c.apiario_id = p.id LEFT JOIN inspecao i ON i.apiario_id = p.id GROUP BY p.id, p.nome",
      },
      {
        why: "tenta consertar a repetição com `DISTINCT`",
        answer:
          "SELECT p.id, p.nome, coalesce(sum(DISTINCT c.quilos), 0), coalesce(sum(DISTINCT i.minutos), 0) FROM apiario p LEFT JOIN colheita c ON c.apiario_id = p.id LEFT JOIN inspecao i ON i.apiario_id = p.id GROUP BY p.id, p.nome",
      },
      { why: "perde quem não colheu", swap: [["LEFT JOIN mel", "JOIN mel"]] },
      { why: "perde quem não foi inspecionado", swap: [["LEFT JOIN tempo", "JOIN tempo"]] },
      { why: "deixa vazio no lugar do zero", swap: [["COALESCE(mel.quilos, 0)", "mel.quilos"]] },
      {
        why: "copiou à mão",
        answer:
          "VALUES (1, 'Serra', 70, 80), (2, 'Brejo', 15, 25), (3, 'Lajedo', 0, 10), (4, 'Várzea', 12, 0)",
      },
    ],
  },
  "o-resumo-linha-por-linha": {
    accept: [
      {
        answer:
          "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|1|0|0|0\n4|Serra|2|2|2|40\nBrejo|20\nSerra|20\n",
      },
      {
        // Uma linha em branco entre as duas consultas.
        answer:
          "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|1|0|0|0\n4|Serra|2|2|2|40\n\nBrejo|20\nSerra|20",
      },
    ],
    reject: [
      {
        why: "Lajedo com zero linhas",
        answer:
          "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|0|0|0|0\n4|Serra|2|2|2|40\nBrejo|20\nSerra|20",
      },
      {
        why: "aplicou o `WHERE` depois da soma",
        answer:
          "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|1|0|0|0\n4|Serra|2|2|2|40\nBrejo|20\nSerra|50",
      },
      {
        why: "separou os dois Serra na segunda consulta",
        answer: "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|1|0|0|0\n4|Serra|2|2|2|40\nBrejo|20",
      },
    ],
  },
};
