import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed07-prever-esgotado": {
    accept: [{ answer: "250\n[]" }, { answer: "250\n[]\n" }],
    reject: [
      { why: "achou que o gerador pode ser percorrido duas vezes", answer: "250\n[120, 80, 50]" },
      { why: "esqueceu de filtrar os negativos e o zero", answer: "245\n[]" },
    ],
  },
  "ed07-gerador-frias": {
    accept: [
      {
        answer: `def filtrar_refrigerados(registros):
    return (r for r in registros if r["tipo"] == "FRIA" and r["peso_kg"] > 0)`,
      },
      {
        answer: `def filtrar_refrigerados(registros):
    for item in registros:
        if item["tipo"] != "FRIA":
            continue
        if item["peso_kg"] <= 0:
            continue
        yield item`,
      },
    ],
    reject: [
      {
        why: "devolve lista em vez de iterador",
        answer: `def filtrar_refrigerados(registros):
    return [r for r in registros if r["tipo"] == "FRIA" and r["peso_kg"] > 0]`,
      },
      {
        why: "aceita peso igual a zero",
        swap: [['r["peso_kg"] > 0', 'r["peso_kg"] >= 0']],
      },
      {
        why: "esquece de filtrar pelo tipo FRIA",
        swap: [['r["tipo"] == "FRIA" and ', ""]],
      },
      {
        why: "solução preguiçosa que devolve sempre um gerador vazio",
        answer: `def filtrar_refrigerados(registros):
    if False:
        yield None`,
      },
    ],
  },
  "ed07-achar-materializacao": {
    accept: [{ answer: ["3", "6"] }, { answer: ["6", "3"] }],
    reject: [
      { why: "marcou só uma das linhas", answer: ["3"] },
      { why: "marcou a expressão geradora que é segura", answer: ["3", "4", "6"] },
    ],
  },
  "ed07-codigo-lotes": {
    accept: [
      {
        answer: `from itertools import batched

def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        raise ValueError("tamanho inválido")
    return batched(iteravel, tamanho)`,
      },
      {
        answer: `def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        raise ValueError("tamanho inválido")
    buf = []
    for item in iteravel:
        buf.append(item)
        if len(buf) == tamanho:
            yield tuple(buf)
            buf = []
    if buf:
        yield tuple(buf)`,
      },
    ],
    reject: [
      {
        why: "descarta o último lote parcial",
        answer: `def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        raise ValueError("tamanho inválido")
    buf = []
    for item in iteravel:
        buf.append(item)
        if len(buf) == tamanho:
            yield tuple(buf)
            buf = []`,
      },
      {
        why: "devolve lista pronta em vez de iterador",
        answer: `def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        raise ValueError("tamanho inválido")
    dados = list(iteravel)
    return [tuple(dados[i : i + tamanho]) for i in range(0, len(dados), tamanho)]`,
      },
      {
        why: "devolve lote vazio quando a entrada é vazia",
        answer: `from itertools import islice

def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        raise ValueError("tamanho inválido")
    it = iter(iteravel)
    lote = tuple(islice(it, tamanho))
    yield lote
    while lote:
        lote = tuple(islice(it, tamanho))
        if lote:
            yield lote`,
      },
      {
        why: "não levanta ValueError quando tamanho <= 0",
        answer: `from itertools import islice

def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        return
    it = iter(iteravel)
    while True:
        lote = tuple(islice(it, tamanho))
        if not lote:
            break
        yield lote`,
      },
    ],
  },
  "ed07-prever-decimal": {
    accept: [{ answer: "False\nTrue\n12.55" }],
    reject: [
      { why: "achou que 0.1 + 0.2 == 0.3 é True em float", answer: "True\nTrue\n12.55" },
      { why: "errou a soma decimal", answer: "False\nTrue\n12.5" },
    ],
  },
  "ed07-lacunas-decimal": {
    accept: [
      { answer: ["Decimal", "Decimal", 'Decimal("0")'] },
      { answer: ["Decimal", "Decimal", "Decimal('0.00')"] },
    ],
    reject: [
      { why: "usou float no lugar de Decimal", answer: ["Decimal", "float", 'Decimal("0")'] },
      { why: "usou 0 inteiro no valor inicial", answer: ["Decimal", "Decimal", "0"] },
    ],
  },
  "ed07-desafio-streaming": {
    accept: [
      {
        answer: `from collections import defaultdict
from decimal import Decimal
from itertools import batched

def somar_frete_em_lotes(linhas, tamanho_lote):
    if tamanho_lote <= 0:
        raise ValueError("tamanho_lote inválido")
    filtradas = (
        (p.strip(), Decimal(v.strip()))
        for linha in linhas
        for p, t, v in [linha.split(";")]
        if t.strip() == "FRIA"
    )
    totais = defaultdict(lambda: Decimal("0"))
    lotes = 0
    for lote in batched(filtradas, tamanho_lote):
        lotes += 1
        for porto, valor in lote:
            totais[porto] += valor
    return dict(totais), lotes`,
      },
    ],
    reject: [
      {
        why: "usa float na soma e perde precisão no 0.10 + 0.20",
        answer: `from decimal import Decimal
from itertools import batched

def somar_frete_em_lotes(linhas, tamanho_lote):
    if tamanho_lote <= 0:
        raise ValueError("tamanho_lote inválido")
    filtradas = (
        (p.strip(), float(v.strip()))
        for linha in linhas
        for p, t, v in [linha.split(";")]
        if t.strip() == "FRIA"
    )
    totais = {}
    lotes = 0
    for lote in batched(filtradas, tamanho_lote):
        lotes += 1
        for porto, valor in lote:
            totais[porto] = totais.get(porto, 0.0) + valor
    return {k: Decimal(v) for k, v in totais.items()}, lotes`,
      },
      {
        why: "conta lotes antes de filtrar FRIA",
        answer: `from decimal import Decimal
from itertools import batched

def somar_frete_em_lotes(linhas, tamanho_lote):
    if tamanho_lote <= 0:
        raise ValueError("tamanho_lote inválido")
    totais = {}
    lotes = 0
    for lote in batched(linhas, tamanho_lote):
        lotes += 1
        for linha in lote:
            p, t, v = [x.strip() for x in linha.split(";")]
            if t == "FRIA":
                totais[p] = totais.get(p, Decimal("0")) + Decimal(v)
    return totais, lotes`,
      },
      {
        why: "não remove espaços dos campos",
        swap: [['[p.strip() for p in linha.split(";")]', 'linha.split(";")']],
      },
      {
        why: "devolve 1 lote mesmo quando não há linhas FRIA",
        swap: [["qtd_lotes = 0", "qtd_lotes = 1"]],
      },
      {
        why: "não levanta ValueError quando tamanho_lote <= 0",
        swap: [['raise ValueError("tamanho_lote deve ser positivo")', "return {}, 0"]],
      },
    ],
  },
};
