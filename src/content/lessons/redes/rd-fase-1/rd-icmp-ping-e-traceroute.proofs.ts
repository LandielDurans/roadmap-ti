import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-ic-numero-ttl-salto": {
    accept: [{ answer: "4" }],
    reject: [
      { why: "errou por um (3 alcançaria apenas o terceiro roteador)", answer: "3" },
      { why: "respondeu TTL padrão de 64 em vez de 4", answer: "64" },
    ],
  },
  "rd-ic-lacunas-variantes": {
    accept: [{ answer: ["11", "n", "T"] }],
    reject: [
      {
        why: "colocou Tipo 3 (Unreachable) em vez de Tipo 11 (Time Exceeded)",
        answer: ["3", "n", "T"],
      },
      { why: "usou -c no Windows", answer: ["11", "c", "T"] },
    ],
  },
  "rd-ic-prever-decodificar-icmp": {
    accept: [
      {
        answer:
          "T8C0: Echo Request\nT0C0: Echo Reply\nT11C0: Time Exceeded\nT3C3: Port Unreachable",
      },
    ],
    reject: [
      {
        why: "inverteu Echo Request (8) e Echo Reply (0)",
        answer:
          "T8C0: Echo Reply\nT0C0: Echo Request\nT11C0: Time Exceeded\nT3C3: Port Unreachable",
      },
      {
        why: "trocou Time Exceeded por Destination Unreachable",
        answer:
          "T8C0: Echo Request\nT0C0: Echo Reply\nT11C0: Destination Unreachable\nT3C3: Port Unreachable",
      },
    ],
  },
  "rd-ic-resumir-ping": {
    accept: [
      {
        answer: `def resumir_ping(amostras):
    n = len(amostras)
    if n == 0:
        return {"enviados": 0, "recebidos": 0, "perda_pct": 0.0, "rtt_min": None, "rtt_medio": None, "rtt_max": None}
    ok = [float(v) for v in amostras if v is not None]
    rec = len(ok)
    perda = round((n - rec) * 100 / n, 2)
    if rec == 0:
        return {"enviados": n, "recebidos": 0, "perda_pct": perda, "rtt_min": None, "rtt_medio": None, "rtt_max": None}
    return {"enviados": n, "recebidos": rec, "perda_pct": perda, "rtt_min": round(min(ok), 2), "rtt_medio": round(sum(ok) / rec, 2), "rtt_max": round(max(ok), 2)}
`,
      },
    ],
    reject: [
      {
        why: "usou `if x` em vez de `if x is not None`, descartando RTT igual a 0.0",
        swap: [
          [
            "validas = [float(x) for x in amostras if x is not None]",
            "validas = [float(x) for x in amostras if x]",
          ],
        ],
      },
      {
        why: "quebra com lista de 100% de perda (None)",
        swap: [["if not validas:", "if False:"]],
      },
      {
        why: "devolveu estatística fixa",
        answer: `def resumir_ping(amostras):
    return {"enviados": 4, "recebidos": 3, "perda_pct": 25.0, "rtt_min": 12.4, "rtt_medio": 13.33, "rtt_max": 14.6}
`,
      },
    ],
  },
  "rd-ic-diagnosticar-traceroute": {
    accept: [
      {
        answer: `def diagnosticar_traceroute(saltos):
    if not saltos:
        return {"status": "sem_dados", "salto_suspeito": None, "saltos_silenciosos": []}
    sil = [h["salto"] for h in saltos if h["ip"] is None or h["perda_pct"] > 0]
    seen = set()
    for h in saltos:
        if h["ip"] is not None:
            if h["ip"] in seen:
                return {"status": "loop_roteamento", "salto_suspeito": h["salto"], "saltos_silenciosos": sil}
            seen.add(h["ip"])
    last = saltos[-1]
    if last["ip"] is None or last["perda_pct"] >= 100:
        idx = len(saltos) - 1
        while idx > 0 and (saltos[idx - 1]["ip"] is None or saltos[idx - 1]["perda_pct"] >= 100):
            idx -= 1
        return {"status": "destino_inalcancavel", "salto_suspeito": saltos[idx]["salto"], "saltos_silenciosos": sil}
    if last["perda_pct"] > 0:
        idx = len(saltos) - 1
        while idx > 0 and saltos[idx - 1]["perda_pct"] > 0:
            idx -= 1
        return {"status": "perda_real", "salto_suspeito": saltos[idx]["salto"], "saltos_silenciosos": sil}
    if len(sil) > 0:
        return {"status": "saudavel_com_rate_limit", "salto_suspeito": None, "saltos_silenciosos": sil}
    return {"status": "saudavel", "salto_suspeito": None, "saltos_silenciosos": []}
`,
      },
    ],
    reject: [
      {
        why: "acusou perda_real em salto intermediário com * * * mesmo com destino em 0% de perda",
        answer: `def diagnosticar_traceroute(saltos):
    if not saltos:
        return {"status": "sem_dados", "salto_suspeito": None, "saltos_silenciosos": []}
    sil = [s["salto"] for s in saltos if s["ip"] is None or s["perda_pct"] > 0]
    if sil:
        return {"status": "perda_real", "salto_suspeito": sil[0], "saltos_silenciosos": sil}
    return {"status": "saudavel", "salto_suspeito": None, "saltos_silenciosos": []}
`,
      },
      {
        why: "não detectou loop de roteamento quando um IP se repete",
        swap: [["if ip in vistos:", "if False:"]],
      },
      {
        why: "devolveu sempre o último salto como suspeito em vez do início da perda",
        swap: [
          [
            'for s in reversed(saltos):\n            if s["perda_pct"] > 0:\n                suspeito = s["salto"]\n            else:\n                break',
            "pass",
          ],
        ],
      },
    ],
  },
};
