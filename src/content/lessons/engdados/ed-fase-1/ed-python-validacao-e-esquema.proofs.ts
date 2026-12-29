import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed08-prever-tipo-runtime": {
    accept: [{ answer: "False\n250kg" }, { answer: "False\n250kg\n" }],
    reject: [
      {
        why: "achou que dataclass converte string para int automaticamente",
        answer: "True\n250kg",
      },
    ],
  },
  "ed08-lacunas-dataclass": {
    accept: [{ answer: ["dataclass", "frozen", "slots"] }],
    reject: [
      {
        why: "escreveu plural dataclasses no decorador",
        answer: ["dataclasses", "frozen", "slots"],
      },
    ],
  },
  "ed08-codigo-normalizar-peso": {
    accept: [
      {
        answer: `from decimal import Decimal, InvalidOperation

def parsear_peso_kg(valor):
    if isinstance(valor, (bool, float)) or valor is None:
        raise ValueError("tipo inválido")
    try:
        d = Decimal(str(valor).strip())
    except InvalidOperation:
        raise ValueError("não é número")
    if not d.is_finite() or d <= 0:
        raise ValueError("fora da faixa")
    return d`,
      },
    ],
    reject: [
      {
        why: "esquece de checar is_finite e deixa NaN passar",
        swap: [["if not peso.is_finite() or peso <= 0:", "if peso <= 0:"]],
      },
      {
        why: "não bloqueia bool antes de tratar int e aceita True como Decimal('1')",
        answer: `from decimal import Decimal, InvalidOperation

def parsear_peso_kg(valor):
    if valor is None or isinstance(valor, float):
        raise ValueError("inválido")
    try:
        peso = Decimal(valor) if isinstance(valor, int) else Decimal(str(valor).strip())
    except InvalidOperation:
        raise ValueError("não numérico")
    if not peso.is_finite() or peso <= 0:
        raise ValueError("fora da faixa")
    return peso`,
      },
      {
        why: "aceita peso igual a zero",
        swap: [["peso <= 0", "peso < 0"]],
      },
    ],
  },
  "ed08-codigo-validar-registro": {
    accept: [
      {
        answer: `from datetime import date
from decimal import Decimal, InvalidOperation

def diagnostico_despacho(bruto, portos_validos):
    out = []
    p = (bruto.get("porto") or "").strip().upper() if isinstance(bruto.get("porto"), str) else ""
    if p not in portos_validos:
        out.append("PORTO_INVALIDO")
    w = bruto.get("peso_kg")
    ok_w = False
    if w is not None and not isinstance(w, bool):
        try:
            d = Decimal(str(w).strip())
            ok_w = d.is_finite() and d > 0
        except InvalidOperation:
            ok_w = False
    if not ok_w:
        out.append("PESO_INVALIDO")
    dt = bruto.get("data_despacho")
    ok_d = False
    if isinstance(dt, str) and len(dt.strip()) == 10:
        try:
            date.fromisoformat(dt.strip())
            ok_d = True
        except ValueError:
            ok_d = False
    if not ok_d:
        out.append("DATA_INVALIDA")
    return out`,
      },
    ],
    reject: [
      {
        why: "para no primeiro erro sem acumular os demais",
        swap: [['erros.append("PORTO_INVALIDO")', 'return ["PORTO_INVALIDO"]']],
      },
      {
        why: "não normaliza porto para maiúsculas antes de checar",
        swap: [[".strip().upper()", ".strip()"]],
      },
      {
        why: "solução preguiçosa que sempre devolve lista vazia",
        answer: `def diagnostico_despacho(bruto, portos_validos):
    return []`,
      },
    ],
  },
  "ed08-achar-limiar": {
    accept: [{ answer: ["5"] }],
    reject: [
      { why: "marcou a linha que trata lote vazio", answer: ["2"] },
      { why: "marcou o cálculo da taxa", answer: ["4"] },
    ],
  },
  "ed08-desafio-validar-lote": {
    accept: [
      {
        answer: `from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation

@dataclass(frozen=True, slots=True)
class Despacho:
    manifesto_id: str
    porto: str
    peso_kg: Decimal
    data_despacho: str

def validar_lote(registros, portos_validos, max_taxa_rejeicao=0.2):
    validos = []
    rejeitados = []
    n = 0
    for r in registros:
        n += 1
        errs = []
        mid = str(r.get("manifesto_id") or "").strip().upper()
        if not mid:
            errs.append("MANIFESTO_AUSENTE")
        prt = str(r.get("porto") or "").strip().upper()
        if not prt or prt not in portos_validos:
            errs.append("PORTO_INVALIDO")
        w_raw = r.get("peso_kg")
        w = None
        if w_raw is None or isinstance(w_raw, bool):
            errs.append("PESO_INVALIDO")
        else:
            try:
                w = Decimal(str(w_raw).strip())
                if not w.is_finite() or w <= 0:
                    errs.append("PESO_INVALIDO")
            except InvalidOperation:
                errs.append("PESO_INVALIDO")
        d_raw = r.get("data_despacho")
        d_str = d_raw.strip() if isinstance(d_raw, str) else ""
        if len(d_str) != 10:
            errs.append("DATA_INVALIDA")
        else:
            try:
                date.fromisoformat(d_str)
            except ValueError:
                errs.append("DATA_INVALIDA")
        if errs:
            rejeitados.append((r, errs))
        else:
            validos.append(Despacho(mid, prt, w, d_str))
    aprovado = (len(rejeitados) / n <= max_taxa_rejeicao) if n else True
    return {"validos": validos, "rejeitados": rejeitados, "aprovado": aprovado}`,
      },
    ],
    reject: [
      {
        why: "esquece frozen=True na dataclass Despacho",
        swap: [["@dataclass(frozen=True, slots=True)", "@dataclass(slots=True)"]],
      },
      {
        why: "não verifica o limiar e aprova sempre o lote",
        swap: [
          [
            "aprovado = True if total == 0 else (len(rejeitados) / total) <= max_taxa_rejeicao",
            "aprovado = True",
          ],
        ],
      },
      {
        why: "para no primeiro erro do registro sem acumular os outros",
        swap: [
          [
            'erros.append("MANIFESTO_AUSENTE")',
            'rejeitados.append((reg, ["MANIFESTO_AUSENTE"])); continue',
          ],
        ],
      },
      {
        why: "não trata lote vazio e dá ZeroDivisionError",
        swap: [
          [
            "aprovado = True if total == 0 else (len(rejeitados) / total) <= max_taxa_rejeicao",
            "aprovado = (len(rejeitados) / total) <= max_taxa_rejeicao",
          ],
        ],
      },
    ],
  },
};
