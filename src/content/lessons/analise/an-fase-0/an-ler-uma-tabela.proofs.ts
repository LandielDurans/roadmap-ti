import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

export const proofs: LessonProofs = {
  "o-zero-que-sumiu": {
    accept: [{ answer: ["7", "3", "6"] }],
    reject: [
      { why: "não viu que 70 perdeu um zero", answer: ["3", "6"] },
      { why: "marcou também o 120, que está inteiro", answer: ["3", "5", "6", "7"] },
      { why: "marcou os que têm zero na frente", answer: ["2", "4", "8"] },
    ],
  },
  "quantos-pedidos-mesmo": {
    accept: [{ answer: "51 pedidos" }, { answer: "51,0" }],
    reject: [
      { why: "somou os subtotais junto", answer: "102" },
      { why: "ficou só com a segunda parte", answer: "28" },
    ],
  },
  "da-larga-para-a-comprida": {
    accept: [
      { answer: ["Fevereiro", "40", "ilha", "15", "Março", "duas"] },
      { answer: ["fev", "40", "ILHA", "15", "marco", "2"] },
    ],
    reject: [
      {
        why: "contou abril como uma linha só",
        answer: ["fev", "40", "Ilha", "15", "mar", "1"],
      },
      {
        why: "pegou o número da outra casa",
        answer: ["fev", "9", "Ilha", "28", "mar", "2"],
      },
      {
        why: "pôs a casa no lugar do mês",
        answer: ["Centro", "40", "Ilha", "15", "Ilha", "2"],
      },
    ],
  },
  "presencas-e-pessoas": {
    accept: [
      { answer: formulas("F1: =CONT.VALORES(A2:A7)\nF2: =CONT.VALORES(ÚNICO(B2:B7))") },
      { answer: formulas("f2: =counta(unique(b2:b7))\nf1: = counta( b2:b7 )") },
      { answer: formulas("F1: =CONT.VALORES($B$2:$B$7)\nF2: =COUNTUNIQUE(B2:B7)") },
      { answer: formulas("F1: =CONT.VALORES(B1:B7)-1\nF2: =cont.valores(unico(B2:B7))") },
    ],
    reject: [
      {
        why: "contou presença como pessoa",
        answer: formulas("F1: =CONT.VALORES(B2:B7)\nF2: =CONT.VALORES(B2:B7)"),
      },
      { why: "digitou os números", answer: formulas("F1: 6\nF2: 4") },
      {
        why: "incluiu o cabeçalho",
        answer: formulas("F1: =CONT.VALORES(B1:B7)\nF2: =CONT.VALORES(ÚNICO(B1:B7))"),
      },
      {
        why: "contou tarefas diferentes",
        answer: formulas("F1: =CONT.VALORES(B2:B7)\nF2: =CONT.VALORES(ÚNICO(C2:C7))"),
      },
      {
        why: "esqueceu de contar",
        answer: formulas("F1: =CONT.VALORES(B2:B7)\nF2: =ÚNICO(B2:B7)"),
      },
    ],
  },
  "o-que-e-uma-linha": {
    accept: [
      {
        answer: formulas(
          "F2: =COUNTA(C2:C8)\nF3: =COUNTA(UNIQUE(A2:A8))\nF4: =COUNTA(UNIQUE(B2:B8))",
        ),
      },
      {
        answer: formulas(
          "F2: =CONT.VALORES(A2:A8)\nF3: =COUNTUNIQUE(A2:A8)\nF4: =COUNTUNIQUE(B2:B8)",
        ),
      },
      {
        answer: formulas(
          "f4: = cont.valores( único( $b$2:$b$8 ) )\nf3: = cont.valores( único( a2:a8 ) )\nf2: = cont.valores( b2:b8 )",
        ),
      },
      {
        answer: formulas(
          "F2: =CONT.VALORES(C1:C8)-1\nF3: =CONT.VALORES(ÚNICO(A1:A8))-1\nF4: =CONT.VALORES(ÚNICO(B1:B8))-1",
        ),
      },
    ],
    reject: [
      {
        why: "contou linha como empréstimo e como sócio",
        answer: formulas(
          "F2: =CONT.VALORES(C2:C8)\nF3: =CONT.VALORES(A2:A8)\nF4: =CONT.VALORES(B2:B8)",
        ),
      },
      { why: "contou no olho", answer: formulas("F2: 7\nF3: 4\nF4: 3") },
      {
        why: "usou a coluna do sócio nas duas",
        answer: formulas(
          "F2: =CONT.VALORES(C2:C8)\nF3: =CONT.VALORES(ÚNICO(B2:B8))\nF4: =CONT.VALORES(ÚNICO(B2:B8))",
        ),
      },
      {
        why: "trocou empréstimo e sócio",
        answer: formulas(
          "F2: =CONT.VALORES(C2:C8)\nF3: =CONT.VALORES(ÚNICO(B2:B8))\nF4: =CONT.VALORES(ÚNICO(A2:A8))",
        ),
      },
      {
        why: "incluiu o cabeçalho",
        answer: formulas(
          "F2: =CONT.VALORES(C1:C8)\nF3: =CONT.VALORES(ÚNICO(A1:A8))\nF4: =CONT.VALORES(ÚNICO(B1:B8))",
        ),
      },
      {
        why: "parou uma linha antes do fim",
        answer: formulas(
          "F2: =CONT.VALORES(C2:C7)\nF3: =CONT.VALORES(ÚNICO(A2:A7))\nF4: =CONT.VALORES(ÚNICO(B2:B7))",
        ),
      },
    ],
  },
};
