import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "quantas-cargas-na-mochila": {
    accept: [
      {
        answer: `def energia_wh(mah, volts):
    return volts * mah * 1e-3

def cargas(saida_mah, saida_v, celular_mah, celular_v):
    precisa = energia_wh(celular_mah, celular_v) / 0.8
    return energia_wh(saida_mah, saida_v) / precisa
`,
      },
      {
        answer: `def energia_wh(mah, volts):
    return mah * volts / 1000

def cargas(saida_mah, saida_v, celular_mah, celular_v):
    return 80 / 100 * (saida_mah * saida_v) / (celular_mah * celular_v)
`,
      },
    ],
    reject: [
      { why: "energia em mWh", swap: [["mah / 1000 * volts", "mah * volts"]] },
      {
        why: "esquece os 20% perdidos",
        swap: [["(saida_mah, saida_v) * 0.8", "(saida_mah, saida_v)"]],
      },
      { why: "desconta os 80% em vez de aproveitá-los", swap: [["* 0.8", "* 0.2"]] },
      {
        why: "compara mAh com mAh",
        swap: [["recebida / energia_wh(celular_mah, celular_v)", "saida_mah / celular_mah * 0.8"]],
      },
      {
        why: "fixa a saída em 5 V",
        swap: [["energia_wh(saida_mah, saida_v)", "energia_wh(saida_mah, 5)"]],
      },
      {
        why: "arredonda a energia para duas casas",
        swap: [["return mah / 1000 * volts", "return round(mah / 1000 * volts, 2)"]],
      },
      {
        why: "arredonda o resultado para duas casas",
        swap: [
          [
            "return recebida / energia_wh(celular_mah, celular_v)",
            "return round(recebida / energia_wh(celular_mah, celular_v), 2)",
          ],
        ],
      },
      {
        why: "fixa o celular da abertura",
        swap: [["energia_wh(celular_mah, celular_v)", "19.25"]],
      },
      {
        why: "arredonda para cargas inteiras",
        swap: [["return recebida /", "return recebida //"]],
      },
    ],
  },
  "a-fita-que-chega-fraca": {
    accept: [{ answer: "11,0" }, { answer: "10.97" }, { answer: "11 V" }],
    reject: [
      { why: "esqueceu o fio de volta", answer: "11,5" },
      { why: "respondeu a queda, e não o que chega", answer: "1,03" },
      { why: "multiplicou pela seção em vez de dividir", answer: "11,7" },
    ],
  },
  "a-medida-impossivel": {
    accept: [{ answer: ["5"] }],
    reject: [
      { why: "marca o ramo B inteiro sem conferir a lei de Ohm", answer: ["4", "5"] },
      { why: "marca a fonte, cujas correntes fecham", answer: ["1"] },
    ],
  },
  "o-simulador-por-dentro": {
    accept: [{ answer: "2.5\n3.75\n4.375" }, { answer: "2,5\n3,75\n4,375" }],
    reject: [
      { why: "soma sempre a mesma quantidade", answer: "2.5\n5.0\n7.5" },
      { why: "usa a fórmula exata em vez do programa", answer: "1.967\n3.161\n3.884" },
    ],
  },
  "o-pico-do-rele": {
    accept: [{ answer: "500" }, { answer: "500 V" }, { answer: "500,0" }],
    reject: [
      { why: "deu o sinal, que o enunciado dispensa", answer: "-500" },
      { why: "deu a tensão da fonte", answer: "12" },
      { why: "somou a fonte ao pico da bobina", answer: "512" },
      { why: "errou o prefixo do tempo", answer: "0,5" },
    ],
  },
  "a-lente-que-nao-pode-embacar": {
    accept: [
      { answer: { r1: 220, r2: 110 } },
      { answer: { r1: 180, r2: 91 } },
      { answer: { r1: 200, r2: 91 } },
    ],
    reject: [
      { why: "razão certa, mas a bateria acaba antes", answer: { r1: 150, r2: 75 } },
      { why: "razão certa e bateria folgada, sem calor", answer: { r1: 300, r2: 150 } },
      { why: "calor e bateria certos, aviso fora da faixa", answer: { r1: 240, r2: 62 } },
      { why: "trocou R1 por R2", answer: { r1: 100, r2: 200 } },
    ],
  },
};
