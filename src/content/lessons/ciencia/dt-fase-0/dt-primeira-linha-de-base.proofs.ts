import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-base-num-majoritaria": {
    accept: [{ answer: "92" }, { answer: "92.0" }],
    reject: [
      { why: "calculou a taxa da classe minoritária (8%) em vez da majoritária", answer: "8" },
      { why: "entregou proporção 0.92 em vez de porcentagem", answer: "0.92" },
    ],
  },
  "dt-base-py-preditor-constante": {
    accept: [
      {
        answer: `import statistics

def avaliar_constante(treino, validacao, metodo="mediana"):
    if len(treino) == 0 or len(validacao) == 0:
        raise ValueError("vazio")
    if metodo not in ("media", "mediana"):
        raise ValueError("metodo invalido")
    centro = statistics.mean(treino) if metodo == "media" else statistics.median(treino)
    erros = [abs(y - centro) for y in validacao]
    return {"predicao": centro, "mae": sum(erros) / len(erros)}`,
      },
    ],
    reject: [
      {
        why: "vaza dados da validação ao calcular mediana sobre treino + validacao",
        swap: [["statistics.median(treino)", "statistics.median(treino + validacao)"]],
      },
      {
        why: "usa média mesmo quando metodo é mediana",
        swap: [["predicao = statistics.median(treino)", "predicao = statistics.mean(treino)"]],
      },
      {
        why: "não rejeita método desconhecido e cai na mediana silenciosamente",
        swap: [
          [
            `    elif metodo == "mediana":
        predicao = statistics.median(treino)
    else:
        raise ValueError("metodo deve ser 'media' ou 'mediana'")`,
            `    else:
        predicao = statistics.median(treino)`,
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo dicionário fixo",
        answer: `def avaliar_constante(treino, validacao, metodo="mediana"):
    return {"predicao": 3.5, "mae": 0.8333}`,
      },
    ],
  },
  "dt-base-prever-persistencia": {
    accept: [{ answer: "[1.0, 2.0, 3.0]\n2.0" }],
    reject: [
      {
        why: "usou erro com sinal em vez de abs()",
        answer: "[-1.0, 2.0, -3.0]\n-0.6666666666666666",
      },
      { why: "incluiu o primeiro elemento com erro zero", answer: "[0.0, 1.0, 2.0, 3.0]\n1.5" },
    ],
  },
  "dt-base-py-heuristica-geada": {
    accept: [
      {
        answer: `def avaliar_heuristica(noites, limiar_temp):
    if len(noites) == 0:
        raise ValueError("vazio")
    acertos = sum(1 for n in noites if (n["temp_18h"] <= limiar_temp) == n["geada"])
    falsos = sum(1 for n in noites if (n["temp_18h"] <= limiar_temp) and not n["geada"])
    perdidas = sum(1 for n in noites if not (n["temp_18h"] <= limiar_temp) and n["geada"])
    return {"acertos": acertos, "falsos_alarmes": falsos, "geadas_perdidas": perdidas}`,
      },
    ],
    reject: [
      {
        why: "usa < em vez de <= e erra no limiar exato",
        swap: [['n["temp_18h"] <= limiar_temp', 'n["temp_18h"] < limiar_temp']],
      },
      {
        why: "troca falsos_alarmes por geadas_perdidas",
        swap: [
          [
            `        elif previsto and not real:
            falsos_alarmes += 1
        else:
            geadas_perdidas += 1`,
            `        elif previsto and not real:
            geadas_perdidas += 1
        else:
            falsos_alarmes += 1`,
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo contagens fixas",
        answer: `def avaliar_heuristica(noites, limiar_temp):
    return {"acertos": 2, "falsos_alarmes": 1, "geadas_perdidas": 1}`,
      },
    ],
  },
  "dt-base-achar-vazamento-baseline": {
    accept: [{ answer: ["5"] }],
    reject: [
      { why: "marcou o fatiamento do treino em vez do cálculo da mediana", answer: ["3"] },
      { why: "marcou o cálculo do MAE em vez do vazamento", answer: ["6"] },
    ],
  },
  "dt-base-py-comparar-baselines": {
    accept: [
      {
        answer: `import math
import statistics

def comparar_baselines(treino_por_estacao, validacao):
    if len(validacao) == 0:
        raise ValueError("vazio")
    erros_med = []
    erros_pers = []
    for item in validacao:
        est = item["estacao"]
        hist = treino_por_estacao.get(est)
        if not hist:
            raise ValueError("sem treino")
        erros_med.append(abs(item["temp_real"] - statistics.median(hist)))
        erros_pers.append(abs(item["temp_real"] - item["temp_ontem"]))
    m_med = sum(erros_med) / len(erros_med)
    m_pers = sum(erros_pers) / len(erros_pers)
    if math.isclose(m_med, m_pers, abs_tol=1e-9):
        venc = "empate"
    elif m_med < m_pers:
        venc = "mediana"
    else:
        venc = "persistencia"
    return {"mae_mediana": m_med, "mae_persistencia": m_pers, "vencedor": venc}`,
      },
    ],
    reject: [
      {
        why: "usa média em vez de mediana por estação",
        swap: [
          [
            "statistics.median(treino_por_estacao[est])",
            "statistics.mean(treino_por_estacao[est])",
          ],
        ],
      },
      {
        why: "inverte o vencedor escolhendo o maior MAE",
        swap: [["elif mae_mediana < mae_persistencia:", "elif mae_mediana > mae_persistencia:"]],
      },
      {
        why: "não trata empate e devolve sempre persistencia quando iguais",
        swap: [
          [
            `    if math.isclose(mae_mediana, mae_persistencia, abs_tol=1e-9):
        vencedor = "empate"
    elif mae_mediana < mae_persistencia:`,
            `    if mae_mediana < mae_persistencia:`,
          ],
        ],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def comparar_baselines(treino_por_estacao, validacao):
    return {"mae_mediana": 3.5, "mae_persistencia": 0.5, "vencedor": "persistencia"}`,
      },
    ],
  },
};
