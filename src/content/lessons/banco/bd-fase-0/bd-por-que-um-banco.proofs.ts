import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-linha-que-ficou-sozinha": {
    accept: [{ answer: ["8", "6"] }],
    reject: [
      { why: "viu só o telefone", answer: ["8"] },
      { why: "achou que as duas Marias deviam concordar", answer: ["6", "7", "8"] },
      { why: "marcou também as linhas que concordam", answer: ["2", "5", "8"] },
    ],
  },
  "juntar-os-dois-finais": {
    accept: [{ answer: "6" }, { answer: "6 entregas" }],
    reject: [
      { why: "colou um arquivo embaixo do outro", answer: "9" },
      { why: "tirou só as linhas idênticas, e a 102 ficou duas vezes", answer: "7" },
      { why: "contou só o que está nos dois", answer: "3" },
      { why: "contou só o maior arquivo", answer: "5" },
    ],
  },
  "um-telefone-em-um-lugar": {
    accept: [
      { answer: "UPDATE apicultor SET telefone = '5550-3333' WHERE id = 1" },
      {
        // Corrige também a planilha antiga.
        answer:
          "UPDATE planilha SET telefone = '5550-3333' WHERE apicultor = 'Zefa'; UPDATE apicultor SET telefone = '5550-3333' WHERE nome = 'Zefa';",
      },
    ],
    reject: [
      { why: "sem `WHERE`, muda todo mundo", swap: [["\nWHERE nome = 'Zefa'", ""]] },
      {
        why: "corrigiu só a planilha",
        answer: "UPDATE planilha SET telefone = '5550-3333' WHERE apicultor = 'Zefa'",
      },
      { why: "trocou o nome e deixou o número velho", swap: [["5550-3333", "5550-1111"]] },
      { why: "trocou o número da pessoa errada", swap: [["'Zefa'", "'Nonato'"]] },
    ],
  },
  "a-entrega-sem-dono": {
    accept: [
      {
        answer:
          "INSERT INTO entrega (quilos, florada, apicultor_id, id) VALUES (12.0, 'angico', 2, 5)",
      },
      {
        answer:
          "INSERT INTO entrega SELECT 5, id, 'angico', 12 FROM apicultor WHERE nome = 'Nonato';",
      },
    ],
    reject: [
      { why: "apontou para Zefa", swap: [["(5, 2,", "(5, 1,"]] },
      {
        why: "cadastrou um apicultor 9 para o erro sumir",
        answer:
          "INSERT INTO apicultor VALUES (9, 'Nonato', '5550-2222'); INSERT INTO entrega VALUES (5, 9, 'angico', 12);",
      },
      {
        why: "desligou a conferência",
        answer: "PRAGMA foreign_keys = OFF; INSERT INTO entrega VALUES (5, 9, 'angico', 12);",
      },
      {
        why: "mudou uma entrega que já existia",
        answer: "UPDATE entrega SET apicultor_id = 2, florada = 'angico', quilos = 12 WHERE id = 4",
      },
    ],
  },
  "a-biblioteca-em-duas-grades": {
    accept: [{ answer: ["5550-8001", "12", "9", "7", "12", "duas", "uma"] }],
    reject: [
      { why: "juntou as duas Iaras", answer: ["5550-8001", "7", "9", "7", "7", "2", "1"] },
      {
        why: "contou as três linhas com o nome Iara",
        answer: ["5550-8001", "12", "9", "7", "12", "3", "1"],
      },
      {
        why: "pôs o telefone da outra Iara",
        answer: ["5550-8003", "12", "9", "7", "12", "2", "1"],
      },
      {
        why: "achou que as tabelas também pedem duas correções",
        answer: ["5550-8001", "12", "9", "7", "12", "2", "2"],
      },
    ],
  },
};
