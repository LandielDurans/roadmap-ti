import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "pull-up-do-cabo": {
    accept: [{ answer: { r: 1000 } }, { answer: { r: 1200 } }, { answer: { r: 1600 } }],
    reject: [
      { why: "repete os 2,2 kΩ do exemplo, que valiam para 100 pF", answer: { r: 2200 } },
      { why: "um valor acima do teto: a linha não sobe a tempo", answer: { r: 1800 } },
      { why: "os 10 kΩ de costume sobem devagar demais", answer: { r: 10_000 } },
      { why: "um valor abaixo do piso: pede mais de 3 mA de quem puxa", answer: { r: 910 } },
      { why: "forte demais: sobe rápido e ninguém consegue baixar a linha", answer: { r: 330 } },
    ],
  },
};
