import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "referencia-deslocada": {
    accept: [{ answer: { r1: 27000, r2: 10000 } }, { answer: { r1: 13000, r2: 5100 } }],
    reject: [
      { why: "repete meia alimentação por hábito", answer: { r1: 10000, r2: 10000 } },
      { why: "gasta mais de 200 µA", answer: { r1: 11000, r2: 4300 } },
      { why: "a resistência passa de 10 kΩ", answer: { r1: 43000, r2: 16000 } },
    ],
  },
  "filtro-antes-do-adc": {
    accept: [{ answer: { r: 2200, c: 3.3e-7 } }, { answer: { r: 3900, c: 1.5e-7 } }],
    reject: [
      { why: "o ruído cai menos de 30 dB", answer: { r: 2200, c: 2.2e-7 } },
      { why: "o corte entra na banda útil", answer: { r: 3900, c: 2.2e-7 } },
      { why: "a fonte passa de 4 kΩ", answer: { r: 6800, c: 1e-7 } },
    ],
  },
  "ntc-com-fio-rompido": {
    accept: [
      // Pela razão com 4096, em volts, e com os limites no fim.
      {
        answer: `import math

def temperatura(leitura):
    if 20 <= leitura <= 4075:
        v = 3.3 * leitura / 4096
        r = 10e3 * v / (3.3 - v)
        inverso = 1 / 298.15 + math.log(r / 10e3) / 3977
        return round(1 / inverso - 273.15, 1)
`,
      },
      // A mesma equação, com B no numerador.
      {
        swap: [
          [
            "1 / (1 / 298.15 + log(r / 10000) / 3977)",
            "3977 * 298.15 / (3977 + 298.15 * log(r / 10000))",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "não recusa leitura de defeito",
        swap: [["    if leitura < 20 or leitura > 4075:\n        return None\n", ""]],
      },
      { why: "só recusa o topo da escala", swap: [["leitura < 20 or ", ""]] },
      { why: "só recusa o curto", swap: [[" or leitura > 4075", ""]] },
      { why: "recusa a leitura 20", swap: [["leitura < 20", "leitura <= 20"]] },
      { why: "recusa a leitura 4075", swap: [["leitura > 4075", "leitura >= 4075"]] },
      { why: "aceita a leitura 4076", swap: [["leitura > 4075", "leitura > 4076"]] },
      { why: "aceita a leitura 19", swap: [["leitura < 20", "leitura < 19"]] },
      { why: "devolve kelvin", swap: [["kelvin - 273.15", "kelvin"]] },
      { why: "não arredonda", swap: [["round(kelvin - 273.15, 1)", "kelvin - 273.15"]] },
      {
        why: "NTC e resistor fixo trocados de lugar",
        swap: [["leitura / (4096 - leitura)", "(4096 - leitura) / leitura"]],
      },
    ],
  },
  "qualquer-sensor-no-adc": {
    accept: [
      // Lista os que servem e pega o maior; sem folga de ponto flutuante.
      {
        answer: `E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30,
       33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91]
VALORES = [n * 10 ** d for d in range(1, 5) for n in E24]

def condiciona(vmin, vmax):
    servem = []
    for r2 in VALORES:
        g = r2 / 10000
        vref = 1.65 - g * (vmin + vmax) / 2
        if g * vmax - g * vmin <= 3.0 and 0.1 <= vref <= 3.2:
            servem.append((r2, round(vref, 2)))
    return max(servem)
`,
      },
    ],
    reject: [
      {
        why: "devolve o resistor calculado, que não existe na série",
        answer: `def condiciona(vmin, vmax):
    ganho = 3.0 / (vmax - vmin)
    return (round(10000 * ganho), round(1.65 - (vmin + vmax) / 2 * ganho, 2))
`,
      },
      {
        why: "a referência é sempre meia alimentação",
        swap: [["return (r2, round(vref, 2))", "return (r2, 1.65)"]],
      },
      { why: "não confere a referência", swap: [["if cabe and alcanca:", "if cabe:"]] },
      { why: "não confere a largura da saída", swap: [["if cabe and alcanca:", "if alcanca:"]] },
      { why: "pega o menor R2 que serve", swap: [["reversed(VALORES)", "VALORES"]] },
      { why: "aceita referência de 0 V", swap: [["0.1 - folga <= vref", "0 <= vref"]] },
      { why: "aceita referência até 3,3 V", swap: [["vref <= 3.2 + folga", "vref <= 3.3"]] },
      { why: "deixa a saída variar 3,3 V", swap: [["<= 3.0 + folga", "<= 3.3"]] },
      {
        why: "usa o resistor da série mais próximo do ideal, mesmo que estoure",
        swap: [["<= 3.0 + folga", "<= 3.1"]],
      },
      {
        why: "ignora ganho maior que 1",
        swap: [["reversed(VALORES)", "reversed([r for r in VALORES if r <= 10000])"]],
      },
      { why: "soma o centro em vez de tirar", swap: [["1.65 - centro", "1.65 + centro"]] },
    ],
  },
};
