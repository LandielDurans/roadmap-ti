import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-que-falta-pagar": {
    accept: [
      {
        answer:
          "SELECT id, apicultor AS quem, quilos FROM recebimento WHERE NOT pago AND quilos >= 25.0 ORDER BY quilos DESC",
      },
      {
        answer:
          "SELECT r.id, r.apicultor, r.quilos FROM recebimento r WHERE pago = 0 AND NOT quilos < 25",
      },
    ],
    reject: [
      { why: "25 exatos ficou de fora", swap: [[">= 25", "> 25"]] },
      { why: "esqueceu o que já foi pago", swap: [["\n  AND pago = false", ""]] },
      { why: "ligou com `OR`", swap: [["AND pago", "OR pago"]] },
      { why: "trouxe todas as colunas", swap: [["id, apicultor, quilos", "*"]] },
      {
        why: "copiou a resposta à mão",
        answer: "VALUES (2, 'Nonato', 30), (3, 'Maria Alves', 25), (6, 'Dito', 30)",
      },
      {
        why: "escolheu pelo `id`",
        answer: "SELECT id, apicultor, quilos FROM recebimento WHERE id IN (2, 3, 6)",
      },
    ],
  },
  "quem-passa-sem-parenteses": {
    accept: [{ answer: "3\n4\n6\n" }],
    reject: [
      { why: "aplicou o peso aos dois dias", answer: "6" },
      { why: "esqueceu o peso", answer: "3\n4\n5\n6" },
      { why: "trouxe o peso de qualquer dia", answer: "1\n2\n6" },
    ],
  },
  "os-que-sumiram-dos-dois": {
    accept: [{ answer: "5" }],
    reject: [
      { why: "achou que as duas cobrem tudo", answer: "0" },
      { why: "somou as duas", answer: "35" },
      { why: "tirou só uma", answer: "14" },
    ],
  },
  "cobrar-a-medida": {
    accept: [
      {
        answer:
          "SELECT id, apicultor FROM recebimento WHERE (florada = 'angico' OR florada = 'cipó-uva') AND umidade IS NULL ORDER BY id",
      },
      {
        answer:
          "SELECT id, apicultor FROM recebimento WHERE umidade IS NULL AND NOT florada NOT IN ('angico', 'cipó-uva')",
      },
    ],
    reject: [
      {
        why: "tirou só o marmeleiro, e uma florada nova entra",
        answer:
          "SELECT id, apicultor FROM recebimento WHERE umidade IS NULL AND florada <> 'marmeleiro'",
      },
      { why: "`= NULL` não acha nada", swap: [["IS NULL", "= NULL"]] },
      { why: "esqueceu a florada", swap: [["florada IN ('angico', 'cipó-uva')\n  AND ", ""]] },
      {
        why: "sem parênteses, traz angico já medido",
        answer:
          "SELECT id, apicultor FROM recebimento WHERE florada = 'angico' OR florada = 'cipó-uva' AND umidade IS NULL",
      },
      { why: "tratou zero como vazio", swap: [["umidade IS NULL", "coalesce(umidade, 0) = 0"]] },
      { why: "copiou à mão", answer: "VALUES (2, 'Nonato'), (5, 'Maria Alves')" },
    ],
  },
  "os-dois-mais-secos": {
    accept: [
      {
        answer:
          "SELECT id, umidade FROM recebimento WHERE umidade IS NOT NULL ORDER BY umidade ASC, id ASC LIMIT 2 OFFSET 0",
      },
      {
        answer:
          "SELECT id, umidade AS u FROM recebimento WHERE umidade >= 0 ORDER BY u, id LIMIT 2",
      },
    ],
    reject: [
      { why: "deixou os vazios entrarem", swap: [["WHERE umidade IS NOT NULL\n", ""]] },
      {
        why: "só empurrou os vazios para o fim",
        swap: [["WHERE umidade IS NOT NULL\nORDER BY umidade,", "ORDER BY umidade NULLS LAST,"]],
      },
      { why: "sem desempate", swap: [["umidade, id\nLIMIT", "umidade\nLIMIT"]] },
      { why: "do mais úmido para o mais seco", swap: [["BY umidade, id", "BY umidade DESC, id"]] },
      { why: "não cortou", swap: [["\nLIMIT 2", ""]] },
      { why: "copiou à mão", answer: "VALUES (1, 18.2), (6, 19.4)" },
    ],
  },
  "duas-linhas-que-estragam": {
    accept: [{ answer: ["5", "4"] }],
    reject: [
      { why: "viu só o apelido", answer: ["5"] },
      { why: "achou que o apelido também falha na ordem", answer: ["4", "5", "6"] },
      { why: "implicou com os parênteses", answer: ["3", "5"] },
    ],
  },
  "fila-da-analise": {
    accept: [
      {
        answer:
          "SELECT id, apiario, umidade FROM colheita WHERE NOT (colhida_em < '2026-03-01') AND (umidade IS NULL OR NOT umidade <= 20) ORDER BY colhida_em ASC, id ASC LIMIT 3",
      },
      {
        // COALESCE no lugar do IS NULL, e apelido na tabela.
        answer:
          "SELECT c.id, c.apiario AS lugar, c.umidade FROM colheita c WHERE COALESCE(umidade, 999) > 20 AND colhida_em > '2026-02-28' ORDER BY colhida_em, id LIMIT 3 OFFSET 0",
      },
      {
        answer:
          "SELECT * FROM (SELECT id, apiario, umidade FROM colheita WHERE date(colhida_em) >= date('2026-03-01') AND (umidade > 20.0 OR umidade IS NULL) ORDER BY colhida_em, id) LIMIT 3",
      },
    ],
    reject: [
      {
        why: "sem parênteses",
        swap: [["(umidade IS NULL OR umidade > 20)", "umidade IS NULL OR umidade > 20"]],
      },
      { why: "igual a NULL", swap: [["IS NULL", "= NULL"]] },
      {
        why: "esqueceu quem não foi medido",
        swap: [["(umidade IS NULL OR umidade > 20)", "umidade > 20"]],
      },
      { why: "20 exato entrou", swap: [["> 20", ">= 20"]] },
      { why: "deixou o dia 1º de fora", swap: [["colhida_em >=", "colhida_em >"]] },
      {
        why: "parou no fim de março",
        swap: [["colhida_em >= '2026-03-01'", "colhida_em BETWEEN '2026-03-01' AND '2026-03-31'"]],
      },
      {
        why: "só o mês de março, pelo texto",
        swap: [["colhida_em >= '2026-03-01'", "colhida_em LIKE '2026-03%'"]],
      },
      { why: "sem desempate pelo id", swap: [["colhida_em, id", "colhida_em"]] },
      { why: "da mais nova para a mais antiga", swap: [["colhida_em, id", "colhida_em DESC, id"]] },
      { why: "não cortou em três", swap: [["\nLIMIT 3", ""]] },
      {
        why: "tabela copiada à mão",
        answer: "SELECT * FROM (VALUES (2,'Serra',NULL),(5,'Lajedo',20.6),(7,'Serra',22.1))",
      },
    ],
  },
};
