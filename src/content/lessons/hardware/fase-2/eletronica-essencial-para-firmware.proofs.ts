import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "led-no-painel": {
    accept: [{ answer: { r: 4300 } }, { answer: { r: 5100 } }],
    reject: [
      { why: "passa da metade da potência por 0,2 mW", answer: { r: 3900 } },
      { why: "fica abaixo de 4 mA", answer: { r: 5600 } },
      { why: "a conta de quem pensa em 3,3 V", answer: { r: 330 } },
    ],
  },
  "base-do-rele": {
    accept: [{ answer: { rb: 680 } }, { answer: { rb: 1200 } }],
    reject: [
      { why: "folga menor que 3 vezes", answer: { rb: 1300 } },
      { why: "passa de 4 mA no pino", answer: { rb: 620 } },
      { why: "dá só a corrente mínima, sem folga", answer: { rb: 3600 } },
    ],
  },
  "interface-de-nivel": {
    accept: [
      // Pergunta primeiro se está tudo bem.
      {
        answer: `def ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax):
    queima = alto_max > vmax
    le = alto_min >= vih and baixo_max <= vil
    if not queima and le:
        return "direto"
    return "divisor" if queima else "buffer"
`,
      },
      {
        answer: `def ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax):
    if alto_max <= vmax:
        if vih <= alto_min:
            if baixo_max <= vil:
                return 'direto'
        return 'buffer'
    return 'divisor'
`,
      },
    ],
    reject: [
      {
        why: "testa a leitura antes do que queima",
        answer: `def ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax):
    if alto_min < vih or baixo_max > vil:
        return "buffer"
    if alto_max > vmax:
        return "divisor"
    return "direto"
`,
      },
      { why: "não olha o 0", swap: [[" or baixo_max > vil", ""]] },
      { why: "não olha o 1", swap: [["alto_min < vih or ", ""]] },
      { why: "exige que os dois níveis falhem", swap: [["vih or", "vih and"]] },
      { why: "o valor igual a `vmax` reprova", swap: [["alto_max > vmax", "alto_max >= vmax"]] },
      { why: "o valor igual a `vih` reprova", swap: [["alto_min < vih", "alto_min <= vih"]] },
      { why: "o valor igual a `vil` reprova", swap: [["baixo_max > vil", "baixo_max >= vil"]] },
      {
        why: "usa a maior tensão do 1 para a leitura",
        swap: [["alto_min < vih", "alto_max < vih"]],
      },
      {
        why: "usa a menor tensão do 1 para o que queima",
        swap: [["alto_max > vmax", "alto_min > vmax"]],
      },
      {
        why: "decide pelo nome da tensão, 3,3 ou 5",
        answer: `def ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax):
    if alto_max > 3.6:
        return "divisor"
    return "direto" if vih <= 2.0 else "buffer"
`,
      },
    ],
  },
};
