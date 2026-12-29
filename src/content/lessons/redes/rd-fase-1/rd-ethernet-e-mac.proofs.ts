import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-em-tamanho-minimo-quadro": {
    accept: [{ answer: "64" }],
    reject: [
      { why: "informou apenas a carga mínima sem cabeçalho nem FCS", answer: "46" },
      { why: "esqueceu os 4 bytes de FCS", answer: "60" },
    ],
  },
  "rd-em-classificar-primeiro-octeto": {
    accept: [
      {
        answer: `def classificar_mac(mac):
    limpo = mac.strip().lower().replace("-", ":")
    blocos = limpo.split(":")
    if len(blocos) != 6 or any(len(b) != 2 for b in blocos):
        raise ValueError("formato invalido")
    valores = [int(b, 16) for b in blocos]
    if limpo == "ff:ff:ff:ff:ff:ff":
        escopo = "broadcast"
    elif valores[0] % 2 == 1:
        escopo = "multicast"
    else:
        escopo = "unicast"
    adm = "local" if ((valores[0] >> 1) & 1) == 1 else "universal"
    return {"escopo": escopo, "administracao": adm}
`,
      },
    ],
    reject: [
      {
        why: "classificou ff:ff:ff:ff:ff:ff como multicast em vez de broadcast",
        answer: `def classificar_mac(mac):
    partes = mac.strip().replace("-", ":").split(":")
    if len(partes) != 6 or any(len(p) != 2 for p in partes):
        raise ValueError("invalido")
    octetos = [int(p, 16) for p in partes]
    escopo = "multicast" if (octetos[0] & 1) else "unicast"
    adm = "local" if (octetos[0] & 2) else "universal"
    return {"escopo": escopo, "administracao": adm}
`,
      },
      {
        why: "inverteu os bits I/G e U/L",
        answer: `def classificar_mac(mac):
    partes = mac.strip().replace("-", ":").split(":")
    if len(partes) != 6 or any(len(p) != 2 for p in partes):
        raise ValueError("invalido")
    octetos = [int(p, 16) for p in partes]
    if all(b == 0xFF for b in octetos):
        escopo = "broadcast"
    elif octetos[0] & 2:
        escopo = "multicast"
    else:
        escopo = "unicast"
    adm = "local" if (octetos[0] & 1) else "universal"
    return {"escopo": escopo, "administracao": adm}
`,
      },
      {
        why: "devolveu resposta fixa de sala",
        answer: `def classificar_mac(mac):
    return {"escopo": "unicast", "administracao": "local"}
`,
      },
    ],
  },
  "rd-em-lacunas-ethertype-fcs": {
    accept: [{ answer: ["0800", "0806", "FF:FF:FF:FF:FF:FF", "Frame Check Sequence"] }],
    reject: [
      { why: "trocou IPv4 e ARP", answer: ["0x0806", "0x0800", "ff:ff:ff:ff:ff:ff", "FCS"] },
      { why: "confundiu FCS com SFD", answer: ["0x0800", "0x0806", "ff:ff:ff:ff:ff:ff", "SFD"] },
    ],
  },
  "rd-em-inspecionar-quadro": {
    accept: [
      {
        answer: `def inspecionar_quadro_ethernet(quadro_hex):
    texto = "".join(ch for ch in quadro_hex.lower() if ch not in " :\\n\\t")
    if len(texto) % 2 != 0 or len(texto) < 28:
        raise ValueError("quadro invalido")
    dados = bytes.fromhex(texto)
    dst_bytes = dados[:6]
    src_bytes = dados[6:12]
    et_hex = dados[12:14].hex()
    mapa = {"0800": "IPv4", "0806": "ARP", "86dd": "IPv6"}
    mac_dst = ":".join(f"{b:02x}" for b in dst_bytes)
    mac_src = ":".join(f"{b:02x}" for b in src_bytes)
    if mac_dst == "ff:ff:ff:ff:ff:ff":
        tipo = "broadcast"
    elif dst_bytes[0] % 2 == 1:
        tipo = "multicast"
    else:
        tipo = "unicast"
    payload = len(dados) - 14
    return {
        "mac_destino": mac_dst,
        "mac_origem": mac_src,
        "ethertype": "0x" + et_hex,
        "protocolo": mapa.get(et_hex, "desconhecido"),
        "tipo_destino": tipo,
        "origem_local": bool((src_bytes[0] >> 1) & 1),
        "payload_bytes": payload,
        "precisa_padding": payload < 46,
    }
`,
      },
    ],
    reject: [
      {
        why: "marcou 46 bytes exatos como precisando de padding (<= 46 em vez de < 46)",
        swap: [["payload_bytes < 46", "payload_bytes <= 46"]],
      },
      {
        why: "trocou MAC de origem e MAC de destino ao fatiar os 12 primeiros bytes",
        swap: [["dst = raw[0:6]\n    src = raw[6:12]", "src = raw[0:6]\n    dst = raw[6:12]"]],
      },
      {
        why: "não validou tamanho mínimo de 14 bytes",
        swap: [
          ['if len(raw) < 14:\n        raise ValueError("quadro menor que 14 bytes")', "pass"],
        ],
      },
      {
        why: "retornou dicionário fixo do exemplo ARP",
        answer: `def inspecionar_quadro_ethernet(quadro_hex):
    return {
        "mac_destino": "ff:ff:ff:ff:ff:ff",
        "mac_origem": "02:40:10:00:00:11",
        "ethertype": "0x0806",
        "protocolo": "ARP",
        "tipo_destino": "broadcast",
        "origem_local": True,
        "payload_bytes": 28,
        "precisa_padding": True,
    }
`,
      },
    ],
  },
};
