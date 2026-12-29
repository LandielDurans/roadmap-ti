import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-ce-montar-envelope": {
    accept: [
      {
        answer: `def encapsular(carga_bytes, transporte="tcp"):
    tamanhos = {"tcp": 20, "udp": 8}
    chave = transporte.strip().lower()
    if carga_bytes < 0 or chave not in tamanhos:
        raise ValueError("entrada invalida")
    l4 = carga_bytes + tamanhos[chave]
    return {"l4": l4, "l3": l4 + 20, "l2": l4 + 38}
`,
      },
    ],
    reject: [
      {
        why: "esqueceu os 4 bytes de FCS no quadro Ethernet",
        answer: `def encapsular(carga_bytes, transporte="tcp"):
    if carga_bytes < 0 or transporte.lower() not in ("tcp", "udp"):
        raise ValueError("invalido")
    l4 = carga_bytes + (20 if transporte.lower() == "tcp" else 8)
    l3 = l4 + 20
    return {"l4": l4, "l3": l3, "l2": l3 + 14}
`,
      },
      {
        why: "não aceitou UDP em maiúsculas",
        answer: `def encapsular(carga_bytes, transporte="tcp"):
    if carga_bytes < 0 or transporte not in ("tcp", "udp"):
        raise ValueError("invalido")
    l4 = carga_bytes + (20 if transporte == "tcp" else 8)
    return {"l4": l4, "l3": l4 + 20, "l2": l4 + 38}
`,
      },
      {
        why: "devolveu valores fixos para o exemplo de 100 bytes",
        answer: `def encapsular(carga_bytes, transporte="tcp"):
    return {"l4": 120, "l3": 140, "l2": 158}
`,
      },
      {
        why: "não recusou carga negativa com ValueError",
        answer: `def encapsular(carga_bytes, transporte="tcp"):
    proto = transporte.lower()
    if proto not in ("tcp", "udp"):
        raise ValueError("invalido")
    l4 = carga_bytes + (20 if proto == "tcp" else 8)
    return {"l4": l4, "l3": l4 + 20, "l2": l4 + 38}
`,
      },
    ],
  },
  "rd-ce-eficiencia-quadro": {
    accept: [
      {
        answer: `def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    if total_dados <= 0:
        return {"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}
    util = mtu - cab_l3 - cab_l4
    pacotes = (total_dados + util - 1) // util
    fio = total_dados + pacotes * (cab_l3 + cab_l4 + overhead_l2)
    return {"pacotes": pacotes, "bytes_fio": fio, "aproveitamento": round(total_dados * 100 / fio, 2)}
`,
      },
    ],
    reject: [
      {
        why: "usou divisão inteira sem arredondar para cima",
        answer: `def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    if total_dados <= 0:
        return {"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}
    util = mtu - cab_l3 - cab_l4
    pacotes = total_dados // util
    fio = total_dados + pacotes * (cab_l3 + cab_l4 + overhead_l2)
    return {"pacotes": pacotes, "bytes_fio": fio, "aproveitamento": round(total_dados * 100 / fio, 2)}
`,
      },
      {
        why: "somou +1 sempre, criando pacote extra no múltiplo exato de 1460",
        answer: `def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    if total_dados <= 0:
        return {"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}
    util = mtu - cab_l3 - cab_l4
    pacotes = total_dados // util + 1
    fio = total_dados + pacotes * (cab_l3 + cab_l4 + overhead_l2)
    return {"pacotes": pacotes, "bytes_fio": fio, "aproveitamento": round(total_dados * 100 / fio, 2)}
`,
      },
      {
        why: "esqueceu de incluir overhead_l2 nos bytes no fio",
        answer: `import math
def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    if total_dados <= 0:
        return {"pacotes": 0, "bytes_fio": 0, "aproveitamento": 0.0}
    util = mtu - cab_l3 - cab_l4
    pacotes = math.ceil(total_dados / util)
    fio = total_dados + pacotes * (cab_l3 + cab_l4)
    return {"pacotes": pacotes, "bytes_fio": fio, "aproveitamento": round(total_dados * 100 / fio, 2)}
`,
      },
      {
        why: "quebra com ZeroDivisionError quando total_dados é zero",
        answer: `import math
def resumo_envio(total_dados, mtu=1500, cab_l3=20, cab_l4=20, overhead_l2=18):
    util = mtu - cab_l3 - cab_l4
    pacotes = math.ceil(total_dados / util)
    fio = total_dados + pacotes * (cab_l3 + cab_l4 + overhead_l2)
    return {"pacotes": pacotes, "bytes_fio": fio, "aproveitamento": round(total_dados * 100 / fio, 2)}
`,
      },
    ],
  },
  "rd-ce-carga-util-1500": {
    accept: [{ answer: "1460" }],
    reject: [
      { why: "esqueceu de descontar o cabeçalho TCP", answer: "1480" },
      { why: "descontou também Ethernet dentro do MTU", answer: "1442" },
    ],
  },
  "rd-ce-equipamentos-por-camada": {
    accept: [{ answer: ["l2", "l3", "l4", "frame check sequence"] }],
    reject: [
      { why: "trocou L2 e L3 de lugar", answer: ["L3", "L2", "L4", "FCS"] },
      { why: "confundiu FCS com MTU", answer: ["L2", "L3", "L4", "MTU"] },
    ],
  },
  "rd-ce-simulador-camadas-contratempo": {
    accept: [
      {
        answer: `MAPA = {
    "L1": ("bits", "cabo/transceptor"),
    "L2": ("quadro", "comutador"),
    "L3": ("pacote", "roteador"),
    "L4": ("segmento", "firewall"),
    "L7": ("mensagem", "aplicacao"),
}
def diagnosticar_camada(checagens):
    por_camada = {}
    for c in checagens:
        if not c["ok"] and c["camada"] not in por_camada:
            por_camada[c["camada"]] = c["detalhe"]
    for camada in ("L1", "L2", "L3", "L4", "L7"):
        if camada in por_camada:
            pdu, equip = MAPA[camada]
            return {"camada_raiz": camada, "pdu": pdu, "equipamento": equip, "detalhe": por_camada[camada]}
    return {"camada_raiz": None, "pdu": None, "equipamento": None, "detalhe": "sem falha"}
`,
      },
    ],
    reject: [
      {
        why: "retornou a primeira falha da lista em vez da camada mais baixa",
        answer: `MAPA = {"L1": ("bits", "cabo/transceptor"), "L2": ("quadro", "comutador"), "L3": ("pacote", "roteador"), "L4": ("segmento", "firewall"), "L7": ("mensagem", "aplicacao")}
def diagnosticar_camada(checagens):
    for c in checagens:
        if not c["ok"]:
            pdu, equip = MAPA[c["camada"]]
            return {"camada_raiz": c["camada"], "pdu": pdu, "equipamento": equip, "detalhe": c["detalhe"]}
    return {"camada_raiz": None, "pdu": None, "equipamento": None, "detalhe": "sem falha"}
`,
      },
      {
        why: "pegou a camada mais alta em vez da mais baixa",
        answer: `MAPA = {"L1": ("bits", "cabo/transceptor"), "L2": ("quadro", "comutador"), "L3": ("pacote", "roteador"), "L4": ("segmento", "firewall"), "L7": ("mensagem", "aplicacao")}
ORDEM = {"L1": 1, "L2": 2, "L3": 3, "L4": 4, "L7": 7}
def diagnosticar_camada(checagens):
    falhas = [c for c in checagens if not c["ok"]]
    if not falhas:
        return {"camada_raiz": None, "pdu": None, "equipamento": None, "detalhe": "sem falha"}
    c = max(falhas, key=lambda x: ORDEM[x["camada"]])
    pdu, equip = MAPA[c["camada"]]
    return {"camada_raiz": c["camada"], "pdu": pdu, "equipamento": equip, "detalhe": c["detalhe"]}
`,
      },
      {
        why: "quebra quando não há nenhuma falha na lista",
        answer: `MAPA = {"L1": ("bits", "cabo/transceptor"), "L2": ("quadro", "comutador"), "L3": ("pacote", "roteador"), "L4": ("segmento", "firewall"), "L7": ("mensagem", "aplicacao")}
ORDEM = {"L1": 1, "L2": 2, "L3": 3, "L4": 4, "L7": 7}
def diagnosticar_camada(checagens):
    falhas = [c for c in checagens if not c["ok"]]
    c = min(falhas, key=lambda x: ORDEM[x["camada"]])
    pdu, equip = MAPA[c["camada"]]
    return {"camada_raiz": c["camada"], "pdu": pdu, "equipamento": equip, "detalhe": c["detalhe"]}
`,
      },
    ],
  },
};
