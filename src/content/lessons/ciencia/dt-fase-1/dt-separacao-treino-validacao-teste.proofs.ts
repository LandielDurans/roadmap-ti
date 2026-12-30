import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-sep-prever-estratificacao": {
    accept: [{ answer: "2 18 20" }],
    reject: [
      { why: "errou o total somado", answer: "2 18 100" },
      { why: "inverteu positivos e negativos", answer: "18 2 20" },
    ],
  },
  "dt-sep-achar-vazamento-split": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "marcou a ordenação por data que está correta", answer: ["5"] },
      { why: "marcou o cálculo do ponto de corte", answer: ["7"] },
    ],
  },
  "dt-sep-py-temporal": {
    accept: [
      {
        answer: `def dividir_temporal(registros, data_val, data_teste):
    if not (data_val < data_teste):
        raise ValueError("datas inválidas")
    tr, va, te = [], [], []
    for r in registros:
        d = r["data"]
        if d < data_val:
            tr.append(r)
        elif d < data_teste:
            va.append(r)
        else:
            te.append(r)
    return tr, va, te`,
      },
    ],
    reject: [
      {
        why: "coloca data == data_val no treino em vez da validação",
        swap: [
          ['r["data"] < data_val', 'r["data"] <= data_val'],
          ['data_val <= r["data"] < data_teste', 'data_val < r["data"] < data_teste'],
        ],
      },
      {
        why: "não valida data_val >= data_teste",
        swap: [
          [
            '    if data_val >= data_teste:\n        raise ValueError("data_val deve ser anterior a data_teste")\n',
            "",
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo listas vazias",
        answer: `def dividir_temporal(registros, data_val, data_teste):
    return [], [], []`,
      },
    ],
  },
  "dt-sep-py-grupo": {
    accept: [
      {
        answer: `import random

def dividir_por_grupo(registros, chave_grupo, frac_teste, semente):
    if frac_teste <= 0 or frac_teste >= 1:
        raise ValueError("fração inválida")
    unicos = sorted(set(r[chave_grupo] for r in registros))
    if len(unicos) < 2:
        raise ValueError("poucos grupos")
    random.Random(semente).shuffle(unicos)
    k = max(1, min(len(unicos) - 1, round(len(unicos) * frac_teste)))
    em_teste = set(unicos[:k])
    tr, te = [], []
    for r in registros:
        if r[chave_grupo] in em_teste:
            te.append(r)
        else:
            tr.append(r)
    return tr, te`,
      },
    ],
    reject: [
      {
        why: "divide linha a linha sem agrupar por entidade, vazando T1 entre treino e teste",
        answer: `def dividir_por_grupo(registros, chave_grupo, frac_teste, semente):
    if not (0.0 < frac_teste < 1.0):
        raise ValueError("inválido")
    corte = int(len(registros) * (1 - frac_teste))
    return registros[:corte], registros[corte:]`,
      },
      {
        why: "não valida quando há menos de 2 grupos",
        swap: [
          [
            '    if len(grupos) < 2:\n        raise ValueError("são necessários pelo menos 2 grupos")\n',
            "",
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo tudo no treino",
        answer: `def dividir_por_grupo(registros, chave_grupo, frac_teste, semente):
    return list(registros), []`,
      },
    ],
  },
  "dt-sep-lacunas-auditoria": {
    accept: [{ answer: ["isdisjoint", "max", "min"] }],
    reject: [
      { why: "inverteu min e max na conferência temporal", answer: ["isdisjoint", "min", "max"] },
      { why: "usou intersection em vez de isdisjoint", answer: ["intersection", "max", "min"] },
    ],
  },
  "dt-sep-py-auditar-e-dividir": {
    accept: [
      {
        answer: `def preparar_divisao_temporal(registros, data_val, data_teste):
    if data_val >= data_teste:
        raise ValueError("ordem inválida")
    chaves = {}
    for r in registros:
        k = (r["talhao_id"], r["data"])
        if k not in chaves:
            chaves[k] = r
    unicos = list(chaves.values())
    return {
        "treino": [r for r in unicos if r["data"] < data_val],
        "validacao": [r for r in unicos if data_val <= r["data"] < data_teste],
        "teste": [r for r in unicos if r["data"] >= data_teste],
        "duplicatas_removidas": len(registros) - len(unicos),
    }`,
      },
    ],
    reject: [
      {
        why: "não deduplica e deixa duplicatas_removidas igual a 0",
        answer: `def preparar_divisao_temporal(registros, data_val, data_teste):
    if data_val >= data_teste:
        raise ValueError("ordem inválida")
    return {
        "treino": [r for r in registros if r["data"] < data_val],
        "validacao": [r for r in registros if data_val <= r["data"] < data_teste],
        "teste": [r for r in registros if r["data"] >= data_teste],
        "duplicatas_removidas": 0,
    }`,
      },
      {
        why: "mantém a última ocorrência em vez da primeira ao deduplicar",
        answer: `def preparar_divisao_temporal(registros, data_val, data_teste):
    if data_val >= data_teste:
        raise ValueError("ordem inválida")
    chaves = {(r["talhao_id"], r["data"]): r for r in registros}
    unicos = list(chaves.values())
    return {
        "treino": [r for r in unicos if r["data"] < data_val],
        "validacao": [r for r in unicos if data_val <= r["data"] < data_teste],
        "teste": [r for r in unicos if r["data"] >= data_teste],
        "duplicatas_removidas": len(registros) - len(unicos),
    }`,
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def preparar_divisao_temporal(registros, data_val, data_teste):
    return {"treino": [], "validacao": [], "teste": [], "duplicatas_removidas": 2}`,
      },
    ],
  },
};
