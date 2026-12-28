import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-dia-que-estragou-o-treino": {
    accept: [
      {
        swap: [
          ["    (20, 40),\n", ""],
          ["    (35, 70),\n", "    (35, 70),\n    (20, 40),\n"],
        ],
      },
      { swap: [["(35, 70)", "(35, 70.0)"]] },
    ],
    reject: [
      { why: "apaga o dia em vez de consertar", swap: [["    (35, 70),\n", ""]] },
      { why: "deixa o zero a mais", swap: [["(35, 70)", "(35, 700)"]] },
      { why: "inventa outro valor para o dia", swap: [["(35, 70)", "(35, 77)"]] },
      {
        why: "conserta e muda um dia que estava certo",
        swap: [["(25, 50)", "(25, 500)"]],
      },
      {
        why: "escreve o peso à mão e deixa o dado errado",
        swap: [
          ["(35, 70)", "(35, 700)"],
          ["peso = min((n / 10 for n in range(300)), key=erro)", "peso = 2.0"],
        ],
      },
    ],
  },
  "ele-aprendeu-com-voce": {
    accept: [
      { answer: "60,0\n65,0\n60,0" },
      { answer: "60.0\n65.0\n60.0" },
      { answer: "60\n65\n60" },
    ],
    reject: [
      { why: "acha que ficou para sempre, com vírgula", answer: "60,0\n65,0\n65,0" },
      { why: "acha que a correção ficou para sempre", answer: "60.0\n65.0\n65.0" },
      { why: "acha que a correção não valeu na conversa", answer: "60.0\n60.0\n60.0" },
    ],
  },
  "a-prova-com-gabarito": {
    accept: [
      { swap: [["prova = dias[6:]", "prova = dias[-2:]"]] },
      { swap: [["prova = dias[6:]", "prova = [(24, 47), (35, 71)]"]] },
      { swap: [['"linha"\n', '"Linha"\n']] },
    ],
    reject: [
      { why: "a prova repete o treino", swap: [["prova = dias[6:]", "prova = dias[:6]"]] },
      { why: "a prova mistura dias já vistos", swap: [["prova = dias[6:]", "prova = dias[4:]"]] },
      { why: "a prova usa os oito dias", swap: [["prova = dias[6:]", "prova = dias"]] },
      { why: "sobra um dia que ninguém usou", swap: [["prova = dias[6:]", "prova = dias[7:]"]] },
      {
        why: "corrige a prova e fica com o decoreba",
        swap: [['escolhido = "linha"', 'escolhido = "decoreba"']],
      },
    ],
  },
  "entra-e-sai": {
    accept: [
      { answer: ["Imagem", "texto", "texto", "imagem", "audio", "texto"] },
      { answer: ["foto", "Texto", "texto", "imagem", "voz", "texto"] },
    ],
    reject: [
      {
        why: "trata ler e criar imagem como a mesma coisa",
        answer: ["imagem", "imagem", "texto", "imagem", "áudio", "texto"],
      },
      {
        why: "inverte a criação do cartaz",
        answer: ["imagem", "texto", "imagem", "texto", "áudio", "texto"],
      },
    ],
  },
  "so-com-a-api": {
    accept: [{ answer: ["4", "2"] }],
    reject: [
      { why: "esquece o estoque", answer: ["2"] },
      { why: "traduzir só precisa da mensagem que chegou", answer: ["2", "3"] },
    ],
  },
  "a-proposta-refeita": {
    accept: [
      { answer: ["r", "m", "g", "r", "g", "m", "n"] },
      { answer: ["regra", "modelo", "generativa", "regra", "generativa", "modelo", "nenhuma"] },
    ],
    reject: [
      { why: "usa IA generativa no desconto", answer: ["G", "M", "G", "R", "G", "M", "N"] },
      { why: "pede previsão de vendas ao chat", answer: ["R", "G", "G", "R", "G", "M", "N"] },
      { why: "deixa a demissão para um modelo", answer: ["R", "M", "G", "R", "G", "M", "M"] },
    ],
  },
};
