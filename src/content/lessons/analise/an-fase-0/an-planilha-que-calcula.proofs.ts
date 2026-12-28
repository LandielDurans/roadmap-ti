import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

export const proofs: LessonProofs = {
  "siga-os-enderecos": {
    accept: [{ answer: "7,0" }],
    reject: [
      { why: "fez a subtração antes", answer: "55" },
      { why: "trocou linha por coluna", answer: "2" },
    ],
  },
  "uma-formula-para-todas": {
    accept: [
      { answer: formulas("d2 ate d5: = c2 * b2") },
      { answer: formulas("D2:D5 =B2*C2") },
      { answer: formulas("D2: =B2*C2\nD3: =B3*C3\nD4: =B4*C4\nD5: =B5*C5") },
      { answer: formulas("D2 até D5: =$B2*$C2") },
      { answer: formulas("D2 até D5: =MULT(B2;C2)") },
    ],
    reject: [
      { why: "somou", answer: formulas("D2 até D5: =B2+C2") },
      { why: "prendeu a primeira parede", answer: formulas("D2 até D5: =$B$2*$C$2") },
      {
        why: "escreveu as medidas",
        answer: formulas("D2: =6*2,5\nD3: =4*2,5\nD4: =8*3\nD5: =10*1,5"),
      },
      { why: "fez só a primeira", answer: formulas("D2: =B2*C2") },
      { why: "esqueceu o sinal de igual", answer: formulas("D2 até D5: B2*C2") },
    ],
  },
  "o-que-chega-la-embaixo": {
    accept: [{ answer: ["=b5+c5", "= B5*$H$1", "=C5/C$9", "=$b2*d$1"] }],
    reject: [
      { why: "andou uma linha só", answer: ["=B3+C3", "=B3*$H$1", "=C3/C$9", "=$B2*D$1"] },
      {
        why: "fez andar o que estava preso",
        answer: ["=B5+C5", "=B5*$H$4", "=C5/C$9", "=$B2*D$1"],
      },
      {
        why: "desceu na que foi para o lado",
        answer: ["=B5+C5", "=B5*$H$1", "=C5/C$9", "=$B3*C$1"],
      },
      { why: "deixou o total andar", answer: ["=B5+C5", "=B5*$H$1", "=C5/C$12", "=$B2*D$1"] },
    ],
  },
  "duas-que-nao-acompanham": {
    accept: [{ answer: ["5", "3"] }],
    reject: [
      { why: "achou só o número escondido", answer: ["3"] },
      { why: "acusou a ordem trocada", answer: ["3", "4", "5"] },
      { why: "acusou o cifrão só na linha", answer: ["2", "3", "5"] },
    ],
  },
  "o-resumo-da-semana": {
    accept: [
      {
        answer: formulas(
          `F1: =MÉDIA(B2;B3;B4;B5;B6)\nF2: =MÁXIMO(B2;B3;B4;B5;B6)\nF4: =SE(F2>F3;"ligar";"esperar")`,
        ),
      },
      {
        answer: formulas('F1: =AVERAGE(B2:B6)\nF2: =MAX(B2:B6)\nF4: =IF(F2<=F3;"esperar";"ligar")'),
      },
      {
        answer: formulas(
          'f4: = se( máximo(b2:b6) > $f$3 ; "Ligar" ; "Esperar" )\nf1: = média( b2:b6 )\nf2: = maximo( b2:b6 )',
        ),
      },
      {
        answer: formulas(
          'F1: =SOMA(B2:B6)/CONT.NÚM(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F3>=F2;"esperar";"ligar")',
        ),
      },
      {
        answer: formulas(
          'F1: =SOMA(B2:B6)/CONT.VALORES(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>F3;"ligar";"esperar")',
        ),
      },
    ],
    reject: [
      {
        why: "dividiu pelas cinco linhas",
        answer: formulas(
          'F1: =SOMA(B2:B6)/5\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>F3;"ligar";"esperar")',
        ),
      },
      {
        why: "contou o limite exato como passado",
        answer: formulas(
          'F1: =MÉDIA(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>=F3;"ligar";"esperar")',
        ),
      },
      {
        why: "deixou o 10 dentro da fórmula",
        answer: formulas('F1: =MÉDIA(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>10;"ligar";"esperar")'),
      },
      {
        why: "trocou as respostas",
        answer: formulas('F1: =MÉDIA(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>F3;"esperar";"ligar")'),
      },
      { why: "digitou tudo", answer: formulas("F1: 6\nF2: 11\nF4: ligar") },
      {
        why: "esqueceu as aspas",
        answer: formulas("F1: =MÉDIA(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>F3;ligar;esperar)"),
      },
    ],
  },
  "do-tutorial-para-a-planilha": {
    accept: [{ answer: ["arred", ";", "media", "se", "1,5", ";"] }],
    reject: [
      { why: "deixou os nomes em inglês", answer: ["ROUND", ";", "AVERAGE", "IF", "1,5", ";"] },
      { why: "deixou o ponto decimal", answer: ["ARRED", ";", "MÉDIA", "SE", "1.5", ";"] },
      {
        why: "deixou a vírgula entre os argumentos",
        answer: ["ARRED", ",", "MÉDIA", "SE", "1,5", ","],
      },
    ],
  },
  "o-cifrao-que-prende": {
    accept: [
      { answer: formulas("C2 até C6: =B2*F$1\nC7: =SOMA(C2:C6)") },
      { answer: formulas("C2 até C6: =$F$1*B2\nC7: =C2+C3+C4+C5+C6") },
      {
        answer: formulas(
          "C2: =B2*F1\nC3: =B3*F1\nC4: =B4*F1\nC5: =B5*F1\nC6: =B6*F1\nC7: =SOMA(C2:C6)",
        ),
      },
      { answer: formulas("c7: =sum(c2:c6)\nc2:c6 = $b2 * $f$1") },
      { answer: formulas("C2 até C6: =B2*$F$1\nC7: =SOMA(B2:B6)*F1") },
    ],
    reject: [
      { why: "não prendeu", answer: formulas("C2 até C6: =B2*F1\nC7: =SOMA(C2:C6)") },
      {
        why: "prendeu só a coluna",
        answer: formulas("C2 até C6: =B2*$F1\nC7: =SOMA(C2:C6)"),
      },
      { why: "pôs o valor na fórmula", answer: formulas("C2 até C6: =B2*1,5\nC7: =SOMA(C2:C6)") },
      { why: "digitou o total", answer: formulas("C2 até C6: =B2*$F$1\nC7: 30") },
      {
        why: "somou até a penúltima linha",
        answer: formulas("C2 até C6: =B2*$F$1\nC7: =SOMA(C2:C5)"),
      },
      {
        why: "somou a partir da segunda",
        answer: formulas("C2 até C6: =B2*$F$1\nC7: =SOMA(C3:C6)"),
      },
      {
        why: "prendeu também os dias",
        answer: formulas("C2 até C6: =$B$2*$F$1\nC7: =SOMA(C2:C6)"),
      },
      { why: "somou os dias", answer: formulas("C2 até C6: =B2*$F$1\nC7: =SOMA(B2:B6)") },
    ],
  },
};
