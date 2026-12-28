import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

export const proofs: LessonProofs = {
  "tres-roupas": {
    accept: [
      { answer: ["25", "quatro", "0.05", "vinte", "30", "Três"] },
      { answer: ["25,0", "4", "0,05", "20", "30,0", "3"] },
    ],
    reject: [
      { why: "perdeu um zero", answer: ["25", "4", "0,5", "20", "30", "3"] },
      { why: "não multiplicou por 100", answer: ["0,25", "4", "0,05", "20", "0,3", "3"] },
      { why: "repetiu a parte no lugar do total", answer: ["25", "7", "0,05", "6", "30", "9"] },
    ],
  },
  "os-carrinhos-do-centro": {
    accept: [{ answer: "30%" }, { answer: "30,0" }],
    reject: [
      { why: "deu a diferença", answer: "15" },
      { why: "dividiu pelo mês novo", answer: "23" },
      { why: "deu a razão entre os meses", answer: "130" },
    ],
  },
  "frases-de-jornal": {
    accept: [{ answer: ["5", "2"] }],
    reject: [
      { why: "achou que 50% não cabe", answer: ["2", "3"] },
      { why: "não viu a troca de pedido por sócio", answer: ["2"] },
      { why: "acusou os pontos", answer: ["1", "5"] },
    ],
  },
  "sobe-e-desce": {
    accept: [{ answer: "198 empréstimos" }],
    reject: [
      { why: "achou que volta ao começo", answer: "200" },
      { why: "parou em fevereiro", answer: "220" },
      { why: "tirou 10% de janeiro duas vezes", answer: "180" },
    ],
  },
  "a-parte-da-rede": {
    accept: [
      { answer: formulas("D2 até D4: =B2/C2\nD5: =(B2+B3+B4)/(C2+C3+C4)") },
      { answer: formulas("D2 até D4: =B2/C2*100\nD5: =SOMA(B2:B4)/SOMA(C2:C4)*100") },
      { answer: formulas("d5: =100*sum(b2:b4)/sum(c2:c4)\nd2:d4 =100*b2/c2") },
      { answer: formulas("B5: =SOMA(B2:B4)\nC5: =SOMA(C2:C4)\nD2 até D5: =B2/C2") },
      {
        answer: formulas("D2 até D4: =B2/C2\nD5: =SOMARPRODUTO(D2:D4;C2:C4)/SOMA(C2:C4)"),
      },
    ],
    reject: [
      {
        why: "fez a média das porcentagens",
        answer: formulas("D2 até D4: =B2/C2\nD5: =MÉDIA(D2:D4)"),
      },
      { why: "somou as porcentagens", answer: formulas("D2 até D4: =B2/C2\nD5: =SOMA(D2:D4)") },
      { why: "digitou o resultado", answer: formulas("D2 até D4: =B2/C2\nD5: 0,12") },
      {
        why: "usou fração numas e por cento na outra",
        answer: formulas("D2 até D4: =B2/C2\nD5: =100*SOMA(B2:B4)/SOMA(C2:C4)"),
      },
      {
        why: "esqueceu uma casa",
        answer: formulas("D2 até D4: =B2/C2\nD5: =SOMA(B2:B3)/SOMA(C2:C3)"),
      },
      {
        why: "esqueceu os parênteses",
        answer: formulas("D2 até D4: =B2/C2\nD5: =B2+B3+B4/C2+C3+C4"),
      },
    ],
  },
  "arredonde-so-no-fim": {
    accept: [
      { answer: formulas("B5: =B2/B3\nB6: =ROUND(B2/B3*B4;0)") },
      { answer: formulas("b6: = arred( b4*b5 ; 0 )\nb5: = b2 / b3") },
      { answer: formulas("B5: =B2/B3*100\nB6: =ARRED(B5/100*B4;0)") },
      { answer: formulas("B5: =B2/B3\nB6: =ARRED(B5*B4)") },
    ],
    reject: [
      {
        why: "continuou cortando a parte",
        answer: formulas("B5: =ARRED(B2/B3;2)\nB6: =ARRED(B5*B4;0)"),
      },
      {
        why: "cortou a parte com mais casas",
        answer: formulas("B5: =ARRED(B2/B3;4)\nB6: =ARRED(B5*B4;0)"),
      },
      { why: "não arredondou no fim", answer: formulas("B5: =B2/B3\nB6: =B5*B4") },
      { why: "digitou 200", answer: formulas("B5: =B2/B3\nB6: 200") },
      { why: "pôs os 600 na fórmula", answer: formulas("B5: =B2/B3\nB6: =ARRED(B5*600;0)") },
    ],
  },
  "oito-para-dez": {
    accept: [
      { answer: formulas(`D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(D3-D2)/D2\nB7: =(D2-D3)/D3`) },
      {
        answer: formulas(
          `D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(D3-D2)/D2*100\nB7: =(D2/D3-1)*100`,
        ),
      },
      {
        answer: formulas("D2: =B2/C2\nD3: =B3/C3\nB5: =D3*100-D2*100\nB6: =D3/D2-1\nB7: =1-D2/D3"),
      },
      { answer: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)/1%\nB6: =D3/D2-100%\nB7: =(D3-D2)/D3") },
      {
        answer: formulas(
          "D2 até D3: =100*B2/C2\nB5: =D3-D2\nB6: =(D3-D2)/D2*100\nB7: =(D3-D2)/D3*100",
        ),
      },
      {
        answer: formulas(
          "D2 até D3: =ARRED(B2/C2;4)\nB5: =ARRED((D3-D2)*100;1)\nB6: =(D3-D2)/D2\nB7: =B5/100/D3",
        ),
      },
    ],
    reject: [
      {
        why: "queda negativa com a base errada",
        answer: formulas(`D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(D3-D2)/D2\nB7: =(D2-D3)/D2`),
      },
      {
        why: "deixou os pontos como 0,02",
        answer: formulas("D2 até D3: =B2/C2\nB5: =D3-D2\nB6: =(D3-D2)/D2\nB7: =(D3-D2)/D3"),
      },
      {
        why: "trocou ponto e por cento",
        answer: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)/D2*100\nB6: =D3-D2\nB7: =(D3-D2)/D3"),
      },
      {
        why: "achou que a queda é igual à subida",
        answer: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(D3-D2)/D2\nB7: =B6"),
      },
      {
        why: "usou a quantidade de atrasos",
        answer: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(B3-B2)/B2\nB7: =(B3-B2)/B3"),
      },
      {
        why: "trocou as bases",
        answer: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(D3-D2)/D3\nB7: =(D3-D2)/D2"),
      },
      {
        why: "esqueceu os parênteses",
        answer: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =D3-D2/D2\nB7: =D3-D2/D3"),
      },
      { why: "digitou tudo", answer: formulas("D2 até D3: =B2/C2\nB5: 2\nB6: 0,25\nB7: 0,2") },
    ],
  },
};
