import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "fio-que-esquenta": {
    accept: [{ answer: "2,6 °C" }, { answer: "2.597" }],
    reject: [
      { why: "contou um fio só", answer: "1,3" },
      { why: "multiplicou em vez de dividir", answer: "0,385" },
      { why: "conta de PT1000", answer: "0,26" },
    ],
  },
  "filtro-complementar": {
    accept: [
      // A mesma conta escrita pela correção, com índice.
      {
        answer: `import math
from statistics import mean


def desvio(parado):
    return mean(parado)


def angulos(amostras, dt, a, d):
    acc = [math.atan2(ax, az) * 180 / math.pi for _, ax, az in amostras]
    saida = [acc[0]]
    for i in range(1, len(amostras)):
        p = saida[-1] + (amostras[i][0] - d) * dt
        saida.append(p + (1 - a) * (acc[i] - p))
    return saida
`,
      },
    ],
    reject: [
      { why: "não desconta o desvio", swap: [["(giro - d) * dt", "giro * dt"]] },
      {
        why: "a partida é em zero",
        swap: [["    angulo = None\n", "    angulo = 0\n"]],
      },
      {
        why: "só o acelerômetro: o tranco passa inteiro",
        swap: [["angulo = a * previsto + (1 - a) * pela_gravidade", "angulo = pela_gravidade"]],
      },
      {
        why: "trocou os pesos",
        swap: [
          ["a * previsto + (1 - a) * pela_gravidade", "(1 - a) * previsto + a * pela_gravidade"],
        ],
      },
      { why: "trocou os eixos do atan2", swap: [["atan2(ax, az)", "atan2(az, ax)"]] },
      {
        why: "atan perde o sinal com abs",
        swap: [["degrees(atan2(ax, az))", "abs(degrees(atan2(ax, az)))"]],
      },
      {
        why: "devolve só o último ângulo",
        swap: [["    return saida\n", "    return saida[-1:]\n"]],
      },
      { why: "desvio pelo primeiro valor", swap: [["sum(parado) / len(parado)", "parado[0]"]] },
    ],
  },
  "shunt-do-aquecedor": {
    accept: [{ answer: "0,64 W" }, { answer: "0.64" }],
    reject: [
      { why: "15 mΩ passa da escala", answer: "0,96" },
      { why: "5 mΩ serve, mas não é o maior", answer: "0,32" },
      { why: "respondeu em miliwatts", answer: "640" },
      { why: "esqueceu o quadrado", answer: "0,08" },
    ],
  },
  "reta-de-calibracao": {
    accept: [
      // Forma com somas brutas, sem calcular as médias antes.
      {
        answer: `def calibra(pares):
    n = len(pares)
    sx = sum(p[0] for p in pares)
    sy = sum(p[1] for p in pares)
    sxy = sum(p[0] * p[1] for p in pares)
    sxx = sum(p[0] * p[0] for p in pares)
    g = (n * sxy - sx * sy) / (n * sxx - sx * sx)
    ordem = sorted(p[0] for p in pares)
    return (g, (sy - g * sx) / n, ordem[0], ordem[-1])


def corrige(leitura, cal):
    if leitura < cal[2] or leitura > cal[3]:
        return None
    return cal[0] * leitura + cal[1]
`,
      },
    ],
    reject: [
      {
        why: "usa só o primeiro e o segundo pares",
        swap: [
          [
            "    xs = [x for x, _ in pares]\n",
            "    pares = pares[:2]\n    xs = [x for x, _ in pares]\n",
          ],
        ],
      },
      {
        why: "supõe que os pares chegam em ordem",
        swap: [["min(xs), max(xs)", "xs[0], xs[-1]"]],
      },
      {
        why: "corrige fora da faixa como se soubesse",
        swap: [["    if not menor <= leitura <= maior:\n        return None\n", ""]],
      },
      {
        why: "recusa os próprios limites",
        swap: [["menor <= leitura <= maior", "menor < leitura < maior"]],
      },
      {
        why: "prende na borda em vez de dizer que não sabe",
        swap: [["        return None\n", "        leitura = min(max(leitura, menor), maior)\n"]],
      },
      { why: "só desloca, sem corrigir o ganho", swap: [["ganho = cima / baixo", "ganho = 1.0"]] },
      { why: "faixa tirada das referências", swap: [["min(xs), max(xs)", "min(ys), max(ys)"]] },
    ],
  },
  "eco-de-cinco-volts": {
    accept: [{ answer: { r1: 2700, r2: 3900 } }, { answer: { r1: 2400, r2: 3600 } }],
    reject: [
      { why: "10 k e 20 k: a borda fica lenta", answer: { r1: 10000, r2: 20000 } },
      { why: "1 k e 2 k: o módulo entrega corrente demais", answer: { r1: 1000, r2: 2000 } },
      { why: "divisores iguais: 2,5 V sem margem", answer: { r1: 2700, r2: 2700 } },
      { why: "passa de 3,3 V", answer: { r1: 2200, r2: 4700 } },
    ],
  },
  "servo-da-bandeja": {
    accept: [{ answer: ["20000u", "180", "180", "1000", "1000", "1500"] }],
    reject: [
      {
        why: "período de 50 ms, confundido com 50 Hz",
        answer: ["50000", "180", "180", "1000", "1000", "1500"],
      },
      {
        why: "o pulso chegaria a 3000 µs",
        answer: ["20000", "180", "180", "1000", "2000", "1500"],
      },
      { why: "começa em zero", answer: ["20000", "180", "180", "0", "1000", "1500"] },
      { why: "sem limite de verdade", answer: ["20000", "360", "180", "1000", "1000", "1500"] },
    ],
  },
  "driver-da-chocadeira": {
    accept: [
      // Sem função auxiliar, com o sinal tirado na mão e arredondamento para o mais próximo.
      {
        answer: `Resultado tmp117_inicia(void) {
    uint8_t d[2] = {0, 0};
    if (i2c_le(0x48, 0x0F, d, sizeof d) == false) return T_AUSENTE;
    if ((d[0] & 0x0F) == 0x01 && d[1] == 0x17) return T_OK;
    return T_OUTRO;
}

Resultado tmp117_le(int32_t *mc) {
    uint8_t d[2];
    if (!i2c_le(0x48, 0, d, 2)) return T_AUSENTE;
    int32_t v = d[0] * 256 + d[1];
    if (v == 32768) return T_SEM_DADO;
    if (v > 32767) v -= 65536;
    if (v < -7040 || v > 19200) return T_FORA;
    int32_t milesimos = v * 78125;
    milesimos = (milesimos + (v < 0 ? -5000 : 5000)) / 10000;
    *mc = milesimos;
    return T_OK;
}

bool aquecedor(bool ligado, Resultado r, int32_t mc) {
    if (ligado) return r == T_OK && mc <= 37700;
    return r == T_OK && mc < 37300;
}
`,
      },
    ],
    reject: [
      { why: "bytes na ordem trocada", swap: [["b[0] << 8 | b[1]", "b[1] << 8 | b[0]"]] },
      { why: "ignora o sinal", swap: [["(int32_t)(int16_t)bruto", "(int32_t)bruto"]] },
      {
        why: "não confere se o sensor respondeu",
        swap: [
          [
            "    if (!le16(0x00, &bruto)) {\n        return T_AUSENTE;\n    }\n",
            "    le16(0x00, &bruto);\n",
          ],
        ],
      },
      {
        why: "entrega -256 °C no primeiro instante",
        swap: [["    if (bruto == 0x8000) {\n        return T_SEM_DADO;\n    }\n", ""]],
      },
      {
        why: "recusa outra revisão do mesmo chip",
        swap: [["(id & 0x0FFF) == 0x117", "id == 0x117"]],
      },
      {
        why: "compara só o byte de baixo",
        swap: [["(id & 0x0FFF) == 0x117", "(id & 0xFF) == 0x17"]],
      },
      {
        why: "aceita qualquer chip que responda",
        swap: [["(id & 0x0FFF) == 0x117 ? T_OK : T_OUTRO", "T_OK"]],
      },
      {
        why: "escreve em mc antes de conferir a faixa",
        swap: [["    if (valor < -55000", "    *mc = valor;\n    if (valor < -55000"]],
      },
      { why: "não confere o lado frio da faixa", swap: [["valor < -55000 || ", ""]] },
      { why: "não confere o lado quente da faixa", swap: [[" || valor > 150000", ""]] },
      { why: "arredonda a constante para 7", swap: [["* 125 / 16", "* 7"]] },
      { why: "sem histerese", swap: [["    return ligado;\n", "    return mc < 37500;\n"]] },
      {
        why: "liga com o sensor morto",
        swap: [["    if (r != T_OK) {\n        return false;\n    }\n", ""]],
      },
      {
        why: "na dúvida, mantém como estava",
        swap: [
          [
            "    if (r != T_OK) {\n        return false;\n",
            "    if (r != T_OK) {\n        return ligado;\n",
          ],
        ],
      },
    ],
  },
};
