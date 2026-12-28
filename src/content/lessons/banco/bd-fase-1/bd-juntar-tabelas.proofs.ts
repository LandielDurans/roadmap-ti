import type { LessonProofs } from "../../proofs";

const PARES =
  "SELECT a.nome, b.nome, ABS(a.km - b.km) FROM apiario a JOIN apiario b ON b.estrada = a.estrada";

export const proofs: LessonProofs = {
  "a-lista-do-caminhao": {
    accept: [
      {
        answer:
          "SELECT entrega.id, nome, municipio FROM apicultor JOIN entrega ON apicultor_id = apicultor.id AND quilos >= 20 ORDER BY quilos DESC",
      },
      {
        answer:
          "SELECT e.id, a.nome AS quem, a.municipio FROM entrega e, apicultor a WHERE e.apicultor_id = a.id AND NOT e.quilos < 20",
      },
      {
        answer:
          "SELECT e.id, a.nome, a.municipio FROM entrega e LEFT JOIN apicultor a ON a.id = e.apicultor_id WHERE e.quilos >= 20 AND a.id IS NOT NULL",
      },
    ],
    reject: [
      { why: "casou o `id` da entrega com o da pessoa", swap: [["e.apicultor_id", "e.id"]] },
      { why: "20 exatos ficou de fora", swap: [[">= 20", "> 20"]] },
      { why: "esqueceu o peso", swap: [["\nWHERE e.quilos >= 20", ""]] },
      { why: "manteve a entrega sem dono", swap: [["JOIN", "LEFT JOIN"]] },
      { why: "esqueceu a condição de par", swap: [[" ON a.id = e.apicultor_id", ""]] },
      { why: "mostrou o `id` da pessoa", swap: [["SELECT e.id", "SELECT a.id"]] },
      {
        why: "copiou à mão",
        answer:
          "VALUES (1, 'Zefa', 'Picos'), (2, 'Nonato', 'Oeiras'), (4, 'Maria Alves', 'Picos'), (6, 'Maria Alves', 'Crato')",
      },
    ],
  },
  "todos-de-cada-lado": {
    accept: [{ answer: "7" }],
    reject: [
      { why: "contou só os pares", answer: "5" },
      { why: "esqueceu um dos lados", answer: "6" },
      { why: "somou os tamanhos", answer: "9" },
      { why: "multiplicou os tamanhos", answer: "18" },
    ],
  },
  "quem-nao-trouxe-angico": {
    accept: [
      {
        answer:
          "SELECT id, nome FROM apicultor a WHERE NOT EXISTS (SELECT 1 FROM entrega e WHERE e.apicultor_id = a.id AND e.florada = 'angico') ORDER BY nome",
      },
      {
        answer:
          "SELECT id, nome FROM apicultor WHERE id NOT IN (SELECT apicultor_id FROM entrega WHERE florada = 'angico' AND apicultor_id IS NOT NULL)",
      },
    ],
    reject: [
      {
        why: "trouxe quem entregou outra florada, mesmo tendo trazido angico",
        answer:
          "SELECT DISTINCT a.id, a.nome FROM apicultor a LEFT JOIN entrega e ON e.apicultor_id = a.id WHERE e.florada <> 'angico'",
      },
      { why: "achou só quem nunca entregou nada", swap: [[" AND e.florada = 'angico'", ""]] },
      { why: "junção comum não mantém ninguém sem par", swap: [["LEFT JOIN", "JOIN"]] },
      {
        why: "a florada no `WHERE` derruba os vazios",
        swap: [
          [" AND e.florada = 'angico'", ""],
          ["WHERE e.id IS NULL", "WHERE e.id IS NULL AND e.florada = 'angico'"],
        ],
      },
      { why: "copiou à mão", answer: "VALUES (2, 'Nonato'), (4, 'Maria Alves'), (5, 'Dito')" },
    ],
  },
  "todos-de-picos": {
    accept: [{ answer: ["6", "4"] }],
    reject: [
      { why: "viu só o filtro", answer: ["6"] },
      { why: "culpou o município, que está no lugar certo", answer: ["4", "5"] },
      { why: "marcou também o município", answer: ["4", "5", "6"] },
    ],
  },
  "vizinhos-demais": {
    accept: [
      {
        // WHERE em vez de ON, e o par ordenado com CASE.
        answer:
          "SELECT CASE WHEN a.nome < b.nome THEN a.nome ELSE b.nome END, CASE WHEN a.nome < b.nome THEN b.nome ELSE a.nome END, ABS(b.km - a.km) FROM apiario a, apiario b WHERE a.estrada = b.estrada AND a.id < b.id AND ABS(a.km - b.km) < 3",
      },
      {
        answer:
          "SELECT MIN(a.nome, b.nome), MAX(a.nome, b.nome), MAX(a.km, b.km) - MIN(a.km, b.km) FROM apiario a JOIN apiario b USING (estrada) WHERE a.id > b.id AND a.km - b.km < 3 AND b.km - a.km < 3",
      },
      { answer: `${PARES} AND b.nome > a.nome AND NOT ABS(a.km - b.km) >= 3 ORDER BY 3` },
    ],
    reject: [
      {
        why: "par nos dois sentidos",
        answer: `${PARES} AND a.id <> b.id WHERE ABS(a.km - b.km) < 3`,
      },
      {
        why: "juntou apiário sem estrada",
        swap: [["b.estrada = a.estrada", "b.estrada IS a.estrada"]],
      },
      { why: "3 km exatos entraram", swap: [["< 3", "<= 3"]] },
      { why: "usou a distância que viu na tabela", swap: [["< 3", "<= 2.5"]] },
      {
        why: "esqueceu a estrada",
        answer:
          "SELECT a.nome, b.nome, ABS(a.km - b.km) FROM apiario a JOIN apiario b ON a.nome < b.nome WHERE ABS(a.km - b.km) < 3 AND a.estrada IS NOT NULL AND b.estrada IS NOT NULL",
      },
      {
        why: "pôs na frente quem foi cadastrado antes",
        swap: [["a.nome < b.nome", "a.id < b.id"]],
      },
      {
        why: "distância com sinal",
        swap: [["SELECT a.nome, b.nome, ABS(a.km - b.km)", "SELECT a.nome, b.nome, a.km - b.km"]],
      },
      { why: "sem limite de distância", swap: [["\nWHERE ABS(a.km - b.km) < 3", ""]] },
    ],
  },
  "tres-contagens-seguidas": {
    accept: [{ answer: "7\n6\n10\n" }],
    reject: [
      { why: "achou que o `LEFT JOIN` mantém o total", answer: "7\n6\n7" },
      { why: "manteve a entrega sem dono na junção comum", answer: "7\n7\n10" },
      { why: "somou os tamanhos", answer: "7\n12\n10" },
    ],
  },
  "diga-antes-de-rodar": {
    accept: [{ answer: ["5", "6", "7", "5", "3", "6", "3", "24"] }],
    reject: [
      {
        why: "tratou `ON` e `WHERE` como iguais",
        answer: ["5", "6", "7", "3", "3", "6", "3", "24"],
      },
      {
        why: "esqueceu quem não tem par",
        answer: ["5", "5", "5", "5", "3", "5", "3", "24"],
      },
      {
        why: "contou cada dupla duas vezes",
        answer: ["5", "6", "7", "5", "3", "6", "6", "24"],
      },
      { why: "somou em vez de multiplicar", answer: ["5", "6", "7", "5", "3", "6", "3", "10"] },
    ],
  },
};
