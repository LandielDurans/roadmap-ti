import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed04-prever-linhas-csv": {
    accept: [{ answer: "7 3" }],
    reject: [
      { why: "achou que linhas físicas e registros lógicos eram iguais", answer: "3 3" },
      { why: "esqueceu de contar o cabeçalho nas linhas físicas", answer: "6 3" },
    ],
  },
  "ed04-py-converter-decimal-br": {
    accept: [
      {
        answer: `from decimal import Decimal


def para_centavos(texto):
    if texto is None:
        return None
    s = texto.strip()
    if s == "" or s.lower() == "null":
        return None
    valor = Decimal(s.replace(".", "").replace(",", "."))
    return int((valor * Decimal("100")).to_integral_value())
`,
      },
    ],
    reject: [
      {
        why: "usa float em vez de Decimal e perde precisão em 1,15 (vira 114)",
        swap: [["int(Decimal(normalizado) * 100)", "int(float(normalizado) * 100)"]],
      },
      {
        why: "não remove o ponto de milhar antes de converter",
        swap: [['limpo.replace(".", "").replace(",", ".")', 'limpo.replace(",", ".")']],
      },
      {
        why: "devolve 0 em vez de None para NULL ou vazio",
        swap: [
          [
            'if not limpo or limpo.upper() == "NULL":\n        return None',
            'if not limpo or limpo.upper() == "NULL":\n        return 0',
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo valor fixo",
        answer: `def para_centavos(texto):
    return 125040
`,
      },
    ],
  },
  "ed04-achar-linhas-jsonl": {
    accept: [{ answer: ["2", "4"] }, { answer: ["4", "2"] }],
    reject: [
      { why: "marcou null na linha 5 como erro de JSON", answer: ["2", "4", "5"] },
      { why: "esqueceu a linha com aspas simples", answer: ["4"] },
    ],
  },
  "ed04-conta-registros-csv": {
    accept: [{ answer: "132" }],
    reject: [
      { why: "esqueceu de somar o cabeçalho", answer: "131" },
      { why: "ignorou as quebras internas dentro de aspas", answer: "121" },
    ],
  },
  "ed04-lacunas-dictreader": {
    accept: [{ answer: ["utf-8-sig", '""', ";"] }, { answer: ["UTF-8-SIG", "''", ";"] }],
    reject: [
      { why: "usou utf-8 sem remover BOM", answer: ["utf-8", '""', ";"] },
      { why: "usou vírgula em vez de ponto e vírgula", answer: ["utf-8-sig", '""', ","] },
    ],
  },
  "ed04-py-ler-jsonl-seguro": {
    accept: [
      {
        answer: `import json


def ler_jsonl_seguro(texto):
    bons, ruins = [], []
    for idx, raw in enumerate(texto.splitlines(), start=1):
        s = raw.strip()
        if not s:
            continue
        try:
            dado = json.loads(s)
        except json.JSONDecodeError:
            ruins.append((idx, s))
        else:
            if type(dado) is dict:
                bons.append(dado)
            else:
                ruins.append((idx, s))
    return (bons, ruins)
`,
      },
    ],
    reject: [
      {
        why: "aceita listas ou números JSON como registros válidos",
        swap: [["if isinstance(obj, dict):", "if True:"]],
      },
      {
        why: "numera linhas a partir de 0 em vez de 1",
        swap: [["enumerate(texto.splitlines(), 1)", "enumerate(texto.splitlines(), 0)"]],
      },
      {
        why: "solução preguiçosa devolvendo listas vazias",
        answer: `def ler_jsonl_seguro(texto):
    return [], []
`,
      },
    ],
  },
  "ed04-desafio-ler-manifesto-csv": {
    accept: [
      {
        answer: `import csv
import io
from decimal import Decimal


def ler_manifesto_csv(texto):
    sem_bom = texto[1:] if texto.startswith("\\ufeff") else texto
    rows = csv.DictReader(io.StringIO(sem_bom), delimiter=";")
    res = []
    for r in rows:
        cod = (r.get("embarcacao_cod") or "").strip()
        porto = (r.get("porto") or "").strip()
        frete = (r.get("frete_brl") or "").strip()
        if not (cod and porto and frete):
            continue
        cents = int(Decimal(frete.replace(".", "").replace(",", ".")) * 100)
        obs = " ".join((r.get("obs") or "").splitlines()).strip()
        res.append({
            "embarcacao_cod": cod,
            "porto": porto,
            "frete_centavos": cents,
            "obs": obs,
        })
    return res
`,
      },
    ],
    reject: [
      {
        why: "esquece de remover BOM inicial e perde embarcacao_cod",
        swap: [['limpo = texto.lstrip("\\ufeff")', "limpo = texto"]],
      },
      {
        why: "converte embarcacao_cod para int perdendo zeros à esquerda",
        swap: [['"embarcacao_cod": cod,', '"embarcacao_cod": str(int(cod)),']],
      },
      {
        why: "usa float em vez de Decimal e erra 1,15 (vira 114)",
        swap: [["int(Decimal(frete_norm) * 100)", "int(float(frete_norm) * 100)"]],
      },
      {
        why: "solução preguiçosa devolvendo lista vazia",
        answer: `def ler_manifesto_csv(texto):
    return []
`,
      },
    ],
  },
};
