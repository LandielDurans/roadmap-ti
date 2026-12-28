import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-sorte-de-oito-papeis": {
    accept: [{ answer: "8" }, { answer: "8,1" }],
    reject: [
      { why: "multiplicou por vinte", answer: "3240" },
      { why: "tomou 20 papéis em vez de 1 em 20", answer: "20" },
    ],
  },
  "o-que-ele-faria": {
    accept: [{ answer: ["separe", "aponte", "compare", "conte", "pergunte"] }],
    reject: [
      {
        why: "separar e comparar trocados",
        answer: ["Compare", "Aponte", "Separe", "Conte", "Pergunte"],
      },
    ],
  },
  "tres-a-tres": {
    accept: [{ answer: "3\n3" }],
    reject: [
      { why: "somou as duas listas", answer: "6" },
      { why: "copiou as listas", answer: "[1, 0, 1, 1]\n[1, 1, 0, 1]" },
    ],
  },
  "o-envelope-fechado": {
    accept: [
      {
        answer:
          "CERTOS = {'L': 1, 'K': 3, 'J': 3, 'I': 1, 'H': 1, 'G': 3}\nJEITO = 'Clara'\nACERTO = 'pequena '\nabrir(CERTOS)\n",
      },
    ],
    reject: [
      { why: "deixou uma por contar", swap: [['"L": 1', '"L": None']] },
      { why: "contou o limite que a resposta contradiz", swap: [['"L": 1', '"L": 2']] },
      { why: "triagem não é avisar do mofo", swap: [['"I": 1', '"I": 2']] },
      { why: "descontou pelo tom difícil", swap: [['"G": 3', '"G": 2']] },
      { why: "número entre aspas", swap: [['"H": 1', '"H": "1"']] },
      { why: "um em dezoito tomado por prova", swap: [['ACERTO = "pequena"', 'ACERTO = "clara"']] },
      { why: "não viu a mudança de vocabulário", swap: [['JEITO = "clara"', 'JEITO = "pequena"']] },
    ],
  },
};
