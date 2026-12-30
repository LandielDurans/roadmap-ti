import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-prob-numero-uniao": {
    accept: [{ answer: "0.16" }, { answer: "0,16" }],
    reject: [
      { why: "somou sem descontar a interseção (0.12 + 0.05)", answer: "0.17" },
      { why: "descontou a interseção duas vezes", answer: "0.15" },
    ],
  },
  "dt-prob-prever-condicional": {
    accept: [{ answer: "0.67\n0.4" }, { answer: "0,67\n0,4" }],
    reject: [
      { why: "inverteu as duas linhas achando P(A|B) == P(B|A)", answer: "0.4\n0.67" },
      { why: "dividiu pelo total de 10 registros em vez do subconjunto", answer: "0.2\n0.2" },
    ],
  },
  "dt-prob-codigo-risco-conjunto": {
    accept: [
      {
        answer: `def risco_simultaneo(p_a, p_b_dado_a=None, p_b=None):
    segundo = p_b if p_b_dado_a is None else p_b_dado_a
    if segundo is None:
        raise ValueError("falta segundo termo")
    if p_a < 0 or p_a > 1 or segundo < 0 or segundo > 1:
        raise ValueError("probabilidade inválida")
    return p_a * segundo`,
      },
    ],
    reject: [
      {
        why: "usa truthiness `if p_b_dado_a:` e falha quando p_b_dado_a é 0.0",
        swap: [["if p_b_dado_a is not None:", "if p_b_dado_a:"]],
      },
      {
        why: "ignora p_b_dado_a e multiplica sempre por p_b",
        answer: `def risco_simultaneo(p_a, p_b_dado_a=None, p_b=None):
    if p_b is None:
        return p_a * (p_b_dado_a or 0.0)
    return p_a * p_b`,
      },
      {
        why: "não valida probabilidade fora de [0, 1]",
        answer: `def risco_simultaneo(p_a, p_b_dado_a=None, p_b=None):
    if p_b_dado_a is not None:
        return p_a * p_b_dado_a
    if p_b is None:
        raise ValueError("falta p_b")
    return p_a * p_b`,
      },
      {
        why: "solução preguiçosa que devolve valor fixo",
        answer: `def risco_simultaneo(p_a, p_b_dado_a=None, p_b=None):
    return 0.02`,
      },
    ],
  },
  "dt-prob-numero-prob-total": {
    accept: [{ answer: "0.0944" }, { answer: "0,0944" }],
    reject: [
      { why: "calculou apenas o ramo verdadeiro positivo (0.0368)", answer: "0.0368" },
      { why: "somou as condicionais diretamente (0.92 + 0.06)", answer: "0.98" },
    ],
  },
  "dt-prob-achar-bayes": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "marcou o numerador vp que está correto", answer: ["2"] },
      { why: "marcou a divisão final que está correta", answer: ["7"] },
    ],
  },
  "dt-prob-codigo-bayes-alerta": {
    accept: [
      {
        answer: `def posterior_alerta(taxa_base, sensibilidade, falso_alarme):
    vp = sensibilidade * taxa_base
    fp = falso_alarme * (1 - taxa_base)
    return 0.0 if vp + fp == 0 else vp / (vp + fp)`,
      },
    ],
    reject: [
      {
        why: "usa taxa_base no lugar de (1 - taxa_base) nos falsos positivos",
        swap: [["(1.0 - taxa_base) * falso_alarme", "taxa_base * falso_alarme"]],
      },
      {
        why: "não trata denominador zero e lança ZeroDivisionError",
        swap: [["if denominador == 0:\n        return 0.0\n    ", ""]],
      },
      {
        why: "arredonda dentro da função para 2 casas",
        swap: [["return numerador / denominador", "return round(numerador / denominador, 2)"]],
      },
      {
        why: "solução preguiçosa com valor fixo",
        answer: `def posterior_alerta(taxa_base, sensibilidade, falso_alarme):
    return 0.2794`,
      },
    ],
  },
  "dt-prob-lacunas-montecarlo": {
    accept: [
      { answer: ["Random", "geada", "fa"] },
      { answer: ["Random", "geada", "falso_alarme"] },
    ],
    reject: [
      { why: "usou seed em vez da classe Random", answer: ["seed", "geada", "fa"] },
      {
        why: "inverteu a condição usando alerta em vez de geada",
        answer: ["Random", "alerta", "fa"],
      },
    ],
  },
  "dt-prob-desafio-sensores": {
    accept: [
      {
        answer: `def atualizar_posterior(taxa_base, leituras):
    prob = float(taxa_base)
    for sens, fa, disparou in leituras:
        if disparou:
            a, b = sens, fa
        else:
            a, b = 1 - sens, 1 - fa
        den = prob * a + (1 - prob) * b
        if den == 0:
            return 0.0
        prob = (prob * a) / den
    return prob`,
      },
    ],
    reject: [
      {
        why: "ignora o caso disparou=False e aplica sempre (sens, fa)",
        swap: [
          ["p_dado_geada = sens if disparou else 1.0 - sens", "p_dado_geada = sens"],
          ["p_dado_seca = fa if disparou else 1.0 - fa", "p_dado_seca = fa"],
        ],
      },
      {
        why: "não atualiza sequencialmente e recalcula usando sempre taxa_base original",
        swap: [
          [
            "num = p * p_dado_geada\n        den = num + (1.0 - p) * p_dado_seca",
            "num = taxa_base * p_dado_geada\n        den = num + (1.0 - taxa_base) * p_dado_seca",
          ],
        ],
      },
      {
        why: "não trata denominador zero",
        swap: [["if den == 0:\n            return 0.0\n        ", ""]],
      },
      {
        why: "solução preguiçosa com valor fixo",
        answer: `def atualizar_posterior(taxa_base, leituras):
    return 0.9071`,
      },
    ],
  },
};
