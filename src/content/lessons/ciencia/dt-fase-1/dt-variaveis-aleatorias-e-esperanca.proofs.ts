import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-va-numero-esperanca": {
    accept: [{ answer: "16" }, { answer: "16.0" }, { answer: "16,0" }],
    reject: [
      { why: "fez média simples (0 + 40 + 200) / 3 ignorando as probabilidades", answer: "80" },
      { why: "esqueceu a parcela 200 * 0.05", answer: "6" },
    ],
  },
  "dt-va-prever-escala": {
    accept: [{ answer: "5.0\n20.0" }, { answer: "5,0\n20,0" }],
    reject: [
      { why: "multiplicou a variância por 2 em vez de 4", answer: "5.0\n10.0" },
      { why: "somou +10 na variância", answer: "5.0\n30.0" },
    ],
  },
  "dt-va-codigo-esperanca-variancia": {
    accept: [
      {
        answer: `import math

def momentos_discretos(valores, probs):
    if len(valores) == 0 or len(valores) != len(probs):
        raise ValueError("tamanho inválido")
    if min(probs) < 0 or abs(sum(probs) - 1.0) > 1e-6:
        raise ValueError("probs inválidas")
    ex = sum(x * p for x, p in zip(valores, probs))
    ex2 = sum((x * x) * p for x, p in zip(valores, probs))
    var = max(0.0, ex2 - ex * ex)
    return (ex, var, math.sqrt(var))`,
      },
    ],
    reject: [
      {
        why: "esquece de multiplicar (v - esperanca)**2 pela probabilidade p",
        swap: [
          [
            "sum(((v - esperanca) ** 2) * p for v, p in zip(valores, probs))",
            "sum((v - esperanca) ** 2 for v in valores) / len(valores)",
          ],
        ],
      },
      {
        why: "não valida soma das probabilidades diferente de 1",
        swap: [
          [
            'if any(p < 0 for p in probs) or abs(sum(probs) - 1.0) > 1e-6:\n        raise ValueError("probabilidades inválidas")',
            "pass",
          ],
        ],
      },
      {
        why: "solução preguiçosa que devolve tupla fixa",
        answer: `def momentos_discretos(valores, probs):
    return (24.5, 39624.75, 199.06)`,
      },
    ],
  },
  "dt-va-achar-correlacao": {
    accept: [{ answer: ["9"] }],
    reject: [
      { why: "marcou o numerador que está correto", answer: ["6"] },
      { why: "marcou den_x que está correto", answer: ["7"] },
    ],
  },
  "dt-va-codigo-pearson": {
    accept: [
      {
        answer: `import math

def correlacao_pearson(xs, ys):
    n = len(xs)
    if n != len(ys) or n < 2:
        raise ValueError("inválido")
    mx = sum(xs) / n
    my = sum(ys) / n
    dx = [x - mx for x in xs]
    dy = [y - my for y in ys]
    vx = math.sqrt(sum(a * a for a in dx))
    vy = math.sqrt(sum(b * b for b in dy))
    if vx == 0 or vy == 0:
        return 0.0
    return sum(a * b for a, b in zip(dx, dy)) / (vx * vy)`,
      },
    ],
    reject: [
      {
        why: "esquece a raiz quadrada no denominador",
        swap: [["den = math.sqrt(sx * sy)", "den = sx * sy"]],
      },
      {
        why: "não trata série constante (den == 0) e quebra com ZeroDivisionError",
        swap: [["if den == 0:\n        return 0.0\n    ", ""]],
      },
      {
        why: "não valida tamanho menor que 2",
        swap: [["if len(xs) != len(ys) or len(xs) < 2:", "if len(xs) != len(ys):"]],
      },
      {
        why: "solução preguiçosa que devolve 1.0 fixo",
        answer: `def correlacao_pearson(xs, ys):
    return 1.0`,
      },
    ],
  },
  "dt-va-lacunas-lln": {
    accept: [{ answer: ["0.70", "0.95", "500"] }, { answer: ["0.7", "0.95", "500"] }],
    reject: [
      {
        why: "usou a probabilidade individual 0.25 em vez da acumulada 0.95",
        answer: ["0.70", "0.25", "500"],
      },
      { why: "trocou o último valor por 0.05", answer: ["0.70", "0.95", "0.05"] },
    ],
  },
  "dt-va-desafio-convergencia": {
    accept: [
      {
        answer: `import random

def simular_convergencia(valores, probs, tamanhos, semente=11):
    if not valores or len(valores) != len(probs):
        raise ValueError("inválido")
    if any(p < 0 for p in probs) or abs(sum(probs) - 1.0) > 1e-6:
        raise ValueError("probs inválidas")
    if any(n <= 0 for n in tamanhos):
        raise ValueError("tamanhos inválidos")
    esperado = sum(v * p for v, p in zip(valores, probs))
    saida = []
    for n in tamanhos:
        rng = random.Random(semente)
        amostra = rng.choices(valores, weights=probs, k=n)
        media = sum(amostra) / n
        saida.append((n, round(media, 2), round(abs(media - esperado), 2)))
    return {"esperado": esperado, "resultados": saida}`,
      },
    ],
    reject: [
      {
        why: "não valida tamanho <= 0",
        swap: [
          [
            'if any(n <= 0 for n in tamanhos):\n        raise ValueError("tamanhos devem ser positivos")',
            "pass",
          ],
        ],
      },
      {
        why: "reutiliza o mesmo rng entre tamanhos em vez de reiniciar com a semente",
        swap: [
          [
            "resultados = []\n    for n in tamanhos:\n        rng = random.Random(semente)",
            "resultados = []\n    rng = random.Random(semente)\n    for n in tamanhos:",
          ],
        ],
      },
      {
        why: "solução preguiçosa com dicionário fixo",
        answer: `def simular_convergencia(valores, probs, tamanhos, semente=11):
    return {"esperado": 24.5, "resultados": [(50, 2.0, 22.5), (5000, 25.43, 0.93)]}`,
      },
    ],
  },
};
