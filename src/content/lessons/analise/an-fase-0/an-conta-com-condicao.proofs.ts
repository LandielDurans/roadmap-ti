import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

const PERIODO = 'A2:A7;">="&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1)';

export const proofs: LessonProofs = {
  "conte-antes-da-maquina": {
    accept: [{ answer: ["Quatro", "uma", "nenhuma"] }],
    reject: [
      { why: "olhou só a escada da Ilha", answer: ["3", "1", "0"] },
      { why: "somou as duas condições em vez de juntá-las", answer: ["4", "4", "5"] },
      { why: "achou que bastava existir plaina", answer: ["4", "1", "1"] },
    ],
  },
  "fora-de-ordem": {
    accept: [{ answer: ["6", "3", "4"] }],
    reject: [
      { why: "não viu o intervalo curto", answer: ["3", "4"] },
      { why: "achou que um par só não basta", answer: ["3", "4", "5", "6"] },
    ],
  },
  "as-saidas-de-marco": {
    accept: [
      {
        answer: formulas(
          'E1: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<="&DATA(2026;3;31))\nE2: =COUNTIFS(B2:B7;"Escada";A2:A7;">"&DATE(2026;2;28);A2:A7;"<"&DATE(2026;4;1))',
        ),
      },
      {
        answer: formulas(
          'E1: =CONT.SES(A2:A7;">=01/03/2026";A2:A7;"<=31/03/2026")\nE2: =CONT.SES(A2:A7;">=1/3/2026";A2:A7;"<1/4/2026";B2:B7;"escada")',
        ),
      },
      {
        answer: formulas(
          `e1: =cont.se(a2:a7;">="&data(2026;3;1))-cont.se(a2:a7;">="&data(2026;4;1))\ne2: = cont.ses( ${PERIODO} ; $B$2:$B$7 ; "escada" )`,
        ),
      },
    ],
    reject: [
      {
        why: "tirou um do total",
        answer: formulas(
          `E1: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1))\nE2: =E1-1`,
        ),
      },
      {
        why: "descontou a plaina de qualquer mês",
        answer: formulas(
          `E1: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1))\nE2: =E1-CONT.SE(B2:B7;"plaina")`,
        ),
      },
      {
        why: "deixou o dia 1º de fora",
        answer: formulas(
          `E1: =CONT.SES(A2:A7;">"&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1))\nE2: =CONT.SES(${PERIODO};B2:B7;"escada")`,
        ),
      },
      {
        why: "parou no dia 30",
        answer: formulas(
          'E1: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<="&DATA(2026;3;30))\nE2: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<="&DATA(2026;3;30);B2:B7;"escada")',
        ),
      },
      {
        why: "incluiu 1º de abril",
        answer: formulas(
          `E1: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<="&DATA(2026;4;1))\nE2: =CONT.SES(${PERIODO};B2:B7;"escada")`,
        ),
      },
      {
        why: "contou escada de qualquer mês",
        answer: formulas(`E1: =CONT.SES(${PERIODO})\nE2: =CONT.SE(B2:B7;"escada")`),
      },
      { why: "contou no olho", answer: formulas("E1: 3\nE2: 2") },
      {
        why: "esqueceu a segunda condição do período",
        answer: formulas(
          'E1: =CONT.SE(A2:A7;">="&DATA(2026;3;1))\nE2: =CONT.SES(A2:A7;">="&DATA(2026;3;1);B2:B7;"escada")',
        ),
      },
    ],
  },
  "o-numero-que-a-soma-pulou": {
    accept: [{ answer: "21 dias" }],
    reject: [
      { why: "deu a soma certa", answer: "52" },
      { why: "deu o menor deles", answer: "3" },
    ],
  },
  "a-conta-que-fecha": {
    accept: [
      {
        answer: formulas(
          "D2 até D6: =CONT.SE(A$2:A$10;C2)\nD7: =CONT.VALORES(A2:A10)-(D2+D3+D4+D5+D6)\nD8: =A4",
        ),
      },
      {
        answer: formulas(
          'D2: =CONT.SE(A2:A10;"Centro")\nD3: =CONT.SE(A2:A10;"Barra")\nD4: =CONT.SE(A2:A10;"Mirante")\nD5: =CONT.SE(A2:A10;"Ilha")\nD6: =CONT.SE(A2:A10;"Serra")\nD7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)\nD8: "iha"',
        ),
      },
      {
        answer: formulas(
          "d8: IHA\nd7: =counta($a$2:$a$10)-sum(d2:d6)\nd2:d6 =countif($a$2:$a$10;$c2)",
        ),
      },
      {
        answer: formulas(
          "D2 até D6: =CONT.SES($A$2:$A$10;C2)\nD7: =CONT.VALORES(A1:A10)-1-SOMA(D2:D6)\nD8: Iha",
        ),
      },
    ],
    reject: [
      {
        why: "digitou o total de linhas",
        answer: formulas(`D2 até D6: =CONT.SE($A$2:$A$10;C2)\nD7: =9-SOMA(D2:D6)\nD8: Iha`),
      },
      {
        why: "deixou o intervalo andar",
        answer: formulas(
          "D2 até D6: =CONT.SE(A2:A10;C2)\nD7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)\nD8: Iha",
        ),
      },
      {
        why: "prendeu também o critério",
        answer: formulas(
          "D2 até D6: =CONT.SE($A$2:$A$10;$C$2)\nD7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)\nD8: Iha",
        ),
      },
      {
        why: "digitou a diferença",
        answer: formulas("D2 até D6: =CONT.SE($A$2:$A$10;C2)\nD7: 1\nD8: Iha"),
      },
      {
        why: "digitou o total de linhas e contou o cabeçalho",
        answer: formulas(
          "D2 até D6: =CONT.SE($A$2:$A$10;C2)\nD7: =CONT.VALORES(A1:A10)-SOMA(D2:D6)\nD8: Iha",
        ),
      },
      {
        why: "apontou a casa que tem zero",
        answer: formulas(
          "D2 até D6: =CONT.SE($A$2:$A$10;C2)\nD7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)\nD8: Serra",
        ),
      },
      {
        why: "usou curinga para o nome torto caber",
        answer: formulas(
          'D2 até D6: =CONT.SE($A$2:$A$10;ESQUERDA(C2;1)&"*")\nD7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)\nD8: Iha',
        ),
      },
    ],
  },
  "so-a-casa-da-barra": {
    accept: [
      {
        answer: formulas(
          'G2: =CONT.SES(A2:A9;"Barra";B2:B9;">=8")\nG3: =SOMASES(C2:C9;B2:B9;">=8";A2:A9;"barra")\nG4: =CONT.SE(B2:B9;"")',
        ),
      },
      {
        answer: formulas(
          'g4: =countblank(b2:b9)\ng3: =sumifs(c2:c9;a2:a9;"Barra";b2:b9;">7")\ng2: =countifs(a2:a9;"Barra";b2:b9;">7")',
        ),
      },
      {
        answer: formulas(
          'G2: =CONT.SES($A$2:$A$9;"Barra";$B$2:$B$9;"> 7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">"&7)\nG4: =CONT.VALORES(A2:A9)-CONT.NÚM(B2:B9)',
        ),
      },
      {
        answer: formulas(
          'G2: =CONT.SE(A2:A9;"Barra")-CONT.SES(A2:A9;"Barra";B2:B9;"<=7")-CONT.SES(A2:A9;"Barra";B2:B9;"")\nG3: =SOMASE(A2:A9;"Barra";C2:C9)-SOMASES(C2:C9;A2:A9;"Barra";B2:B9;"<=7")\nG4: =CONTAR.VAZIO(B2:B9)',
        ),
      },
    ],
    reject: [
      {
        why: "digitou os que estão fora",
        answer: formulas(
          `G2: =CONT.SES(A2:A9;"Barra";B2:B9;">7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">7")\nG4: 2`,
        ),
      },
      {
        why: "olhou o vazio da coluna da multa",
        answer: formulas(
          `G2: =CONT.SES(A2:A9;"Barra";B2:B9;">7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">7")\nG4: =CONTAR.VAZIO(C2:C9)`,
        ),
      },
      {
        why: "contou o sétimo dia como atraso",
        answer: formulas(
          'G2: =CONT.SES(A2:A9;"Barra";B2:B9;">=7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">=7")\nG4: =CONTAR.VAZIO(B2:B9)',
        ),
      },
      {
        why: "o asterisco trouxe Barra do Sul",
        answer: formulas(
          'G2: =CONT.SES(A2:A9;"Barra*";B2:B9;">7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra*";B2:B9;">7")\nG4: =CONTAR.VAZIO(B2:B9)',
        ),
      },
      {
        why: "somou a multa sem olhar o prazo",
        answer: formulas(
          'G2: =CONT.SES(A2:A9;"Barra";B2:B9;">7")\nG3: =SOMASE(A2:A9;"Barra";C2:C9)\nG4: =CONTAR.VAZIO(B2:B9)',
        ),
      },
      {
        why: "procurou zero no lugar de vazio",
        answer: formulas(
          'G2: =CONT.SES(A2:A9;"Barra";B2:B9;">7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">7")\nG4: =CONT.SE(B2:B9;0)',
        ),
      },
      {
        why: "usou a ordem de `SOMASE` em `SOMASES`",
        answer: formulas(
          'G2: =CONT.SES(A2:A9;"Barra";B2:B9;">7")\nG3: =SOMASES(A2:A9;"Barra";B2:B9;">7";C2:C9)\nG4: =CONTAR.VAZIO(B2:B9)',
        ),
      },
      {
        why: "contou os atrasos de todas as casas",
        answer: formulas(
          'G2: =CONT.SE(B2:B9;">7")\nG3: =SOMASE(B2:B9;">7";C2:C9)\nG4: =CONTAR.VAZIO(B2:B9)',
        ),
      },
      { why: "digitou os resultados", answer: formulas("G2: 2\nG3: 13,5\nG4: 2") },
    ],
  },
};
