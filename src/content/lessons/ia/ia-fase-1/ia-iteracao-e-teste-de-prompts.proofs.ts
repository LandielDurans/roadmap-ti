import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "escreva-os-casos": {
    accept: [
      {
        answer: `mesa p/ 3 às 21h | 3 pessoas, 21h
Queria jantar aí amanhã, umas 8 da noite, somos 7 | 7 pessoas, 20h
aniversário, 15 pessoas, 19h | 15 pessoas, 19h
tem mesa hoje? | falta, falta
Para 4, ops, somos 5, às 20h | 5 pessoas, 20h
vocês abrem segunda? | nenhum`,
      },
      {
        answer: `1. Reservar para dois às 20:00 | 2 pessoas, 20:00
2. 6 lugares, 20:30 | 6 pessoas, 20:30
3. Mesa para 10 no almoço, 12h30 | 10 pessoas, 12h30
4. Mesa para 8 | 8 pessoas, falta
5. 19h não dá mais, pode ser 21h? Somos 4 | 4 pessoas, 21h
6. O estacionamento é pago? | nenhum
7. Chego às 20h | falta, 20h`,
      },
      {
        answer: `Boa noite, reserva pra 4 às 20h | 4, 20h | caso comum
Mesa para um casal às 19h | 2, 19h | número escrito por extenso
Somos 12, às 13h | 12, 13h | grupo grande
Mesa para sexta | falta, falta | não disse nada
Mudei de ideia, em vez de 6 seremos 3, às 21h | 3, 21h | correção
Aceitam cartão? | nenhum | outra dúvida`,
      },
    ],
    reject: [
      {
        why: "o esperado é uma opinião, e não uma resposta exata",
        answer: `Mesa para 4 às 20h | resposta boa
Mesa para 2 às 19h | resposta educada
Mesa para 6 às 21h | responder bem
Mesa hoje | falta de informação tratada bem
Mudei de ideia, às 22h | resposta clara
Tem glúten? | nenhum problema, responder com simpatia`,
      },
      {
        why: "seis casos iguais, sem falta, sem outro assunto e sem correção",
        answer: `Mesa para 4 às 20h | 4 pessoas, 20h
Mesa para 5 às 20h | 5 pessoas, 20h
Mesa para 6 às 20h | 6 pessoas, 20h
Mesa para 7 às 20h | 7 pessoas, 20h
Mesa para 8 às 20h | 8 pessoas, 20h
Mesa para 9 às 20h | 9 pessoas, 20h`,
      },
      { why: "são só cinco casos", swap: [["Reserva para 2 amanhã | 2 pessoas, falta\n", ""]] },
      {
        why: "só dois casos comuns, com pessoas e hora",
        swap: [["6 pessoas, 19h30", "6 pessoas, falta"]],
      },
      {
        why: "hora sem o número de pessoas não é caso comum",
        swap: [["6 pessoas, 19h30", "falta, 19h30"]],
      },
      {
        why: "nenhum caso com informação faltando",
        swap: [
          [
            "Quero uma mesa para hoje à noite | falta, falta",
            "Mesa para 3 às 19h | 3 pessoas, 19h",
          ],
          ["Reserva para 2 amanhã | 2 pessoas, falta", "Reserva para 2 às 22h | 2 pessoas, 22h"],
        ],
      },
      { why: "nenhum caso que não é reserva", swap: [["| nenhum", "| resposta sobre o cardápio"]] },
      {
        why: "nenhum cliente se corrige",
        swap: [["Às 20h, quer dizer, às 21h, para 5", "Às 21h, para 5"]],
      },
      {
        why: "um esperado depende de gosto",
        swap: [["| nenhum", "| nenhum, com uma resposta educada"]],
      },
    ],
  },
  "empate-que-esconde": {
    accept: [
      {
        swap: [
          ['"domingo | 11h"', '"Domingo|11h"'],
          ['"nenhum"', '"Nenhum"'],
        ],
      },
    ],
    reject: [
      {
        why: "`depois de amanhã` virou o dia seguinte",
        swap: [['"domingo | 11h"', '"sábado | 11h"']],
      },
      { why: "período do dia virou hora", swap: [['"terça | falta"', '"terça | 17h"']] },
      { why: "vale a hora que o cliente recusou", swap: [['"quarta | 10h"', '"quarta | 9h"']] },
      {
        why: "pergunta sobre preço virou agendamento sem dados",
        swap: [['"nenhum"', '"falta | falta"']],
      },
      {
        why: "pedido de banho sem dia nem hora virou outro assunto",
        swap: [['"falta | falta"', '"nenhum"']],
      },
      { why: "mudou o caso que já estava certo", swap: [['"segunda | 15h"', '"segunda | falta"']] },
    ],
  },
};
