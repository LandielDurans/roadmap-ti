import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

const CONTA = '\nC8: =CONT.SE(C2:C6;"sem cadastro")';

export const proofs: LessonProofs = {
  "o-codigo-que-se-repete": {
    accept: [
      { answer: formulas("D2 até D7: =CONT.SE(A$2:A$7;A2)") },
      { answer: formulas("D2:D7 =COUNTIF(A:A;A2)") },
      { answer: formulas("D2 até D7: =CONT.SES($A$2:$A$7;$A2)") },
      { answer: formulas("D2 até D7: =CONT.SE(Sócios!$A$2:$A$7;Sócios!A2)") },
    ],
    reject: [
      { why: "contou o nome", answer: formulas("D2 até D7: =CONT.SE($B$2:$B$7;B2)") },
      { why: "prendeu também o código", answer: formulas("D2 até D7: =CONT.SE($A$2:$A$7;$A$2)") },
      {
        why: "digitou",
        answer: formulas("D2: 1\nD3: 2\nD4: 1\nD5: 1\nD6: 1\nD7: 2"),
      },
      {
        why: "conta só para a frente",
        answer: formulas("D2 até D7: =CONT.SE(A2:A$7;A2)"),
      },
    ],
  },
  "a-faixa-que-andou": {
    accept: [{ answer: ["6", "4"] }],
    reject: [
      { why: "marcou tudo depois da primeira", answer: ["3", "4", "5", "6"] },
      { why: "viu só a primeira que falha", answer: ["4"] },
    ],
  },
  "quem-a-faixa-nao-ve": {
    accept: [{ answer: "12 sócios" }],
    reject: [
      { why: "esqueceu o cabeçalho", answer: "11" },
      { why: "contou uma linha a mais", answer: "13" },
    ],
  },
  "codigo-com-espaco": {
    accept: [
      {
        answer: formulas(
          'C2 até C5: =SEERRO(PROCV(ARRUMAR(B2);Sócios!$A$2:$C$5;2;FALSO);"não cadastrado")',
        ),
      },
      {
        answer: formulas(
          'C2 até C5: =SEERRO(ÍNDICE(Sócios!$B$2:$B$5;CORRESP(ARRUMAR(B2);Sócios!$A$2:$A$5;0));"não cadastrado")',
        ),
      },
      {
        answer: formulas(
          'C2 até C5: =PROCX(SUBSTITUIR(B2;" ";"");Sócios!$A$2:$A$5;Sócios!$B$2:$B$5;"não cadastrado")',
        ),
      },
      {
        answer: formulas(
          'D2 até D5: =ARRUMAR(B2)\nC2 até C5: =XLOOKUP(D2;Sócios!A:A;Sócios!B:B;"não cadastrado")',
        ),
      },
    ],
    reject: [
      {
        why: "sem o zero do CORRESP, o código que não existe vira Dora",
        answer: formulas(
          'C2 até C5: =SEERRO(ÍNDICE(Sócios!$B$2:$B$5;CORRESP(ARRUMAR(B2);Sócios!$A$2:$A$5));"não cadastrado")',
        ),
      },
      {
        why: "pediu a busca aproximada no PROCX",
        answer: formulas(
          'C2 até C5: =PROCX(ARRUMAR(B2);Sócios!$A$2:$A$5;Sócios!$B$2:$B$5;"não cadastrado";-1)',
        ),
      },
      {
        why: "redigitou os códigos",
        answer: formulas(
          'B2: S-03\nB3: S-07\nC2 até C5: =PROCX(B2;Sócios!$A$2:$A$5;Sócios!$B$2:$B$5;"não cadastrado")',
        ),
      },
      {
        why: "limpou o lado que já estava limpo e trouxe erro",
        answer: formulas("C2 até C5: =PROCX(ARRUMAR(B2);Sócios!$A$2:$A$5;Sócios!$B$2:$B$5)"),
      },
      {
        why: "trouxe a casa",
        answer: formulas(
          'C2 até C5: =PROCX(ARRUMAR(B2);Sócios!$A$2:$A$5;Sócios!$C$2:$C$5;"não cadastrado")',
        ),
      },
      {
        why: "faixa solta",
        answer: formulas(
          'C2 até C5: =PROCX(ARRUMAR(B2);Sócios!A2:A5;Sócios!B2:B5;"não cadastrado")',
        ),
      },
      {
        why: "digitou os nomes",
        answer: formulas("C2: Bento\nC3: Caio\nC4: Ana\nC5: não cadastrado"),
      },
    ],
  },
  "o-brinde-do-mutirao": {
    accept: [
      { answer: formulas("C2 até C7: =PROCV(B2;Brindes!$A$2:$B$5;2)") },
      { answer: formulas("C2 até C7: =VLOOKUP(B2;Brindes!A:B;2;1)") },
      { answer: formulas("C2 até C7: =PROCX(B2;Brindes!$A$2:$A$5;Brindes!$B$2:$B$5;;-1)") },
      { answer: formulas("C2 até C7: =ÍNDICE(Brindes!$B$2:$B$5;CORRESP(B2;Brindes!$A$2:$A$5;1))") },
      {
        answer: formulas(
          "C2 até C7: =SE(B2>=Brindes!$A$5;Brindes!$B$5;SE(B2>=Brindes!$A$4;Brindes!$B$4;SE(B2>=Brindes!$A$3;Brindes!$B$3;Brindes!$B$2)))",
        ),
      },
      {
        answer: formulas(
          'C2 até C7: =ÍNDICE(Brindes!$B$2:$B$5;CONT.SE(Brindes!$A$2:$A$5;"<="&B2))',
        ),
      },
    ],
    reject: [
      {
        why: "limites dentro da fórmula",
        answer: formulas(
          'C2 até C7: =SE(B2>=25;"jantar";SE(B2>=10;"camiseta";SE(B2>=4;"caneca";"nada")))',
        ),
      },
      {
        why: "no limite ainda não ganha",
        answer: formulas(
          "C2 até C7: =SE(B2>Brindes!$A$5;Brindes!$B$5;SE(B2>Brindes!$A$4;Brindes!$B$4;SE(B2>Brindes!$A$3;Brindes!$B$3;Brindes!$B$2)))",
        ),
      },
      {
        why: "tabela solta",
        answer: formulas("C2 até C7: =PROCV(B2;Brindes!A2:B5;2;VERDADEIRO)"),
      },
      {
        why: "trocou a falta por nada",
        answer: formulas('C2 até C7: =SEERRO(PROCV(B2;Brindes!$A$2:$B$5;2;FALSO);"nada")'),
      },
    ],
  },
  "a-media-sem-zero-inventado": {
    accept: [{ answer: "5,00" }],
    reject: [
      { why: "deixou os zeros inventados", answer: "3" },
      { why: "tirou também o zero de verdade", answer: "7,5" },
    ],
  },
  "achar-e-dizer-que-nao-achou": {
    accept: [
      {
        answer: formulas(
          `C2 até C6: =SEERRO(PROCV(B2;Catálogo!$A$2:$C$5;3;FALSO);"sem cadastro")${CONTA}`,
        ),
      },
      {
        answer: formulas(
          'C2 até C6: =SEERRO(ÍNDICE(Catálogo!$C$2:$C$5;CORRESP(B2;Catálogo!$A$2:$A$5;0));"sem cadastro")\nC8: =CONT.VALORES(C2:C6)-CONT.NÚM(C2:C6)',
        ),
      },
      {
        answer: formulas(
          'C2 até C6: =XLOOKUP(B2;Catálogo!A:A;Catálogo!C:C;"sem cadastro")\nC8: =COUNTIF(C2:C6;"sem cadastro")',
        ),
      },
      {
        answer: formulas(
          'C2 até C6: =PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5;"sem cadastro")\nC8: =CONT.SE(C2:C6;B8)',
        ),
      },
      {
        answer: formulas(
          'C2 até C6: =SE(CONT.SE(Catálogo!$A$2:$A$5;B2)=0;"sem cadastro";SOMASE(Catálogo!$A$2:$A$5;B2;Catálogo!$C$2:$C$5))\nC8: =SOMARPRODUTO(D2:D6)\nD2 até D6: =SE(C2="sem cadastro";1;0)',
        ),
      },
    ],
    reject: [
      {
        why: "faixa solta",
        answer: formulas(
          `C2 até C6: =PROCX(B2;Catálogo!A2:A5;Catálogo!C2:C5;"sem cadastro")${CONTA}`,
        ),
      },
      {
        why: "a falta virou zero",
        answer: formulas(
          "C2 até C6: =SEERRO(PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5);0)\nC8: =CONT.SE(C2:C6;0)",
        ),
      },
      {
        why: "o zero virou falta",
        answer: formulas(
          `C2 até C6: =SE(PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5;0)=0;"sem cadastro";PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5))${CONTA}`,
        ),
      },
      {
        why: "busca aproximada",
        answer: formulas(
          `C2 até C6: =SEERRO(PROCV(B2;Catálogo!$A$2:$C$5;3);"sem cadastro")${CONTA}`,
        ),
      },
      {
        why: "CORRESP aproximado",
        answer: formulas(
          `C2 até C6: =SEERRO(ÍNDICE(Catálogo!$C$2:$C$5;CORRESP(B2;Catálogo!$A$2:$A$5));"sem cadastro")${CONTA}`,
        ),
      },
      {
        why: "digitou a contagem",
        answer: formulas(
          'C2 até C6: =PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5;"sem cadastro")\nC8: 1',
        ),
      },
      {
        why: "digitou as multas",
        answer: formulas(`C2: 1,5\nC3: 0\nC4: 9\nC5: sem cadastro\nC6: 2${CONTA}`),
      },
      {
        why: "mostra o erro no lugar do texto",
        answer: formulas(
          "C2 até C6: =PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5)\nC8: =CONTAR.VAZIO(C2:C6)",
        ),
      },
    ],
  },
};
