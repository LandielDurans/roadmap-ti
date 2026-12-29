import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed02-py-limpar-lote": {
    accept: [
      {
        answer: `def filtrar_manifestos(registros):
    aceitos = []
    chaves = set()
    for r in registros:
        m = str(r.get("manifesto_id") or "").strip()
        p = str(r.get("porto_id") or "").strip()
        kg = r.get("peso_kg")
        if m and p and kg is not None and kg > 0 and m not in chaves:
            chaves.add(m)
            aceitos.append(r)
    return (aceitos, len(registros) - len(aceitos))
`,
      },
    ],
    reject: [
      {
        why: "não remove manifestos duplicados",
        swap: [[" or mid in vistos", ""]],
      },
      {
        why: "aceita peso_kg igual a zero",
        swap: [["peso <= 0", "peso < 0"]],
      },
      {
        why: "adiciona id inválido em vistos e bloqueia o válido posterior",
        answer: `def filtrar_manifestos(registros):
    validos = []
    vistos = set()
    rejeitados = 0
    for reg in registros:
        mid = (reg.get("manifesto_id") or "").strip()
        porto = (reg.get("porto_id") or "").strip()
        peso = reg.get("peso_kg")
        if mid in vistos:
            rejeitados += 1
            continue
        vistos.add(mid)
        if not mid or not porto or peso is None or peso <= 0:
            rejeitados += 1
            continue
        validos.append(reg)
    return validos, rejeitados
`,
      },
      {
        why: "solução preguiçosa devolvendo valor fixo",
        answer: `def filtrar_manifestos(registros):
    return ([{"manifesto_id": "M-1", "porto_id": "PRT-MAN", "peso_kg": 500}], 4)
`,
      },
    ],
  },
  "ed02-achar-bug-destino": {
    accept: [{ answer: ["5", "7"] }, { answer: ["7", "5"] }],
    reject: [
      { why: "marcou apenas o commit no laço e esqueceu o except silencioso", answer: ["5"] },
      { why: "marcou o INSERT em vez do confirmar dentro do laço", answer: ["4", "7"] },
    ],
  },
  "ed02-prever-reexecucao": {
    accept: [{ answer: "append=4 idempotente=2" }],
    reject: [
      { why: "achou que ambos ficariam com 2 linhas", answer: "append=2 idempotente=2" },
      { why: "achou que ambos duplicariam para 4", answer: "append=4 idempotente=4" },
    ],
  },
  "ed02-py-carga-idempotente": {
    accept: [
      {
        answer: `def carregar_dia(destino, data_ref, novos_registros):
    saida = []
    for item in destino:
        if item["data"] != data_ref:
            saida.append(item)
    saida.extend(novos_registros)
    return saida
`,
      },
    ],
    reject: [
      {
        why: "apenas concatena sem remover a data_ref antiga (não idempotente)",
        answer: `def carregar_dia(destino, data_ref, novos_registros):
    return destino + list(novos_registros)
`,
      },
      {
        why: "apaga todo o destino e perde registros de outras datas",
        answer: `def carregar_dia(destino, data_ref, novos_registros):
    return list(novos_registros)
`,
      },
      {
        why: "muta a lista destino recebida por parâmetro",
        answer: `def carregar_dia(destino, data_ref, novos_registros):
    destino[:] = [r for r in destino if r.get("data") != data_ref] + list(novos_registros)
    return destino
`,
      },
    ],
  },
  "ed02-conta-reconciliacao-rodada": {
    accept: [{ answer: "37" }],
    reject: [
      { why: "somou duplicatas em vez de subtrair", answer: "55" },
      { why: "respondeu apenas o total de gravados", answer: "1365" },
    ],
  },
  "ed02-desafio-pipeline-completo": {
    accept: [
      {
        answer: `def rodar_pipeline(linhas, run_id, data_logica):
    limpos = []
    ids = set()
    for r in linhas:
        mid = r.get("manifesto_id")
        porto = r.get("porto_id")
        ton = r.get("peso_ton")
        if type(mid) is not str or type(porto) is not str:
            continue
        mid, porto = mid.strip(), porto.strip()
        if not mid or not porto:
            continue
        if type(ton) not in (int, float) or ton <= 0:
            continue
        if mid in ids:
            continue
        ids.add(mid)
        limpos.append({
            "manifesto_id": mid,
            "porto_id": porto,
            "peso_kg": int(round(ton * 1000)),
            "data_logica": data_logica,
        })
    return {
        "dados": limpos,
        "meta": {
            "run_id": run_id,
            "data_logica": data_logica,
            "lidos": len(linhas),
            "gravados": len(limpos),
            "rejeitados": len(linhas) - len(limpos),
        },
    }
`,
      },
    ],
    reject: [
      {
        why: "esquece de converter toneladas para quilos",
        swap: [["round(peso * 1000)", "peso"]],
      },
      {
        why: "aceita bool como número (isinstance(True, int) é True)",
        swap: [[" and not isinstance(peso, bool)", ""]],
      },
      {
        why: "não normaliza manifesto_id antes de checar duplicatas",
        swap: [[" or mid in vistos", " or raw_id in vistos"]],
      },
      {
        why: "solução preguiçosa devolvendo dados vazios fixos",
        answer: `def rodar_pipeline(linhas, run_id, data_logica):
    return {"dados": [], "meta": {"run_id": run_id, "data_logica": data_logica, "lidos": 0, "gravados": 0, "rejeitados": 0}}
`,
      },
    ],
  },
};
