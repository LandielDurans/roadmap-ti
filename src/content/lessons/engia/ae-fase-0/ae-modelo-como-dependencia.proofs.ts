import type { LessonProofs } from "../../proofs";

const CONFIG = (teto: number, tentativas: number, prazo: number) =>
  `CONFIG = {\n    "teto": ${teto},\n    "tentativas": ${tentativas},\n    "prazo": ${prazo},\n}\n\natender_o_dia(CONFIG)\n`;

export const proofs: LessonProofs = {
  "o-pior-caso": {
    accept: [{ answer: "1710" }, { answer: "1.710" }, { answer: "1710 créditos" }],
    reject: [
      { why: "esqueceu que a saída vale 5", answer: "510" },
      { why: "contou uma tentativa só", answer: "570" },
      { why: "cobrou a entrada uma vez só", answer: "1570" },
    ],
  },
  "igual-ou-propriedade": {
    accept: [{ answer: "False\nTrue\nTrue\n" }],
    reject: [
      { why: "achou que só o assunto conta na comparação inteira", answer: "True\nTrue\nTrue" },
      { why: "achou que os assuntos também são diferentes", answer: "False\nFalse\nTrue" },
    ],
  },
  "destino-de-cada-motivo": {
    accept: [
      {
        answer:
          'CONFERIR = True\nDESTINO = {"recusa": "pessoa", "corte": "aumentar teto", "fim": "usar"}\ndespachar(DESTINO, CONFERIR)\n',
      },
      { swap: [["\ndespachar(DESTINO, CONFERIR)", ""]] },
    ],
    reject: [
      { why: "sem conferir, a resposta torta com motivo fim entra", swap: [["= True", "= False"]] },
      {
        why: "mandou o corte para uma pessoa, e bastava teto",
        swap: [['"aumentar teto"', '"pessoa"']],
      },
      {
        why: "usou a resposta cortada: a conferência pega, mas ninguém refaz",
        swap: [['"aumentar teto"', '"usar"']],
      },
      { why: "chamou a recusa de novo à toa", swap: [['"pessoa"', '"aumentar teto"']] },
      {
        why: "mandou tudo para uma pessoa",
        swap: [
          ['"usar"', '"pessoa"'],
          ['"aumentar teto"', '"pessoa"'],
        ],
      },
    ],
  },
  "noventa-e-cinco-em-cem": {
    accept: [{ answer: "3373" }, { answer: "3.373 ms" }, { answer: "3380" }],
    reject: [
      { why: "é a maior de todas", answer: "3511" },
      { why: "é a chamada típica", answer: "1400" },
      { why: "parou na décima oitava", answer: "1895" },
    ],
  },
  "o-nome-espalhado": {
    accept: [{ answer: ["4", "6"] }],
    reject: [
      { why: "marcou a configuração, que é onde o nome deve estar", answer: ["1", "4", "6"] },
      { why: "esqueceu o programa da noite", answer: ["4"] },
    ],
  },
  "um-dia-dentro-do-limite": {
    accept: [
      { answer: CONFIG(55, 2, 1.8) },
      { answer: CONFIG(65, 2, 2) },
      { answer: CONFIG(57, 2, 2.5) },
      { swap: [["\natender_o_dia(CONFIG)", ""]] },
    ],
    reject: [
      { why: "teto curto corta respostas", answer: CONFIG(50, 2, 3) },
      { why: "uma tentativa perde a chamada que travou", answer: CONFIG(60, 1, 6) },
      { why: "prazo curto desiste de resposta boa", answer: CONFIG(60, 2, 1.5) },
      { why: "o prazo cobre a pane e o cliente espera demais", answer: CONFIG(60, 1, 40) },
      { why: "três tentativas estouram o pior gasto", answer: CONFIG(60, 3, 2) },
      { why: "coube no gasto porque cortou", answer: CONFIG(39, 3, 2) },
      { why: "teto folgado demais estoura o pior gasto", answer: CONFIG(100, 2, 3) },
    ],
  },
};
