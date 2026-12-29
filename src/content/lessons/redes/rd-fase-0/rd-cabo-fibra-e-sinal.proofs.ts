import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-cf-perda-total-14km": {
    accept: [{ answer: "6" }, { answer: "6.0" }],
    reject: [
      { why: "esqueceu os conectores e emendas", answer: "3.5" },
      { why: "somou emendas como 0,5 dB cada", answer: "8" },
    ],
  },
  "rd-cf-cobre-e-pinagem": {
    accept: [{ answer: ["100", "laranja", "auto-mdix", "eletromagnetica"] }],
    reject: [
      {
        why: "errou o limite do cobre para 90 m",
        answer: ["90", "laranja", "Auto-MDIX", "eletromagnética"],
      },
      { why: "trocou laranja por azul", answer: ["100", "azul", "Auto-MDIX", "eletromagnética"] },
    ],
  },
  "rd-cf-calcular-orcamento-optico": {
    accept: [
      {
        answer: `def avaliar_enlace_optico(tx_dbm, rx_sens_dbm, distancia_km, aten_por_km, pares_conectores, emendas, perda_conector=0.5, perda_emenda=0.1, margem_min_db=2.0):
    orc = tx_dbm - rx_sens_dbm
    perda = distancia_km * aten_por_km + pares_conectores * perda_conector + emendas * perda_emenda
    folga = round(orc - perda, 2)
    status = "ok" if folga >= margem_min_db else ("alerta" if folga >= 0 else "falha")
    return {
        "orcamento_db": round(orc, 2),
        "perda_total_db": round(perda, 2),
        "rx_estimado_dbm": round(tx_dbm - perda, 2),
        "folga_db": folga,
        "status": status,
    }
`,
      },
    ],
    reject: [
      {
        why: "esqueceu de somar conectores e emendas na perda total",
        answer: `def avaliar_enlace_optico(tx_dbm, rx_sens_dbm, distancia_km, aten_por_km, pares_conectores, emendas, perda_conector=0.5, perda_emenda=0.1, margem_min_db=2.0):
    orc = tx_dbm - rx_sens_dbm
    perda = distancia_km * aten_por_km
    folga = round(orc - perda, 2)
    status = "ok" if folga >= margem_min_db else ("alerta" if folga >= 0 else "falha")
    return {"orcamento_db": round(orc, 2), "perda_total_db": round(perda, 2), "rx_estimado_dbm": round(tx_dbm - perda, 2), "folga_db": folga, "status": status}
`,
      },
      {
        why: "usou > em vez de >= no limite exato da margem mínima",
        answer: `def avaliar_enlace_optico(tx_dbm, rx_sens_dbm, distancia_km, aten_por_km, pares_conectores, emendas, perda_conector=0.5, perda_emenda=0.1, margem_min_db=2.0):
    orc = tx_dbm - rx_sens_dbm
    perda = distancia_km * aten_por_km + pares_conectores * perda_conector + emendas * perda_emenda
    folga = round(orc - perda, 2)
    status = "ok" if folga > margem_min_db else ("alerta" if folga >= 0 else "falha")
    return {"orcamento_db": round(orc, 2), "perda_total_db": round(perda, 2), "rx_estimado_dbm": round(tx_dbm - perda, 2), "folga_db": folga, "status": status}
`,
      },
      {
        why: "não tratou o estado alerta entre 0 e margem_min_db",
        answer: `def avaliar_enlace_optico(tx_dbm, rx_sens_dbm, distancia_km, aten_por_km, pares_conectores, emendas, perda_conector=0.5, perda_emenda=0.1, margem_min_db=2.0):
    orc = tx_dbm - rx_sens_dbm
    perda = distancia_km * aten_por_km + pares_conectores * perda_conector + emendas * perda_emenda
    folga = round(orc - perda, 2)
    status = "ok" if folga >= 0 else "falha"
    return {"orcamento_db": round(orc, 2), "perda_total_db": round(perda, 2), "rx_estimado_dbm": round(tx_dbm - perda, 2), "folga_db": folga, "status": status}
`,
      },
    ],
  },
  "rd-cf-diagnosticar-porta-l1": {
    accept: [
      {
        answer: `def diagnosticar_porta(lado_a, lado_b, contadores):
    res = []
    if {lado_a, lado_b} & {"auto"} and (lado_a.endswith("-full") or lado_b.endswith("-full")):
        res.append("duplex-mismatch")
    elif (lado_a.endswith("-full") and lado_b.endswith("-half")) or (lado_b.endswith("-full") and lado_a.endswith("-half")):
        res.append("duplex-mismatch")
    if contadores.get("crc", 0) > 0 or contadores.get("runts", 0) > 0:
        res.append("erro-cabo-ou-conector")
    if contadores.get("giants", 0) > 0:
        res.append("mtu-excedido")
    if contadores.get("late_collisions", 0) > 0:
        res.append("colisao-tardia")
    return sorted(res) if res else ["saudavel"]
`,
      },
    ],
    reject: [
      {
        why: "adicionou erro-cabo-ou-conector duas vezes quando crc e runts eram > 0",
        answer: `def diagnosticar_porta(lado_a, lado_b, contadores):
    res = []
    if contadores.get("crc", 0) > 0:
        res.append("erro-cabo-ou-conector")
    if contadores.get("runts", 0) > 0:
        res.append("erro-cabo-ou-conector")
    if contadores.get("giants", 0) > 0:
        res.append("mtu-excedido")
    return sorted(res) if res else ["saudavel"]
`,
      },
      {
        why: "só checou lado_a == auto e esqueceu o caso inverso ou full vs half",
        answer: `def diagnosticar_porta(lado_a, lado_b, contadores):
    res = set()
    if lado_a == "auto" and lado_b == "100-full":
        res.add("duplex-mismatch")
    if contadores.get("crc", 0) > 0 or contadores.get("runts", 0) > 0:
        res.add("erro-cabo-ou-conector")
    if contadores.get("giants", 0) > 0:
        res.add("mtu-excedido")
    if contadores.get("late_collisions", 0) > 0:
        res.add("colisao-tardia")
    return sorted(res) or ["saudavel"]
`,
      },
      {
        why: "quebra com KeyError quando uma chave de contador não é passada",
        answer: `def diagnosticar_porta(lado_a, lado_b, contadores):
    res = set()
    if contadores["crc"] > 0 or contadores["runts"] > 0:
        res.add("erro-cabo-ou-conector")
    if contadores["giants"] > 0:
        res.add("mtu-excedido")
    if contadores["late_collisions"] > 0:
        res.add("colisao-tardia")
    return sorted(res) or ["saudavel"]
`,
      },
    ],
  },
  "rd-cf-planejador-enlaces-contratempo": {
    accept: [
      {
        answer: `def planejar_enlaces(enlaces):
    res = []
    for item in enlaces:
        d, t, p, r = item["distancia_m"], item["taxa_gbps"], item["poe_w"], item["ruido_alto"]
        if p > 0:
            if d > 100:
                m, mod, ok = "inviavel-poe-acima-100m", "nenhum", False
            elif t <= 1 and not r:
                m, mod, ok = "Cat5e", "RJ45-1G", True
            elif t <= 10:
                m, mod, ok = "Cat6A", "RJ45-10G", True
            else:
                m, mod, ok = "inviavel-cobre", "nenhum", False
        else:
            ok = True
            if d <= 100 and not r and t <= 1:
                m, mod = "Cat5e", "RJ45-1G"
            elif d <= 100 and not r and t <= 10:
                m, mod = "Cat6A", "RJ45-10G"
            elif d <= 300 and t <= 10:
                m, mod = "OM4", "SFP+"
            else:
                m = "OS2"
                mod = "SFP" if t <= 1 else ("SFP+" if t <= 10 else "QSFP28")
        res.append({"nome": item["nome"], "meio": m, "modulo": mod, "poe_ok": ok})
    return res
`,
      },
    ],
    reject: [
      {
        why: "ignorou ruido_alto e mandou cobre mesmo perto da iluminação",
        answer: `def planejar_enlaces(enlaces):
    res = []
    for item in enlaces:
        d, t, p = item["distancia_m"], item["taxa_gbps"], item["poe_w"]
        if d <= 100 and t <= 1:
            m, mod, ok = "Cat5e", "RJ45-1G", True
        elif d <= 100 and t <= 10:
            m, mod, ok = "Cat6A", "RJ45-10G", True
        elif p > 0:
            m, mod, ok = "inviavel-poe-acima-100m", "nenhum", False
        elif d <= 300 and t <= 10:
            m, mod, ok = "OM4", "SFP+", True
        else:
            m, mod, ok = "OS2", ("QSFP28" if t > 10 else "SFP+"), True
        res.append({"nome": item["nome"], "meio": m, "modulo": mod, "poe_ok": ok})
    return res
`,
      },
      {
        why: "usou < 100 em vez de <= 100, rejeitando PoE em exatamente 100 m",
        answer: `def planejar_enlaces(enlaces):
    res = []
    for item in enlaces:
        d, t, p, r = item["distancia_m"], item["taxa_gbps"], item["poe_w"], item["ruido_alto"]
        if p > 0:
            if d >= 100:
                m, mod, ok = "inviavel-poe-acima-100m", "nenhum", False
            elif t <= 1 and not r:
                m, mod, ok = "Cat5e", "RJ45-1G", True
            elif t <= 10:
                m, mod, ok = "Cat6A", "RJ45-10G", True
            else:
                m, mod, ok = "inviavel-cobre", "nenhum", False
        else:
            ok = True
            if d < 100 and not r and t <= 1:
                m, mod = "Cat5e", "RJ45-1G"
            elif d < 100 and not r and t <= 10:
                m, mod = "Cat6A", "RJ45-10G"
            elif d <= 300 and t <= 10:
                m, mod = "OM4", "SFP+"
            else:
                m, mod = "OS2", ("SFP" if t <= 1 else ("SFP+" if t <= 10 else "QSFP28"))
        res.append({"nome": item["nome"], "meio": m, "modulo": mod, "poe_ok": ok})
    return res
`,
      },
      {
        why: "escolheu OM4 para 100 Gbps em 200 m em vez de OS2 + QSFP28",
        answer: `def planejar_enlaces(enlaces):
    res = []
    for item in enlaces:
        d, t, p, r = item["distancia_m"], item["taxa_gbps"], item["poe_w"], item["ruido_alto"]
        if p > 0:
            if d > 100:
                m, mod, ok = "inviavel-poe-acima-100m", "nenhum", False
            elif t <= 1 and not r:
                m, mod, ok = "Cat5e", "RJ45-1G", True
            elif t <= 10:
                m, mod, ok = "Cat6A", "RJ45-10G", True
            else:
                m, mod, ok = "inviavel-cobre", "nenhum", False
        else:
            ok = True
            if d <= 100 and not r and t <= 1:
                m, mod = "Cat5e", "RJ45-1G"
            elif d <= 100 and not r and t <= 10:
                m, mod = "Cat6A", "RJ45-10G"
            elif d <= 300:
                m, mod = "OM4", "SFP+"
            else:
                m, mod = "OS2", ("SFP" if t <= 1 else ("SFP+" if t <= 10 else "QSFP28"))
        res.append({"nome": item["nome"], "meio": m, "modulo": mod, "poe_ok": ok})
    return res
`,
      },
    ],
  },
};
