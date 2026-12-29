import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-bh-octeto-para-decimal": {
    accept: [{ answer: "42" }],
    reject: [
      { why: "esqueceu o bit de peso 2", answer: "40" },
      { why: "inverteu a ordem dos pesos", answer: "84" },
    ],
  },
  "rd-bh-unidades-e-ancoras": {
    accept: [{ answer: ["bits", "8", "4", "224"] }],
    reject: [
      { why: "escreveu bytes em vez de bits", answer: ["bytes", "8", "4", "224"] },
      { why: "somou errado 128+64+32", answer: ["bits", "8", "4", "192"] },
    ],
  },
  "rd-bh-rede-e-broadcast-ipv4": {
    accept: [
      {
        answer: `def aplicar_mascara(ip_str, mascara_str):
    ip = list(map(int, ip_str.split(".")))
    ms = list(map(int, mascara_str.split(".")))
    rede = [ip[i] & ms[i] for i in range(4)]
    bcast = [rede[i] | (255 - ms[i]) for i in range(4)]
    return {
        "rede": ".".join(map(str, rede)),
        "broadcast": ".".join(map(str, bcast)),
        "hex_ip": ":".join(f"{v:02x}" for v in ip),
    }
`,
      },
    ],
    reject: [
      {
        why: "esqueceu o zero à esquerda no formato hexadecimal",
        answer: `def aplicar_mascara(ip_str, mascara_str):
    ip = [int(x) for x in ip_str.split(".")]
    mask = [int(x) for x in mascara_str.split(".")]
    rede = [a & b for a, b in zip(ip, mask)]
    bcast = [r | (255 - b) for r, b in zip(rede, mask)]
    return {"rede": ".".join(map(str, rede)), "broadcast": ".".join(map(str, bcast)), "hex_ip": ":".join(f"{x:x}" for x in ip)}
`,
      },
      {
        why: "chutou .255 no último octeto em vez de calcular com o inverso da máscara",
        answer: `def aplicar_mascara(ip_str, mascara_str):
    ip = [int(x) for x in ip_str.split(".")]
    mask = [int(x) for x in mascara_str.split(".")]
    rede = [a & b for a, b in zip(ip, mask)]
    bcast = rede[:3] + [255]
    return {"rede": ".".join(map(str, rede)), "broadcast": ".".join(map(str, bcast)), "hex_ip": ":".join(f"{x:02x}" for x in ip)}
`,
      },
      {
        why: "usou OR no lugar de AND para calcular a rede",
        answer: `def aplicar_mascara(ip_str, mascara_str):
    ip = [int(x) for x in ip_str.split(".")]
    mask = [int(x) for x in mascara_str.split(".")]
    rede = [a | b for a, b in zip(ip, mask)]
    bcast = [r | (255 - b) for r, b in zip(rede, mask)]
    return {"rede": ".".join(map(str, rede)), "broadcast": ".".join(map(str, bcast)), "hex_ip": ":".join(f"{x:02x}" for x in ip)}
`,
      },
    ],
  },
  "rd-bh-atrasos-enlace": {
    accept: [
      {
        answer: `def calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000):
    if min(tamanho_bytes, distancia_km) < 0 or taxa_mbps <= 0 or velocidade_km_s <= 0:
        raise ValueError("invalido")
    t = tamanho_bytes * 8 / (taxa_mbps * 1000)
    p = distancia_km / velocidade_km_s * 1000
    return {"transmissao_ms": round(t, 4), "propagacao_ms": round(p, 4), "total_ms": round(t + p, 4)}
`,
      },
    ],
    reject: [
      {
        why: "esqueceu de multiplicar bytes por 8",
        answer: `def calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000):
    if taxa_mbps <= 0 or velocidade_km_s <= 0 or tamanho_bytes < 0 or distancia_km < 0:
        raise ValueError("invalido")
    t = (tamanho_bytes / (taxa_mbps * 1_000_000)) * 1000
    p = (distancia_km / velocidade_km_s) * 1000
    return {"transmissao_ms": round(t, 4), "propagacao_ms": round(p, 4), "total_ms": round(t + p, 4)}
`,
      },
      {
        why: "usou base binária 1024*1024 em vez de 1.000.000 para Mbps",
        answer: `def calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000):
    if taxa_mbps <= 0 or velocidade_km_s <= 0 or tamanho_bytes < 0 or distancia_km < 0:
        raise ValueError("invalido")
    t = (tamanho_bytes * 8 / (taxa_mbps * 1024 * 1024)) * 1000
    p = (distancia_km / velocidade_km_s) * 1000
    return {"transmissao_ms": round(t, 4), "propagacao_ms": round(p, 4), "total_ms": round(t + p, 4)}
`,
      },
      {
        why: "não validou taxa zero e deixou ZeroDivisionError escapar",
        answer: `def calcular_atrasos(tamanho_bytes, taxa_mbps, distancia_km, velocidade_km_s=200000):
    t = (tamanho_bytes * 8 / (taxa_mbps * 1_000_000)) * 1000
    p = (distancia_km / velocidade_km_s) * 1000
    return {"transmissao_ms": round(t, 4), "propagacao_ms": round(p, 4), "total_ms": round(t + p, 4)}
`,
      },
    ],
  },
  "rd-bh-decodificar-cabecalho-ipv4": {
    accept: [
      {
        answer: `def ler_cabecalho_ipv4(bytes_hex):
    if len(bytes_hex) < 20:
        raise ValueError("curto")
    raw = bytes(int(h, 16) for h in bytes_hex)
    return {
        "versao": raw[0] // 16,
        "ihl_bytes": (raw[0] % 16) * 4,
        "comprimento_total": int.from_bytes(raw[2:4], "big"),
        "ttl": raw[8],
        "protocolo": raw[9],
        "origem": ".".join(map(str, raw[12:16])),
        "destino": ".".join(map(str, raw[16:20])),
    }
`,
      },
    ],
    reject: [
      {
        why: "leu comprimento total em little-endian em vez de big-endian",
        answer: `def ler_cabecalho_ipv4(bytes_hex):
    if len(bytes_hex) < 20:
        raise ValueError("curto")
    raw = bytes(int(h, 16) for h in bytes_hex)
    return {
        "versao": raw[0] >> 4,
        "ihl_bytes": (raw[0] & 0x0F) * 4,
        "comprimento_total": int.from_bytes(raw[2:4], "little"),
        "ttl": raw[8],
        "protocolo": raw[9],
        "origem": ".".join(map(str, raw[12:16])),
        "destino": ".".join(map(str, raw[16:20])),
    }
`,
      },
      {
        why: "esqueceu de multiplicar o IHL por 4 para obter bytes",
        answer: `def ler_cabecalho_ipv4(bytes_hex):
    if len(bytes_hex) < 20:
        raise ValueError("curto")
    b = [int(x, 16) for x in bytes_hex]
    return {
        "versao": b[0] >> 4,
        "ihl_bytes": b[0] & 0x0F,
        "comprimento_total": (b[2] << 8) | b[3],
        "ttl": b[8],
        "protocolo": b[9],
        "origem": ".".join(map(str, b[12:16])),
        "destino": ".".join(map(str, b[16:20])),
    }
`,
      },
      {
        why: "não validou cabeçalho menor que 20 bytes com ValueError",
        answer: `def ler_cabecalho_ipv4(bytes_hex):
    b = [int(x, 16) for x in bytes_hex]
    return {
        "versao": b[0] >> 4,
        "ihl_bytes": (b[0] & 0x0F) * 4,
        "comprimento_total": (b[2] << 8) | b[3],
        "ttl": b[8],
        "protocolo": b[9],
        "origem": ".".join(map(str, b[12:16])),
        "destino": ".".join(map(str, b[16:20])),
    }
`,
      },
    ],
  },
};
