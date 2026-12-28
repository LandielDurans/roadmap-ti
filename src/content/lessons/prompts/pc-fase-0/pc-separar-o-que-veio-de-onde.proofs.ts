import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "origem-e-ordem": {
    accept: [
      // Minúsculas e uma linha só.
      {
        answer:
          'ORIGEM = {1: "m", 2: "c", 3: "m", 4: "f", 5: "c", 6: "o", 7: "f", 8: " O"}\nORDEM = (4, 7, 5)\nmarcar(ORIGEM, ORDEM)\n',
      },
    ],
    reject: [
      { why: "a conta certa foi marcada como de fora", swap: [['2: "C"', '2: "F"']] },
      { why: "outras palavras, mesma informação: é do edital", swap: [['3: "M"', '3: "F"']] },
      { why: "a lei foi aceita como se estivesse no edital", swap: [['4: "F"', '4: "M"']] },
      { why: "a conta errada continua sendo conta", swap: [['5: "C"', '5: "F"']] },
      { why: "os visitantes do ano passado não estão no edital", swap: [['7: "F"', '7: "M"']] },
      { why: "conselho não é fato de fora", swap: [['6: "O"', '6: "F"']] },
      { why: "uma frase ficou sem marca", swap: [['8: "O"', '8: "?"']] },
      {
        why: "tudo com a mesma marca",
        answer: 'ORIGEM = {n: "F" for n in range(1, 9)}\nORDEM = [4, 7, 5]\n',
      },
      { why: "começou pela data, que está no edital", swap: [["[4, 7, 5]", "[1, 4, 7]"]] },
      { why: "pôs na lista a conta que fecha", swap: [["[4, 7, 5]", "[4, 7, 2]"]] },
      { why: "as três certas fora da sequência pedida", swap: [["[4, 7, 5]", "[5, 7, 4]"]] },
      { why: "mais de três", swap: [["[4, 7, 5]", "[4, 7, 5, 1]"]] },
    ],
  },
  "quantas-fichas-bastam": {
    accept: [{ answer: 'PLANO = {"quais": "sorteadas", "quantas": 59}\nconferir(PLANO)\n' }],
    reject: [
      { why: "58 ainda deixa mais de 5%", swap: [["59", "58"]] },
      { why: "60 serve, mas não é o menor", swap: [["59", "60"]] },
      { why: "conferiu tudo", swap: [["59", "400"]] },
      { why: "as 59 primeiras não acham nada", swap: [['"sorteadas"', '"as primeiras"']] },
      { why: "número entre aspas", swap: [["59", '"59"']] },
    ],
  },
  "antes-de-ir-para-o-folheto": {
    accept: [{ answer: ["17", "15", "13", "12", "10"] }],
    reject: [
      { why: "só o que veio de fora, sem os deslizes", answer: ["15", "17"] },
      { why: "só os deslizes, sem o que veio de fora", answer: ["10", "12", "13"] },
      { why: "a conclusão direta do limite passa", answer: ["10", "11", "12", "13", "15", "17"] },
      { why: "a conta que fecha passa", answer: ["10", "12", "13", "15", "16", "17"] },
    ],
  },
};
