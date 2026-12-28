import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dez-segundos-de-gaveta": {
    accept: [
      { answer: { r: 47000, c: 0.000047 } },
      { answer: { r: 33000, c: 0.000068 } },
      { answer: { r: 20000, c: 0.0001 } },
    ],
    reject: [
      { why: "esqueceu o 4,6: R × C de 10 s", answer: { r: 100000, c: 0.0001 } },
      { why: "tempo certo com R alto demais", answer: { r: 220000, c: 0.00001 } },
      { why: "rápido demais para o relógio", answer: { r: 10000, c: 0.0001 } },
      { why: "R na faixa e capacitor cerâmico: milissegundos", answer: { r: 22000, c: 1e-7 } },
    ],
  },
  "onde-por-o-limite": {
    accept: [{ answer: "300" }, { answer: "300 mA" }],
    reject: [
      { why: "sem a folga", answer: "240" },
      { why: "contou um LED só", answer: "168,75" },
      { why: "folga só sobre o chip", answer: "270" },
    ],
  },
  "amostras-de-sobra": {
    accept: [{ answer: "174" }, { answer: "173,6" }, { answer: "173" }],
    reject: [
      { why: "esqueceu de dividir por 50", answer: "8681" },
      { why: "dividiu ao contrário", answer: "0,006" },
      { why: "contou por byte, e não por bit", answer: "1736" },
    ],
  },
  "a-lista-antes-de-pagar": {
    accept: [{ answer: ["2", "4", "7", "8"] }],
    reject: [
      { why: "não viu a entrada do analisador", answer: ["2", "4", "7"] },
      { why: "acusou as duas protoboards", answer: ["2", "3", "4", "7", "8"] },
      { why: "acusou o multímetro no lugar da fonte", answer: ["1", "4", "7", "8"] },
    ],
  },
  "de-tras-para-a-frente": {
    accept: [{ answer: "01010011 83 S" }],
    reject: [
      { why: "não inverteu os bits", answer: "11001010 202 Ê" },
      { why: "somou certo e errou a letra", answer: "01010011 83 T" },
      { why: "inverteu dentro de cada grupo de quatro", answer: "00110101 53 5" },
    ],
  },
};
