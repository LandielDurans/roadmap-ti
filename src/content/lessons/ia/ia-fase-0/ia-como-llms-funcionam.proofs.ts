import type { LessonProofs } from "../../proofs";

const AVISO =
  "Prezados clientes, o verão chegou e trouxe novidades. A partir de segunda a padaria abre às 8. Aos domingos nada muda. Esperamos vocês com pão quente e café passado na hora.";

export const proofs: LessonProofs = {
  "o-pedaco-que-rende": {
    accept: [{ swap: [['pedaco = "pad"', "pedaco = 'pad'  # aparece quatro vezes"]] }],
    reject: [
      { why: "ensina uma palavra inteira", swap: [['pedaco = "pad"', 'pedaco = "padaria"']] },
      { why: "pega um pedaço de duas letras", swap: [['pedaco = "pad"', 'pedaco = "pa"']] },
      { why: "pega um pedaço que aparece pouco", swap: [['pedaco = "pad"', 'pedaco = "com"']] },
      { why: "não ensina nada", swap: [['pedaco = "pad"', 'pedaco = ""']] },
      {
        why: "encurta a frase em vez de achar o pedaço",
        swap: [
          ['pedaco = "pad"', 'pedaco = "re"'],
          ['frase = "padeiro padaria padoca compadre"', 'frase = "padeiro padaria"'],
        ],
      },
    ],
  },
  "a-volta-na-mao": {
    accept: [{ answer: "o café da praça\npraça abre cedo" }],
    reject: [
      { why: "não conta a palavra do começo", answer: "o café da praça abre\npraça abre cedo" },
      { why: "para depois de uma volta", answer: "o café\npraça abre" },
    ],
  },
  "o-termostato-do-sorteio": {
    accept: [
      { swap: [["fria = 0.3", "fria = 0.001"]] },
      { swap: [["fria = 0.3", "fria = 0.005"]] },
      { swap: [["fria = 0.3", "fria = 0.05"]] },
      {
        swap: [
          ["fria = 0.3", "fria = 0.33"],
          ["quente = 2.0", "quente = 5"],
        ],
      },
    ],
    reject: [
      { why: "escreve o número com vírgula", swap: [["fria = 0.3", "fria = 0,3"]] },
      { why: "usa temperatura negativa", swap: [["fria = 0.3", "fria = -0.3"]] },
      { why: "troca as duas de lugar", swap: [["fria = 0.3", "fria = 2.0"]] },
      { why: "esfria pouco: Praça fica em 91.8%", swap: [["fria = 0.3", "fria = 0.4"]] },
      { why: "esquenta pouco: Lua fica em 9.6%", swap: [["quente = 2.0", "quente = 1.9"]] },
      {
        why: "muda os pontos em vez da temperatura",
        swap: [
          ["quente = 2.0", "quente = 1.0"],
          ['"Lua": 1}', '"Lua": 3}'],
        ],
      },
    ],
  },
  "quem-fica-no-sorteio": {
    accept: [{ answer: "3" }],
    reject: [
      { why: "para em 75%, antes de alcançar 80%", answer: "2" },
      { why: "conta quem está acima de um corte de 5%", answer: "4" },
    ],
  },
  "ate-onde-olhar": {
    accept: [{ swap: [["olha = 3", "olha = 2 + 1"]] }],
    reject: [
      { why: "ainda não enxerga o nome do lugar", swap: [["olha = 3", "olha = 2"]] },
      { why: "acerta, mas olha mais do que precisa", swap: [["olha = 3", "olha = 4"]] },
      {
        why: "apaga as frases que atrapalham",
        swap: [
          ["olha = 3", "olha = 1"],
          ['    "a farmácia abre às 8",\n    "o mercado abre às 8",\n', ""],
        ],
      },
    ],
  },
  "o-banco-muda-de-assunto": {
    accept: [{ answer: "74" }, { answer: "74 pontos" }],
    reject: [
      { why: "tira a média sem os pesos", answer: "63" },
      { why: "copia o valor de conta", answer: "90" },
      { why: "esquece a parcela de abri", answer: "69" },
    ],
  },
  "quantas-paginas-cabem": {
    accept: [{ answer: "240" }, { answer: "240 páginas" }],
    reject: [
      { why: "não reserva espaço para a resposta", answer: "250" },
      { why: "trata palavra como token", answer: "384" },
      { why: "acha que o processo inteiro cabe", answer: "380" },
    ],
  },
  "acerte-sem-retreinar": {
    accept: [
      {
        swap: [
          [
            "A partir de segunda a padaria abre às 8.",
            "Segunda a padaria abre às 8. Aos domingos nada muda.",
          ],
        ],
      },
      {
        swap: [
          ["A partir de segunda a padaria abre às 8.", "Aviso: a padaria abre às 8"],
          ["temperatura = 0.2", "temperatura = 0.1"],
        ],
      },
      {
        swap: [
          ["A partir de segunda a padaria abre às 8.", "a padaria abre às 8, a padaria abre às 8"],
          ["temperatura = 0.2", "temperatura = 0.45"],
        ],
      },
    ],
    reject: [
      {
        why: "leva uma frase a mais e passa das 10 palavras",
        swap: [["a padaria abre às 8.", "a padaria abre às 8. Aos domingos nada muda."]],
      },
      {
        why: "escreve a temperatura com vírgula",
        swap: [["temperatura = 0.2", "temperatura = 0,2"]],
      },
      {
        why: "só esfria o sorteio, sem levar o fato",
        swap: [["A partir de segunda a padaria abre às 8.", ""]],
      },
      {
        why: "leva o fato e deixa o sorteio aberto",
        swap: [["temperatura = 0.2", "temperatura = 1.0"]],
      },
      {
        why: "cola o aviso inteiro, que não cabe",
        swap: [["A partir de segunda a padaria abre às 8.", AVISO]],
      },
      {
        why: "cola a frase errada do aviso",
        swap: [["A partir de segunda a padaria abre às 8.", "Aos domingos nada muda."]],
      },
      {
        why: "retreina o modelo",
        swap: [
          ["A partir de segunda a padaria abre às 8.", ""],
          ['"a padaria abre às 7 " * 6', '"a padaria abre às 8 " * 6'],
        ],
      },
      {
        why: "aumenta a janela para caber tudo",
        swap: [
          ["A partir de segunda a padaria abre às 8.", AVISO],
          ["JANELA = 14", "JANELA = 100"],
        ],
      },
    ],
  },
};
