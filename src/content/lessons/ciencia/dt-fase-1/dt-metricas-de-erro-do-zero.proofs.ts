import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-met-prever-mae-rmse": {
    accept: [{ answer: "1.0 2.0" }],
    reject: [
      { why: "achou que RMSE era igual ao MAE", answer: "1.0 1.0" },
      { why: "esqueceu de tirar a raiz quadrada e imprimiu MSE", answer: "1.0 4.0" },
    ],
  },
  "dt-met-py-regressao": {
    accept: [
      {
        answer: `import math

def metricas_regressao(y_real, y_pred):
    if len(y_real) == 0 or len(y_real) != len(y_pred):
        raise ValueError("inválido")
    n = len(y_real)
    mae = math.fsum(abs(a - b) for a, b in zip(y_real, y_pred)) / n
    ss_res = math.fsum((a - b) ** 2 for a, b in zip(y_real, y_pred))
    mse = ss_res / n
    rmse = math.sqrt(mse)
    media = math.fsum(y_real) / n
    ss_tot = math.fsum((a - media) ** 2 for a in y_real)
    if math.isclose(ss_tot, 0.0, abs_tol=1e-12):
        r2 = 1.0 if math.isclose(ss_res, 0.0, abs_tol=1e-12) else 0.0
    else:
        r2 = 1.0 - ss_res / ss_tot
    return {"mae": mae, "mse": mse, "rmse": rmse, "r2": r2}`,
      },
    ],
    reject: [
      {
        why: "trava R² em 0.0 com max(0.0, ...) e erra casos negativos",
        swap: [["r2 = 1.0 - (ss_res / ss_tot)", "r2 = max(0.0, 1.0 - (ss_res / ss_tot))"]],
      },
      {
        why: "devolve MSE no lugar de RMSE sem raiz quadrada",
        swap: [["rmse = math.sqrt(mse)", "rmse = mse"]],
      },
      {
        why: "não trata ss_tot == 0 e falha com ZeroDivisionError",
        swap: [
          [
            "    if math.isclose(ss_tot, 0.0, abs_tol=1e-12):\n        r2 = 1.0 if math.isclose(ss_res, 0.0, abs_tol=1e-12) else 0.0\n    else:\n        r2 = 1.0 - (ss_res / ss_tot)",
            "    r2 = 1.0 - (ss_res / ss_tot)",
          ],
        ],
      },
      {
        why: "solução preguiçosa com valores fixos",
        answer: `def metricas_regressao(y_real, y_pred):
    return {"mae": 1.0, "mse": 4.0, "rmse": 2.0, "r2": 0.2}`,
      },
    ],
  },
  "dt-met-lacunas-f1": {
    accept: [{ answer: ["fp", "fn", "2"] }],
    reject: [
      { why: "trocou fp e fn entre precisão e revocação", answer: ["fn", "fp", "2"] },
      { why: "esqueceu o fator 2 na média harmônica", answer: ["fp", "fn", "1"] },
    ],
  },
  "dt-met-achar-erro-metrica": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "marcou a linha da precisão que está certa", answer: ["2"] },
      { why: "marcou a linha do F1 que está certa", answer: ["4"] },
    ],
  },
  "dt-met-py-confusao-f1": {
    accept: [
      {
        answer: `def avaliar_binario(y_real, y_pred):
    if len(y_real) == 0 or len(y_real) != len(y_pred):
        raise ValueError("inválido")
    vp = sum(1 for r, p in zip(y_real, y_pred) if r == 1 and p == 1)
    fp = sum(1 for r, p in zip(y_real, y_pred) if r == 0 and p == 1)
    vn = sum(1 for r, p in zip(y_real, y_pred) if r == 0 and p == 0)
    fn = sum(1 for r, p in zip(y_real, y_pred) if r == 1 and p == 0)
    acc = (vp + vn) / len(y_real)
    prec = vp / (vp + fp) if (vp + fp) else 0.0
    rec = vp / (vp + fn) if (vp + fn) else 0.0
    f1 = 2 * prec * rec / (prec + rec) if (prec + rec) else 0.0
    return {"vp": vp, "fp": fp, "vn": vn, "fn": fn, "acuracia": acc, "precisao": prec, "revocacao": rec, "f1": f1}`,
      },
    ],
    reject: [
      {
        why: "não protege divisão por zero quando modelo nunca prevê 1",
        swap: [["vp / (vp + fp) if (vp + fp) > 0 else 0.0", "vp / (vp + fp)"]],
      },
      {
        why: "usa média aritmética no lugar da média harmônica no F1",
        swap: [
          [
            "(2 * precisao * revocacao / (precisao + revocacao)) if (precisao + revocacao) > 0 else 0.0",
            "(precisao + revocacao) / 2",
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo zeros",
        answer: `def avaliar_binario(y_real, y_pred):
    return {"vp": 0, "fp": 0, "vn": 0, "fn": 0, "acuracia": 0.0, "precisao": 0.0, "revocacao": 0.0, "f1": 0.0}`,
      },
    ],
  },
  "dt-met-py-comparar-modelos": {
    accept: [
      {
        answer: `def comparar_classificadores(y_real, previsoes_por_modelo):
    if len(y_real) == 0 or len(previsoes_por_modelo) == 0:
        raise ValueError("vazio")
    res = {}
    for nome, yp in previsoes_por_modelo.items():
        if len(yp) != len(y_real):
            raise ValueError("tamanho")
        vp = sum(1 for r, p in zip(y_real, yp) if r == 1 and p == 1)
        fp = sum(1 for r, p in zip(y_real, yp) if r == 0 and p == 1)
        vn = sum(1 for r, p in zip(y_real, yp) if r == 0 and p == 0)
        fn = sum(1 for r, p in zip(y_real, yp) if r == 1 and p == 0)
        acc = (vp + vn) / len(y_real)
        prec = vp / (vp + fp) if (vp + fp) > 0 else 0.0
        rec = vp / (vp + fn) if (vp + fn) > 0 else 0.0
        f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
        res[nome] = {"acuracia": acc, "precisao": prec, "revocacao": rec, "f1": f1}
    ordenados = sorted(res, key=lambda n: (-res[n]["f1"], -res[n]["revocacao"], n))
    return {"melhor": ordenados[0], "metricas": res}`,
      },
    ],
    reject: [
      {
        why: "escolhe o melhor por acurácia em vez de F1",
        swap: [
          ['(-metricas[n]["f1"], -metricas[n]["revocacao"], n)', '(-metricas[n]["acuracia"], n)'],
        ],
      },
      {
        why: "esquece de desempatar F1 pela maior revocação",
        swap: [['(-metricas[n]["f1"], -metricas[n]["revocacao"], n)', '(-metricas[n]["f1"], n)']],
      },
      {
        why: "solução preguiçosa devolvendo sensor fixo",
        answer: `def comparar_classificadores(y_real, previsoes_por_modelo):
    return {"melhor": "sensor", "metricas": {}}`,
      },
    ],
  },
};
