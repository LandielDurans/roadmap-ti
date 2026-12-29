import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt03-achar-mutacao": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "marcou o cálculo do meio em vez do método sort", answer: ["4"] },
      { why: "marcou duas linhas quando só a linha 3 altera a lista", answer: ["2", "3"] },
    ],
  },
  "dt03-prever-isclose": {
    accept: [{ answer: "False\nTrue" }],
    reject: [
      { why: "assumiu que 0.1 + 0.1 + 0.1 == 0.3 é True", answer: "True\nTrue" },
      { why: "inverteu os resultados", answer: "True\nFalse" },
    ],
  },
  "dt03-py-somar-validos": {
    accept: [
      {
        answer: `import math

def somar_leituras_validas(leituras):
    filtrados = []
    for valor in leituras:
        if valor is None or isinstance(valor, bool):
            continue
        if math.isfinite(valor):
            filtrados.append(valor)
    return math.fsum(filtrados)`,
      },
    ],
    reject: [
      {
        why: "usa sum em vez de math.fsum e perde o 1.0 em escalas diferentes",
        swap: [["return math.fsum(validos)", "return sum(validos)"]],
      },
      {
        why: "não filtra booleanos e soma True como 1.0",
        swap: [[" and not isinstance(x, bool)", ""]],
      },
      {
        why: "não filtra inf usando apenas not math.isnan",
        swap: [["math.isfinite(x)", "not math.isnan(x)"]],
      },
      {
        why: "solução preguiçosa devolvendo valor fixo",
        answer: `def somar_leituras_validas(leituras):
    return 1.0`,
      },
    ],
  },
  "dt03-py-media-aparada": {
    accept: [
      {
        answer: `import math
import statistics

def media_aparada(leituras):
    limpos = []
    for v in leituras:
        if v is not None and not isinstance(v, bool) and math.isfinite(v):
            limpos.append(v)
    if len(limpos) < 3:
        return None
    limpos.sort()
    return statistics.mean(limpos[1:-1])`,
      },
    ],
    reject: [
      {
        why: "ordena leituras no lugar e muta a lista original",
        answer: `import math
import statistics

def media_aparada(leituras):
    leituras.sort()
    if len(leituras) < 3:
        return None
    return statistics.mean(leituras[1:-1])`,
      },
      {
        why: "não apara o maior valor (usa validos[1:] em vez de validos[1:-1])",
        swap: [["validos[1:-1]", "validos[1:]"]],
      },
      {
        why: "solução preguiçosa devolvendo 3.5",
        answer: `def media_aparada(leituras):
    return 3.5`,
      },
    ],
  },
  "dt03-lacunas-precondicao": {
    accept: [{ answer: ["list[float]", "raise", "ValueError"] }],
    reject: [
      {
        why: "usou assert em vez de raise ValueError",
        answer: ["list[float]", "assert", "ValueError"],
      },
      { why: "usou return em vez de raise", answer: ["list[float]", "return", "ValueError"] },
    ],
  },
  "dt03-py-normalizar-min-max": {
    accept: [
      {
        answer: `import math

def normalizar_min_max(leituras):
    limpos = [
        v for v in leituras
        if v is not None and not isinstance(v, bool) and math.isfinite(v)
    ]
    if len(limpos) == 0:
        return []
    lo, hi = min(limpos), max(limpos)
    if math.isclose(lo, hi, abs_tol=1e-9):
        return [0.0] * len(limpos)
    return [(v - lo) / (hi - lo) for v in limpos]`,
      },
    ],
    reject: [
      {
        why: "não trata o caso em que todos os valores são iguais e falha com ZeroDivisionError",
        swap: [
          [
            "    if math.isclose(minimo, maximo, abs_tol=1e-9):\n        return [0.0 for _ in validos]\n",
            "",
          ],
        ],
      },
      {
        why: "não trata lista vazia antes de chamar min()",
        swap: [["    if not validos:\n        return []\n", ""]],
      },
      {
        why: "não filtra booleanos e aceita True como 1.0",
        swap: [[" and not isinstance(x, bool)", ""]],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def normalizar_min_max(leituras):
    return [0.0, 0.5, 1.0, 0.25]`,
      },
    ],
  },
};
