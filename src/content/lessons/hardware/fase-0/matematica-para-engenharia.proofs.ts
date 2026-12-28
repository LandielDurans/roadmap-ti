import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-resistor-que-falta": {
    accept: [{ answer: "10,6" }, { answer: "10.64" }, { answer: "10,6 kΩ" }],
    reject: [
      { why: "trocou o prefixo: ohms", answer: "10638" },
      { why: "multiplicou em vez de dividir", answer: "235" },
      { why: "arredondou para a peça da gaveta, e não foi isso que se pediu", answer: "10" },
    ],
  },
  "tau-em-milissegundos": {
    accept: [
      {
        answer: `def tau_em_ms(r_kohm, c_nf):
    r = r_kohm * 1e3
    c = c_nf * 1e-9
    return r * c * 1000
`,
      },
      { swap: [["r_kohm * c_nf / 1000", "0.001 * c_nf * r_kohm"]] },
    ],
    reject: [
      { why: "devolve em microssegundos", swap: [["r_kohm * c_nf / 1000", "r_kohm * c_nf"]] },
      { why: "devolve em segundos", swap: [["/ 1000", "/ 1e6"]] },
      { why: "divisão inteira: perde o tempo quebrado", swap: [["/ 1000", "// 1000"]] },
      {
        why: "arredonda no meio da conta",
        swap: [["r_kohm * c_nf / 1000", "round(r_kohm * c_nf / 1000, 1)"]],
      },
      { why: "devolve sempre a resposta do exemplo", swap: [["r_kohm * c_nf / 1000", "1.0"]] },
    ],
  },
  "do-radio-ate-a-antena": {
    accept: [{ answer: "39,8" }, { answer: "39.8 mW" }, { answer: "40" }],
    reject: [
      { why: "parou nos dBm", answer: "16" },
      { why: "somou a perda em vez de subtrair", answer: "2512" },
      { why: "usou 20 no lugar de 10", answer: "6,3" },
      { why: "esqueceu a antena", answer: "12,6" },
    ],
  },
  "o-capacitor-sem-etiqueta": {
    accept: [{ answer: "47,0" }, { answer: "47" }, { answer: "46.98 µF" }],
    reject: [
      { why: "regra de três, como se a carga fosse uma reta", answer: "60" },
      { why: "usou log na base 10", answer: "108,2" },
      { why: "dividiu o tempo pelo resistor, sem a curva", answer: "24" },
      { why: "usou o que já carregou, e não o que falta", answer: "26,2" },
      { why: "deixou em farads", answer: "0,000047" },
    ],
  },
  "para-que-lado-a-fase": {
    accept: [{ answer: "-53,1" }, { answer: "-53.13 graus" }, { answer: "−53" }],
    reject: [
      { why: "sinal trocado", answer: "53,1" },
      { why: "respondeu em radianos", answer: "-0,93" },
      { why: "trocou os catetos", answer: "-36,9" },
    ],
  },
  "o-aquecedor-que-pisca": {
    accept: [{ answer: "6" }, { answer: "6,0 V" }],
    reject: [
      { why: "deu a média", answer: "3" },
      { why: "usou o fator da senoide", answer: "8,49" },
      { why: "parou na média do quadrado", answer: "36" },
    ],
  },
  "a-conta-que-nao-fecha": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "marca a linha que só herdou o erro", answer: ["6", "7"] },
      { why: "marca a linha em que a equação 3 entrou, que está certa", answer: ["5"] },
    ],
  },
  "a-posicao-depois-da-ultima": {
    accept: [{ answer: "6\n7\n0\n1\n" }],
    reject: [
      { why: "deixa o contador passar do fim", answer: "6\n7\n8\n9" },
      { why: "soma antes de escrever", answer: "7\n0\n1\n2" },
      { why: "pula a posição 0", answer: "6\n7\n1\n2" },
    ],
  },
  "quantos-metros-cabem": {
    accept: [
      // Pela fração que sobra a cada 10 metros, sem somar decibéis.
      {
        answer: `import math

def potencia_no_fim(p_mw, metros, perda_10m):
    sobra = 10 ** (-perda_10m / 10)
    return p_mw * sobra ** (metros / 10)

def metros_maximos(p_mw, minimo_uw, perda_10m):
    return 100 * math.log10(1000 * p_mw / minimo_uw) / perda_10m
`,
      },
      // Tudo em dBm, com logaritmo natural.
      {
        answer: `import math

def dbm(p_mw):
    return 10 * math.log(p_mw) / math.log(10)

def potencia_no_fim(p_mw, metros, perda_10m):
    return 10 ** ((dbm(p_mw) - perda_10m * metros / 10) / 10)

def metros_maximos(p_mw, minimo_uw, perda_10m):
    return (dbm(p_mw) - dbm(minimo_uw * 1e-3)) * 10 / perda_10m
`,
      },
    ],
    reject: [
      {
        why: "divide por 20, como se fosse tensão",
        swap: [["(-perda_db / 10)", "(-perda_db / 20)"]],
      },
      { why: "trata a perda como ganho", swap: [["(-perda_db / 10)", "(perda_db / 10)"]] },
      {
        why: "conta só trechos inteiros de 10 metros",
        swap: [["perda_10m * metros / 10", "perda_10m * (metros // 10)"]],
      },
      { why: "não converte µW em mW", swap: [["minimo_uw / 1000", "minimo_uw"]] },
      {
        why: "devolve a folga em dB, e não os metros",
        swap: [["folga_db / perda_10m * 10", "folga_db"]],
      },
      {
        why: "esquece que a perda é a cada 10 metros",
        swap: [["folga_db / perda_10m * 10", "folga_db / perda_10m"]],
      },
      {
        why: "arredonda o comprimento",
        swap: [["folga_db / perda_10m * 10", "round(folga_db / perda_10m * 10)"]],
      },
      {
        why: "arredonda o comprimento para duas casas",
        swap: [["folga_db / perda_10m * 10", "round(folga_db / perda_10m * 10, 2)"]],
      },
      { why: "usa o logaritmo natural", swap: [["10 * math.log10(", "10 * math.log("]] },
      {
        why: "deixa a segunda função como veio",
        swap: [
          [
            "    minimo_mw = minimo_uw / 1000\n    folga_db = 10 * math.log10(p_mw / minimo_mw)\n    return folga_db / perda_10m * 10\n",
            "    return 0\n",
          ],
        ],
      },
    ],
  },
};
