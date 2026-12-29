import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed05-prever-utc": {
    accept: [
      { answer: "2026-05-11T02:15:00Z\n2026-05-11T02:00:00Z\nTrue" },
      { answer: "2026-05-11T02:15:00Z\n2026-05-11T02:00:00Z\nTrue\n" },
    ],
    reject: [
      {
        why: "comparou hora local sem considerar o fuso e respondeu False",
        answer: "2026-05-11T02:15:00Z\n2026-05-11T02:00:00Z\nFalse",
      },
      {
        why: "subtraiu o offset em vez de somar para chegar em UTC",
        answer: "2026-05-10T18:15:00Z\n2026-05-10T20:00:00Z\nFalse",
      },
    ],
  },
  "ed05-achar-naive": {
    accept: [{ answer: ["5"] }],
    reject: [
      { why: "marcou a linha que já usa timezone.utc", answer: ["4"] },
      { why: "marcou a subtração em vez da criação do objeto naive", answer: ["6"] },
    ],
  },
  "ed05-lacunas-zoneinfo": {
    accept: [{ answer: ["zoneinfo", "ZoneInfo", "astimezone", "ZoneInfo"] }],
    reject: [
      {
        why: "usou replace em vez de astimezone (troca o rótulo sem converter a hora)",
        answer: ["zoneinfo", "ZoneInfo", "replace", "ZoneInfo"],
      },
    ],
  },
  "ed05-codigo-parse-data": {
    accept: [
      {
        answer: `from datetime import date, datetime

def normalizar_data(texto):
    s = texto.strip()
    if len(s) == 10 and s[2] == "/" and s[5] == "/":
        return datetime.strptime(s, "%d/%m/%Y").date().isoformat()
    if len(s) == 10 and s[4] == "-" and s[7] == "-":
        return date.fromisoformat(s).isoformat()
    raise ValueError("formato inválido")`,
      },
    ],
    reject: [
      {
        why: "fatia string sem validar datas impossíveis como 31/02/2026",
        answer: `def normalizar_data(texto):
    s = texto.strip()
    if "/" in s:
        d, m, a = s.split("/")
        return f"{a}-{m}-{d}"
    return s`,
      },
      {
        why: "aceita apenas formato brasileiro e falha no formato ISO",
        swap: [['("%d/%m/%Y", "%Y-%m-%d")', '("%d/%m/%Y",)']],
      },
      {
        why: "solução preguiçosa com valor fixo",
        answer: `def normalizar_data(texto):
    return "2026-06-04"`,
      },
    ],
  },
  "ed05-codigo-hash-chave": {
    accept: [
      {
        answer: `import hashlib

def chave_manifesto(porto, numero):
    if porto is None or numero is None:
        raise ValueError("nulo")
    a = porto.strip().upper()
    b = numero.strip().upper()
    if not a or not b:
        raise ValueError("vazio")
    h = hashlib.sha256()
    h.update(f"{a}|{b}".encode("utf-8"))
    return h.hexdigest()`,
      },
    ],
    reject: [
      {
        why: "concatena sem separador e causa colisão entre ('A1', '2') e ('A', '12')",
        swap: [['f"{p}|{n}"', 'f"{p}{n}"']],
      },
      {
        why: "não normaliza espaços nem caixa antes do hash",
        swap: [["str(porto).strip().upper()", "str(porto)"]],
      },
      {
        why: "não rejeita string vazia",
        swap: [
          ['if not p or not n:\n        raise ValueError("campos obrigatórios vazios")', "pass"],
        ],
      },
    ],
  },
  "ed05-desafio-normalizar-evento": {
    accept: [
      {
        answer: `import hashlib
from datetime import datetime, timezone

def normalizar_evento(reg):
    p = (reg.get("porto") or "").strip().upper()
    e = (reg.get("embarcacao") or "").strip().upper()
    raw = reg.get("instante")
    if not p or not e or not raw:
        raise ValueError("incompleto")
    dt = datetime.fromisoformat(raw.strip())
    if dt.tzinfo is None:
        raise ValueError("sem fuso")
    utc = dt.astimezone(timezone.utc)
    iso_utc = utc.isoformat().replace("+00:00", "Z")
    h = hashlib.sha256(f"{p}|{e}|{iso_utc}".encode("utf-8")).hexdigest()
    return {
        "porto": p,
        "embarcacao": e,
        "instante_utc": iso_utc,
        "data_operacional": dt.strftime("%Y-%m-%d"),
        "data_fechamento_utc": utc.strftime("%Y-%m-%d"),
        "id_deterministico": h,
    }`,
      },
    ],
    reject: [
      {
        why: "usa a data UTC como data_operacional na fronteira da meia-noite",
        swap: [
          [
            '"data_operacional": dt_local.date().isoformat()',
            '"data_operacional": dt_utc.date().isoformat()',
          ],
        ],
      },
      {
        why: "aceita datetime naive sem levantar ValueError",
        swap: [
          [
            'if dt_local.tzinfo is None:\n        raise ValueError("instante precisa conter fuso horário")',
            "if dt_local.tzinfo is None:\n        dt_local = dt_local.replace(tzinfo=timezone.utc)",
          ],
        ],
      },
      {
        why: "concatena campos sem separador no SHA-256",
        swap: [['f"{porto}|{embarcacao}|{instante_utc}"', 'f"{porto}{embarcacao}{instante_utc}"']],
      },
      {
        why: "usa o texto original do instante no hash em vez do instante_utc",
        swap: [
          ['f"{porto}|{embarcacao}|{instante_utc}"', 'f"{porto}|{embarcacao}|{instante_bruto}"'],
        ],
      },
    ],
  },
};
