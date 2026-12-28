import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-cerca-dos-suspeitos": {
    accept: [
      {
        swap: [
          ["q1 - 1.5 * iqr", "q1 - iqr * 3 / 2"],
          ["q3 + 1.5 * iqr", "q3 + iqr + iqr / 2"],
        ],
      },
      // Calcula o IQR de novo, por extenso.
      {
        swap: [
          ["q1 - 1.5 * iqr", "2.5 * q1 - 1.5 * q3"],
          ["q3 + 1.5 * iqr", "q3 + 1.5 * (q3 - q1)"],
        ],
      },
    ],
    reject: [
      {
        why: "cerca de 1 IQR: acusa quem está em 1,5",
        swap: [
          ["q1 - 1.5 * iqr", "q1 - iqr"],
          ["q3 + 1.5 * iqr", "q3 + iqr"],
        ],
      },
      {
        why: "cerca larga demais, de 3 IQR",
        swap: [
          ["q1 - 1.5 * iqr", "q1 - 3 * iqr"],
          ["q3 + 1.5 * iqr", "q3 + 3 * iqr"],
        ],
      },
      { why: "só arrumou o lado de cima", swap: [["q1 - 1.5 * iqr", "q1"]] },
      { why: "não acusa valor baixo", swap: [["q1 - 1.5 * iqr", "min(leituras)"]] },
      {
        why: "mede a partir da mediana, e não dos quartis",
        swap: [
          ["q1 - 1.5 * iqr", "q2 - 1.5 * iqr"],
          ["q3 + 1.5 * iqr", "q2 + 1.5 * iqr"],
        ],
      },
      {
        why: "acusa quem está em cima da cerca",
        swap: [["x < baixo or x > alto", "x <= baixo or x >= alto"]],
      },
    ],
  },
  "vazamento-de-madrugada": {
    accept: [{ answer: "13,7" }, { answer: "13.73" }, { answer: "14%" }],
    reject: [
      { why: "repetiu o número do manual", answer: "95" },
      { why: "esqueceu que o vazamento é raro: 95 em 98", answer: "96,9" },
      { why: "deu a chance de vazamento antes do alarme", answer: "0,5" },
      { why: "respondeu em fração", answer: "0,137" },
    ],
  },
  "o-que-o-visor-promete": {
    accept: [{ answer: "42,9" }, { answer: "43" }, { answer: "42.88 mV" }],
    reject: [
      { why: "esqueceu os dígitos", answer: "39,9" },
      { why: "leu 3 dígitos como 3% ", answer: "189" },
      { why: "tomou o dígito como 0,01 V", answer: "69,9" },
      { why: "só os dígitos", answer: "3" },
    ],
  },
  "o-que-a-media-nao-conserta": {
    accept: [
      { answer: "1 0.2 0.4\n4 0.1 0.4\n100 0.02 0.4" },
      { answer: "1 0,2 0,4\n4 0,1 0,4\n100 0,02 0,4" },
    ],
    reject: [
      { why: "acha que o erro fixo também cai", answer: "1 0.2 0.4\n4 0.1 0.2\n100 0.02 0.04" },
      { why: "divide por N, e não pela raiz", answer: "1 0.2 0.4\n4 0.05 0.4\n100 0.002 0.4" },
    ],
  },
  "quantas-leituras-pedir": {
    accept: [{ answer: "100" }],
    reject: [
      { why: "parou na raiz", answer: "10" },
      { why: "esqueceu o fator 2", answer: "25" },
    ],
  },
  "quantas-vezes-sem-falhar": {
    accept: [{ answer: "59" }],
    reject: [
      { why: "um ciclo de 20 não garante nada", answer: "20" },
      { why: "arredondou para baixo", answer: "58" },
    ],
  },
  "calibre-e-diga-o-erro": {
    accept: [
      // Mínimos quadrados à mão.
      {
        answer: `def ajustar(leituras, referencias):
    n = len(leituras)
    mx = sum(leituras) / n
    my = sum(referencias) / n
    cima = sum((x - mx) * (y - my) for x, y in zip(leituras, referencias))
    baixo = sum((x - mx) ** 2 for x in leituras)
    ganho = cima / baixo
    return [ganho, my - ganho * mx]

def corrigir(leitura, ganho, offset):
    return offset + leitura * ganho

def pior_erro(leituras, referencias):
    ganho, offset = ajustar(leituras, referencias)
    pior = 0
    for x, r in zip(leituras, referencias):
        e = corrigir(x, ganho, offset) - r
        if e < 0:
            e = -e
        if e > pior:
            pior = e
    return pior
`,
      },
      {
        swap: [
          [
            "    reta = statistics.linear_regression(leituras, referencias)\n    return reta.slope, reta.intercept",
            "    return statistics.linear_regression(leituras, referencias)",
          ],
          ["max(abs(e) for e in erros)", "max(max(erros), -min(erros))"],
        ],
      },
    ],
    reject: [
      {
        why: "reta ao contrário: da referência para a leitura",
        swap: [
          ["linear_regression(leituras, referencias)", "linear_regression(referencias, leituras)"],
        ],
      },
      {
        why: "o par saiu trocado",
        swap: [["return reta.slope, reta.intercept", "return reta.intercept, reta.slope"]],
      },
      {
        why: "arredonda o valor corrigido",
        swap: [["return ganho * leitura + offset", "return round(ganho * leitura + offset, 2)"]],
      },
      {
        why: "arredonda o pior erro",
        swap: [["max(abs(e) for e in erros)", "round(max(abs(e) for e in erros), 2)"]],
      },
      { why: "esquece o offset", swap: [["ganho * leitura + offset", "ganho * leitura"]] },
      { why: "subtrai o offset", swap: [["ganho * leitura + offset", "ganho * leitura - offset"]] },
      {
        why: "aplica o offset antes do ganho",
        swap: [["ganho * leitura + offset", "ganho * (leitura + offset)"]],
      },
      { why: "não enxerga erro para baixo", swap: [["max(abs(e) for e in erros)", "max(erros)"]] },
      {
        why: "devolve o erro médio, e não o pior",
        swap: [["max(abs(e) for e in erros)", "sum(abs(e) for e in erros) / len(erros)"]],
      },
      {
        why: "liga o primeiro e o último ponto e ignora os do meio",
        swap: [
          [
            "    reta = statistics.linear_regression(leituras, referencias)\n    return reta.slope, reta.intercept",
            "    g = (referencias[-1] - referencias[0]) / (leituras[-1] - leituras[0])\n    return g, referencias[0] - g * leituras[0]",
          ],
        ],
      },
      {
        why: "arredonda o ganho no caminho",
        swap: [
          [
            "return reta.slope, reta.intercept",
            "return round(reta.slope, 1), round(reta.intercept, 1)",
          ],
        ],
      },
    ],
  },
};
