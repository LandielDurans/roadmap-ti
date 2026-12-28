import type { LessonProofs } from "../../proofs";

const QUANDO = "A troca é no sábado, 16 de maio, das 9h ao meio-dia.";
const TRES_SITUACOES = '["dois assuntos", "não dá para ler", "sem assunto"]';

export const proofs: LessonProofs = {
  "perguntas-de-enfeite": {
    accept: [{ answer: ["6", "2", "4"] }],
    reject: [
      { why: "esqueceu a que o pedido já responde", answer: ["2", "6"] },
      { why: "jogou fora a da cobrança", answer: ["2", "4", "6", "7"] },
    ],
  },
  "a-frase-que-segura": {
    accept: [
      { answer: ["3", "mesma", "muda", "provavel", "antes"] },
      { answer: ["Três", "Mesma", "Muda", "Provável", "Antes"] },
    ],
    reject: [
      {
        why: "trocou o palpite pela consequência",
        answer: ["três", "mesma", "provável", "muda", "antes"],
      },
    ],
  },
  "decidiu-sozinho": {
    accept: [{ answer: ["10", "8", "9"] }],
    reject: [
      { why: "não viu o gratuito de carona na linha do lugar", answer: ["9", "10"] },
      { why: "marcou o horário, que estava no pedido", answer: ["7", "8", "9", "10"] },
    ],
  },
  "o-preco-do-engano": {
    accept: [{ answer: "120" }],
    reject: [
      { why: "deu o custo dos erros sem descontar as ligações", answer: "180" },
      { why: "deu o custo das ligações", answer: "60" },
    ],
  },
  "junte-as-respostas": {
    accept: [
      { swap: [[QUANDO, "Será em 16/5, das 9:00 às 12:00."]] },
      { swap: [[QUANDO, "Venha no dia dezesseis de maio, das nove ao meio dia."]] },
      { swap: [[QUANDO, "Sábado, 16/05, de 9 a 12h."]] },
      { swap: [[QUANDO, "Em maio, dia 16, das 9 às 12."]] },
      { swap: [[QUANDO, "Data: 16 de maio\nHorário: 9 às 12h"]] },
      { swap: [[QUANDO, "Sábado, 16/mai, 9 ao meio-dia."]] },
      { swap: [[QUANDO, "Dia: 16 de maio\nInício: 9\nFim: 12"]] },
      { swap: [[QUANDO, "Dia: sábado, 16 de maio.\nComeça às 9 horas e termina às 12 horas."]] },
      {
        swap: [
          ["Leitor: público", "Para quem: quem usa a biblioteca"],
          ["Uso: cartaz", "Uso: na porta"],
          ["Tom: formal", "Tom: próximo"],
          ["até três livros", "no máximo 3 livros"],
        ],
      },
    ],
    reject: [
      { why: "a resposta 1 não virou linha", swap: [["Leitor: público\n", ""]] },
      { why: "o palpite do e-mail continua", swap: [["Uso: cartaz", "Uso: e-mail"]] },
      {
        why: "pôs a linha nova e deixou a velha",
        swap: [["Uso: cartaz", "Uso: e-mail\nUso: cartaz"]],
      },
      { why: "o dia não entrou, e ele inventa um", swap: [[`${QUANDO}\n`, ""]] },
      { why: "faltam as horas", swap: [[", das 9h ao meio-dia", ""]] },
      { why: "falta a hora de acabar", swap: [["das 9h ao meio-dia", "às 9h"]] },
      { why: "começa meia hora depois", swap: [["das 9h", "das 9h30"]] },
      { why: "acaba meia hora depois", swap: [["ao meio-dia", "às 12h30"]] },
      { why: "sem o mês", swap: [["16 de maio", "dia 16"]] },
      {
        why: "a data ficou fora do material",
        swap: [
          [`${QUANDO}\n`, ""],
          ["Tarefa: avisar\n", `Tarefa: avisar\n${QUANDO}\n`],
        ],
      },
      {
        why: "colou a resposta solta no pedido",
        swap: [["Tom: formal", "Tom: formal\n1 sim. 2 não, é cartaz. 3 tanto faz."]],
      },
      { why: "tirou o tom, e ele sorteia", swap: [["Tom: formal\n", ""]] },
      {
        why: "perdeu o limite de livros",
        swap: [["Cada pessoa traz até três livros para trocar.\n", ""]],
      },
      { why: "aumentou o tamanho", swap: [["até 40 palavras", "até 100 palavras"]] },
    ],
  },
  "oitenta-fichas": {
    accept: [
      { swap: [[TRES_SITUACOES, '["sem assunto", "dois assuntos", "não dá para ler"]']] },
      {
        swap: [
          ['"suponha"', '"Não pergunte, suponha o mais provável"'],
          [TRES_SITUACOES, '("Dois assuntos", "ilegível", "SEM ASSUNTO")'],
          ['"motivo"', '"o motivo, em até cinco palavras"'],
        ],
      },
      { swap: [[TRES_SITUACOES, '"dois assuntos, não da para ler, sem assunto"']] },
    ],
    reject: [
      { why: "para na terceira ficha", swap: [['"suponha"', '"pergunte"']] },
      { why: "pula as duvidosas", swap: [['"suponha"', '"pule"']] },
      { why: "proíbe supor", swap: [['"suponha"', '"pergunte, não suponha"']] },
      { why: "supõe sem anotar", swap: [['"motivo"', '"nada"']] },
      { why: "anota sem dizer por quê", swap: [['"motivo"', '"sim"']] },
      { why: "deixa passar as ilegíveis", swap: [['"não dá para ler", ', ""]] },
      { why: "deixa passar a ficha sem assunto", swap: [[', "sem assunto"', ""]] },
      {
        why: "esqueceu a vírgula entre duas situações",
        swap: [['"dois assuntos", "não dá para ler"', '"dois assuntos" "não dá para ler"']],
      },
      { why: "não diz o que é dúvida", swap: [[TRES_SITUACOES, "[]"]] },
      {
        why: "anota as compridas",
        swap: [['"sem assunto"', '"sem assunto", "texto longo"']],
      },
      {
        why: "marca as cinco situações",
        swap: [['"sem assunto"', '"sem assunto", "texto longo", "elogio"']],
      },
    ],
  },
  "tres-de-nove": {
    accept: [
      { swap: [["[5, 3, 6]", "[9, 5, 3]"]] },
      {
        swap: [
          ["[5, 3, 6]", "3, 5, 6"],
          ["[1, 8]", "(8, 1)"],
        ],
      },
      {
        swap: [
          ["[5, 3, 6]", '["3", "5", "9"]'],
          ["[1, 8]", '"1 e 8"'],
        ],
      },
    ],
    reject: [
      { why: "perguntou o dia e esqueceu a hora", swap: [["[5, 3, 6]", "[2, 3, 6]"]] },
      { why: "não perguntou quando é", swap: [["[5, 3, 6]", "[1, 3, 6]"]] },
      { why: "não perguntou quem lê", swap: [["[5, 3, 6]", "[5, 6, 1]"]] },
      { why: "gastou duas vagas com o lugar", swap: [["[5, 3, 6]", "[5, 6, 9]"]] },
      { why: "gastou uma vaga com o tamanho já dito", swap: [["[5, 3, 6]", "[5, 3, 7]"]] },
      { why: "passou do teto", swap: [["[5, 3, 6]", "[5, 3, 6, 9]"]] },
      { why: "perguntou tudo", swap: [["[5, 3, 6]", "[1, 2, 3, 4, 5, 6, 7, 8, 9]"]] },
      { why: "não perguntou nada", swap: [["[5, 3, 6]", "[]"]] },
      { why: "supôs sem declarar", swap: [["[1, 8]", "[]"]] },
      { why: "declarou só o tom", swap: [["[1, 8]", "[1]"]] },
      { why: "supôs o que já está no pedido", swap: [["[1, 8]", "[1, 8, 7]"]] },
      { why: "tratou a cortesia como suposição", swap: [["[1, 8]", "[1, 4, 8]"]] },
      { why: "supôs o que outra pergunta já respondeu", swap: [["[1, 8]", "[1, 8, 9]"]] },
      { why: "supôs a data", swap: [["[1, 8]", "[1, 2, 8]"]] },
    ],
  },
};
