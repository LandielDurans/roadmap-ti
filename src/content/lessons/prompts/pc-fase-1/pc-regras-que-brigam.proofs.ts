import type { LessonProofs } from "../../proofs";

const SAEM = "[6, 9, 10, 11, 12]";

export const proofs: LessonProofs = {
  "quantos-pares-sobram": {
    accept: [{ answer: "12" }],
    reject: [
      { why: "contou todos os pares", answer: "66" },
      { why: "contou cada par duas vezes", answer: "24" },
    ],
  },
  "a-tesoura-do-cartaz": {
    accept: [
      // Só apagou, sem registrar a proibição.
      { swap: [["Não inclua: emoji, desculpas", "Não inclua: emoji"]] },
      {
        swap: [
          ["até 24 palavras", "no máximo 24 palavras"],
          ["Tom: neutro", "Tom: direto"],
        ],
      },
    ],
    reject: [
      {
        why: "a briga dos tons continua",
        swap: [["Inclua: telefone\n", "Inclua: telefone\nTom: próximo\n"]],
      },
      { why: "venceu o tom errado", swap: [["Tom: neutro", "Tom: próximo"]] },
      { why: "ficou sem tom nenhum", swap: [["Tom: neutro\n", ""]] },
      {
        why: "as desculpas continuam e a reserva não cabe",
        swap: [
          [
            "Inclua: telefone\nNão inclua: emoji, desculpas",
            "Inclua: telefone, desculpas\nNão inclua: emoji",
          ],
        ],
      },
      {
        why: "aumentou a moldura",
        swap: [
          ["até 24 palavras", "até 60 palavras"],
          [
            "Inclua: telefone\nNão inclua: emoji, desculpas",
            "Inclua: telefone, desculpas\nNão inclua: emoji",
          ],
        ],
      },
      { why: "tirou o telefone para caber", swap: [["Inclua: telefone\n", ""]] },
      {
        why: "tirou o fato da reserva",
        swap: [["Quem tem reserva pode trocar o dia no balcão.\n", ""]],
      },
      {
        why: "manda incluir e não incluir",
        swap: [["Inclua: telefone\n", "Inclua: telefone, desculpas\n"]],
      },
    ],
  },
  "a-certidao-do-remendo": {
    accept: [{ answer: ["entrou", "caso", "dono", "rever"] }],
    reject: [{ why: "as duas datas trocadas", answer: ["rever", "caso", "dono", "entrou"] }],
  },
  "a-gaveta-do-balcao": {
    accept: [
      { swap: [[SAEM, "[9, 11, 6, 4, 3]"]] },
      {
        swap: [
          ["(1, 9),\n    (5, 11),", "[11, 5],\n    [9, 1],"],
          [SAEM, "[12, 11, 9, 6, 4]"],
        ],
      },
    ],
    reject: [
      { why: "par que não briga", swap: [["(5, 11)", "(4, 10)"]] },
      { why: "apontou uma briga só", swap: [["(5, 11)", "(9, 1)"]] },
      { why: "venceu o tom formal", swap: [[SAEM, "[6, 1, 10, 11, 12]"]] },
      { why: "venceu o aviso, e não a pergunta", swap: [[SAEM, "[6, 9, 10, 5, 12]"]] },
      { why: "deixou as perdedoras", swap: [[SAEM, "[6, 10, 12]"]] },
      { why: "seja consistente ficou", swap: [[SAEM, "[9, 10, 11, 12, 2]"]] },
      { why: "tirou as duas proibições de emoji", swap: [[SAEM, "[6, 9, 11, 4, 10]"]] },
      { why: "tirou a regra do caso grave", swap: [[SAEM, "[6, 9, 11, 7, 12]"]] },
      { why: "tirou a do assunto de fora", swap: [[SAEM, "[6, 9, 11, 8, 10]"]] },
      { why: "tirou a do tamanho", swap: [[SAEM, "[6, 9, 11, 2, 12]"]] },
      { why: "tirou uma a mais", swap: [[SAEM, "[6, 9, 10, 11, 12, 8]"]] },
    ],
  },
};
