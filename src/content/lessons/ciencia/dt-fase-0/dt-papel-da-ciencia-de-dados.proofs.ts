import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt01-calculo-custo-esperado": {
    accept: [{ answer: "270" }, { answer: "270.0" }, { answer: "270,0" }],
    reject: [
      { why: "respondeu a probabilidade em percentual em vez do custo esperado", answer: "18" },
      { why: "respondeu o prejuízo total sem multiplicar pela probabilidade", answer: "1500" },
    ],
  },
  "dt01-py-decidir-aquecedor": {
    accept: [
      {
        answer: `def decidir_protecao(prob_geada, custo_ligar, custo_perda):
    if prob_geada is None or not (0.0 <= prob_geada <= 1.0):
        return "invalido"
    esperado = prob_geada * custo_perda
    return "ligar" if esperado >= custo_ligar else "aguardar"`,
      },
    ],
    reject: [
      {
        why: "usa > em vez de >= e falha no empate exato de custos",
        swap: [
          ["prob_geada * custo_perda >= custo_ligar", "prob_geada * custo_perda > custo_ligar"],
        ],
      },
      {
        why: "usa if not prob_geada e trata probabilidade 0.0 como inválida",
        swap: [["prob_geada is None", "not prob_geada"]],
      },
      {
        why: "não rejeita probabilidade maior que 1.0",
        swap: [[" or prob_geada > 1.0", ""]],
      },
      {
        why: "solução preguiçosa que retorna sempre ligar",
        answer: `def decidir_protecao(prob_geada, custo_ligar, custo_perda):
    return "ligar"`,
      },
    ],
  },
  "dt01-achar-vies-pos-fato": {
    accept: [{ answer: ["4", "5"] }, { answer: ["5", "4"] }],
    reject: [
      { why: "marcou apenas a remoção de talhões e esqueceu a troca de métrica", answer: ["4"] },
      { why: "marcou a conclusão final junto com os ajustes", answer: ["4", "5", "6"] },
    ],
  },
  "dt01-py-priorizar-talhoes": {
    accept: [
      {
        answer: `def priorizar_talhoes(registros):
    validos = [
        (r["prob_geada"] * r["custo_perda"] - r["custo_ligar"], r["talhao"])
        for r in registros
        if r.get("prob_geada") is not None and 0.0 <= r["prob_geada"] <= 1.0
    ]
    positivos = [item for item in validos if item[0] > 0]
    positivos.sort(key=lambda x: (-x[0], x[1]))
    return [nome for _, nome in positivos]`,
      },
    ],
    reject: [
      {
        why: "aceita ganho igual a zero (>= 0) em vez de estritamente positivo",
        swap: [["if ganho > 0:", "if ganho >= 0:"]],
      },
      {
        why: "não desempata por nome em ordem alfabética crescente",
        swap: [
          [
            "candidatos.sort(key=lambda item: (-item[0], item[1]))",
            "candidatos.sort(key=lambda item: -item[0])",
          ],
        ],
      },
      {
        why: "não ignora probabilidades maiores que 1.0",
        swap: [[" or p > 1.0", ""]],
      },
      {
        why: "solução preguiçosa com lista fixa",
        answer: `def priorizar_talhoes(registros):
    return ["T-03", "T-01"]`,
      },
    ],
  },
};
