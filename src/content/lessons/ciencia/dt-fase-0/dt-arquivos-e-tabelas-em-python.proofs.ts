import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt04-prever-string-vs-float": {
    accept: [{ answer: "True\nFalse" }],
    reject: [
      { why: "achou que comparação de string funciona como número", answer: "False\nFalse" },
      { why: "inverteu as duas linhas", answer: "False\nTrue" },
    ],
  },
  "dt04-py-converter-leitura": {
    accept: [
      {
        answer: `import math

def limpar_temperatura(bruto):
    if bruto is None:
        return None
    s = str(bruto).strip()
    if s.lower() in ("", "na", "n/a", "null"):
        return None
    try:
        v = float(s.replace(",", "."))
    except ValueError:
        return None
    return v if math.isfinite(v) and -20.0 <= v <= 55.0 else None`,
      },
    ],
    reject: [
      {
        why: "não trata vírgula decimal",
        swap: [['texto.replace(",", ".")', "texto"]],
      },
      {
        why: "não descarta valores fora da faixa física [-20, 55]",
        swap: [[" or valor < -20.0 or valor > 55.0", ""]],
      },
      {
        why: "não descarta nan (esqueceu math.isfinite)",
        swap: [["not math.isfinite(valor) or ", ""]],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def limpar_temperatura(bruto):
    return 12.4`,
      },
    ],
  },
  "dt04-achar-ordenacao-data": {
    accept: [{ answer: ["7"] }],
    reject: [
      { why: "marcou o print em vez da linha de ordenação", answer: ["8"] },
      { why: "marcou a lista de registros", answer: ["4", "5"] },
    ],
  },
  "dt04-lacunas-datetime": {
    accept: [{ answer: ["strptime", "%d/%m/%Y", "isoformat"] }],
    reject: [
      {
        why: "trocou dia e mês para padrão americano",
        answer: ["strptime", "%m/%d/%Y", "isoformat"],
      },
      { why: "usou strftime em vez de strptime", answer: ["strftime", "%d/%m/%Y", "isoformat"] },
    ],
  },
  "dt04-py-deduplicar-estacoes": {
    accept: [
      {
        answer: `def deduplicar_leituras(registros):
    contagem = {}
    chaves = set()
    dups = 0
    for item in registros:
        if item.get("temp") is None:
            continue
        k = (item["estacao"], item["data"])
        if k in chaves:
            dups += 1
        else:
            chaves.add(k)
            contagem[item["estacao"]] = contagem.get(item["estacao"], 0) + 1
    return contagem, dups`,
      },
    ],
    reject: [
      {
        why: "usa if not r['temp'] e descarta leitura válida igual a 0.0",
        swap: [['if r.get("temp") is None:', 'if not r.get("temp"):']],
      },
      {
        why: "não conta as duplicatas descartadas",
        swap: [["duplicatas += 1", "pass"]],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def deduplicar_leituras(registros):
    return {"SC-01": 2, "SC-02": 1}, 1`,
      },
    ],
  },
  "dt04-py-resumir-csv-serra-clara": {
    accept: [
      {
        answer: `import csv
import io
import math

def resumir_talhoes_csv(texto_csv):
    if not texto_csv or not texto_csv.strip():
        return {}
    vistos = set()
    grupos = {}
    for row in csv.DictReader(io.StringIO(texto_csv.strip())):
        talhao = (row.get("talhao") or "").strip()
        data = (row.get("data") or "").strip()
        if not talhao or not data:
            continue
        try:
            t = float((row.get("temp_c") or "").strip().replace(",", "."))
            u = float((row.get("umidade") or "").strip().replace(",", "."))
        except ValueError:
            continue
        if not (math.isfinite(t) and math.isfinite(u)):
            continue
        if not (-20.0 <= t <= 55.0 and 0.0 <= u <= 100.0):
            continue
        if (talhao, data) in vistos:
            continue
        vistos.add((talhao, data))
        grupos.setdefault(talhao, []).append((t, u))
    return {
        k: {
            "min_temp": round(min(x[0] for x in v), 2),
            "media_umidade": round(sum(x[1] for x in v) / len(v), 2),
            "validas": len(v),
        }
        for k, v in grupos.items()
    }`,
      },
    ],
    reject: [
      {
        why: "não descarta umidade acima de 100",
        swap: [[" or not (0.0 <= u <= 100.0)", ""]],
      },
      {
        why: "não deduplica por (talhao, data)",
        swap: [["        if chave in vistos:\n            continue\n", ""]],
      },
      {
        why: "não trata vírgula decimal",
        swap: [['limpo.replace(",", ".")', "limpo"]],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def resumir_talhoes_csv(texto_csv):
    return {"T-01": {"min_temp": 1.0, "media_umidade": 85.0, "validas": 2}}`,
      },
    ],
  },
};
