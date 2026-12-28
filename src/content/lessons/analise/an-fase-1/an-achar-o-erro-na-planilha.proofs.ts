import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

const G3 = '\nG3: =SE(G2=0;"confere";"não confere")';
const E4 = "\nE4: =SOMA(B4:D4)";

export const proofs: LessonProofs = {
  "a-diferenca-que-acusa": {
    accept: [
      {
        answer: formulas(
          'E4: =B4+C4+D4\nG2: =(E2+E3+E4)-(B5+C5+D5)\nG3: =SE(G2<>0;"não confere";"confere")',
        ),
      },
      {
        answer: formulas(
          `E2 até E4: =SOMA(B2:D2)\nG2: =SOMA(E2:E4)-(B5+C5+D5)\nG3: =SE(SOMA(E2:E4)=SOMA(B5:D5);"confere";"não confere")`,
        ),
      },
    ],
    reject: [
      { why: "não consertou a célula", answer: formulas(`G2: =SOMA(E2:E4)-SOMA(B5:D5)${G3}`) },
      {
        why: "digitou o total certo por cima",
        answer: formulas(`E4: 33\nG2: =SOMA(E2:E4)-SOMA(B5:D5)${G3}`),
      },
      { why: "digitou a diferença", answer: formulas(`G2: 0${G3}${E4}`) },
      {
        why: "inverteu a subtração",
        answer: formulas(`G2: =SOMA(B5:D5)-SOMA(E2:E4)${G3}${E4}`),
      },
      {
        why: "a palavra está fixa",
        answer: formulas(`G2: =SOMA(E2:E4)-SOMA(B5:D5)\nG3: confere${E4}`),
      },
      {
        why: "só acusa quando sobra",
        answer: formulas(
          `G2: =SOMA(E2:E4)-SOMA(B5:D5)\nG3: =SE(G2>0;"não confere";"confere")${E4}`,
        ),
      },
    ],
  },
  "quanto-vale-a-outra": {
    accept: [{ answer: "7,50" }, { answer: "7.5" }],
    reject: [
      { why: "deu a falta inteira", answer: "25,5" },
      { why: "deu a quantidade de células", answer: "2" },
    ],
  },
  "param-quando-a-multa-muda": {
    accept: [{ answer: ["6", "3"] }],
    reject: [
      { why: "achou que só vale com os dois cifrões", answer: ["3", "5", "6"] },
      { why: "viu só o número digitado", answer: ["3"] },
      { why: "estranhou o SE", answer: ["3", "6", "7"] },
    ],
  },
  "quem-nao-se-mexeu": {
    accept: [{ answer: ["7", "4"] }],
    reject: [
      { why: "marcou tudo o que ficou parado", answer: ["4", "5", "7"] },
      { why: "não viu a porcentagem", answer: ["4"] },
    ],
  },
  "o-relato-do-erro": {
    accept: [
      {
        answer:
          "Na aba Contas, célula D40, o total mostrava 412 e o certo é 455. A compra da lixadeira continua. Digam se tiverem dúvida.",
      },
      {
        answer:
          "Na aba Contas, célula D40, o total mostrava 412 e o certo é 455. Ainda dá pra comprar a lixadeira.",
      },
      {
        answer:
          "Na aba Contas, célula D40, o total mostrava 412 e o certo é 455. A decisão da lixadeira não vai mudar.",
      },
      {
        answer:
          "Na aba Contas, célula D40, o total mostrava 412 e o certo é 455. Vocês não precisam rever a compra: 455 cobre os 300.",
      },
      {
        answer:
          "Na aba Contas, célula D40, a soma não pegava as linhas 37 a 39. Mostrava 412 e o certo é 455. A lixadeira de 300 ainda cabe no dinheiro.",
      },
      {
        answer:
          "O total de multas (Contas!D40) estava 43 reais abaixo do certo porque três linhas ficaram fora. Isso não muda a decisão da lixadeira. A fórmula já está corrigida.",
      },
      {
        answer:
          "Havia uma soma curta em D40, na aba contas. Onde se lia 412, leia-se 455. Podemos comprar a lixadeira como combinado, e sobram 155.",
      },
      {
        answer:
          "Corrigi a célula D40 da aba Contas: o total certo de multas é 455, e não 412.\nA compra não precisa ser cancelada, porque há dinheiro suficiente.",
      },
      {
        answer:
          "Dê uma olhada em Contas, D40. A soma parava na linha 36. Eram 412, são 455. Nada muda na compra da lixadeira.",
      },
    ],
    reject: [
      {
        why: "copiou o conselho da plataforma",
        answer:
          "Na aba Contas, célula D40, o total era 412 e o certo é 455. Compare o total certo com o preço da lixadeira e diga se a compra muda ou não.",
      },
      {
        why: "devolve a pergunta para a direção",
        answer:
          "Na aba Contas, célula D40, o total mostrava 412 e o certo é 455. Decidam vocês se a compra da lixadeira continua.",
      },
      { why: "não diz nada de concreto", answer: "Tinha um erro na soma, já corrigi. Desculpem." },
      {
        why: "não diz o que acontece com a decisão",
        answer:
          "Na aba Contas, célula D40, a soma parava na linha 36. Mostrava 412 e o certo é 455.",
      },
      {
        why: "conclui o contrário",
        answer:
          "Na aba Contas, célula D40, o total era 412 e o certo é 455. A compra da lixadeira precisa ser cancelada.",
      },
      {
        why: "nega que a decisão continue",
        answer:
          "Na aba Contas, célula D40, o total era 412 e o certo é 455. A compra da lixadeira não continua.",
      },
      {
        why: "copiou os fatos sem concluir",
        answer:
          "Na aba Contas, a célula D40 somava as multas só até a linha 36, e a lista vai até a 39. O total mostrado era 412. O certo é 455. Com o total de 412, a direção decidiu usar o dinheiro para uma lixadeira de 300 reais, que ainda não foi paga.",
      },
      {
        why: "não diz onde",
        answer: "O total de multas era 412 e o certo é 455. A compra da lixadeira continua.",
      },
    ],
  },
  "tres-defeitos-calados": {
    accept: [
      { answer: formulas('B4: =VALOR("400")\nB7: =SOMA(B2:B6)\nC2 até C6: =B2/B$7') },
      {
        answer: formulas("B4: 400\nB7: =B2+B3+B4+B5+B6\nC2 até C6: =SEERRO(B2/SOMA(B$2:B$6);0)"),
      },
      { answer: formulas("B4: 400\nB7: =SOMA(B2:B6)\nC2 até C6: =ARRED(B2/$B$7*100;0)") },
      { answer: formulas("B4: 400,00\nB7: =SOMA(B2:B6)\nC2 até C6: =ARRED(B2/$B$7;2)") },
      { answer: formulas("B7: =B2+B3+B4+B5+B6\nB8: =B7/5\nC2 até C6: =B2/$B$7") },
    ],
    reject: [
      {
        why: "só esticou a soma",
        answer: formulas("B7: =SOMA(B2:B6)\nC2 até C6: =B2/$B$7"),
      },
      {
        why: "só consertou o texto",
        answer: formulas("B4: 400\nC2 até C6: =B2/$B$7"),
      },
      {
        why: "digitou o total do caixa",
        answer: formulas("B4: 400\nB7: 1500\nC2 até C6: =B2/$B$7"),
      },
      { why: "só prendeu a parte", answer: formulas("C2 até C6: =B2/$B$7") },
      {
        why: "digitou as partes",
        answer: formulas(
          "B4: 400\nB7: =SOMA(B2:B6)\nC2: 0,33\nC3: 0,2\nC4: 0,27\nC5: 0,07\nC6: 0,13",
        ),
      },
      {
        why: "deixou as partes como estavam",
        answer: formulas("B4: 400\nB7: =SOMA(B2:B6)"),
      },
      {
        why: "digitou a média",
        answer: formulas("B7: =B2+B3+B4+B5+B6\nB8: 300\nC2 até C6: =B2/$B$7"),
      },
    ],
  },
};
