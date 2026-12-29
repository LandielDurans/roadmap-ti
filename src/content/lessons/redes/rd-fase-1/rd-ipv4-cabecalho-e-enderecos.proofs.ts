import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-ip-tamanho-ihl": {
    accept: [{ answer: "24" }],
    reject: [
      { why: "respondeu apenas o valor bruto do IHL sem multiplicar por 4", answer: "6" },
      { why: "respondeu o padrão de 20 bytes ignorando IHL=6", answer: "20" },
    ],
  },
  "rd-ip-lacunas-protocolos": {
    accept: [{ answer: ["20", "1", "6", "17"] }],
    reject: [
      { why: "trocou TCP (6) e UDP (17)", answer: ["20", "1", "17", "6"] },
      { why: "colocou 40 bytes no cabeçalho IPv4", answer: ["40", "1", "6", "17"] },
    ],
  },
  "rd-ip-prever-cabecalho": {
    accept: [{ answer: "v4 ihl=20 ttl=64 proto=6\n10.40.10.11 -> 10.42.10.11" }],
    reject: [
      {
        why: "esqueceu de multiplicar IHL por 4",
        answer: "v4 ihl=5 ttl=64 proto=6\n10.40.10.11 -> 10.42.10.11",
      },
      {
        why: "leu 0x40 como 40 em decimal em vez de 64",
        answer: "v4 ihl=20 ttl=40 proto=6\n10.40.10.11 -> 10.42.10.11",
      },
    ],
  },
  "rd-ip-classificar-faixa": {
    accept: [
      {
        answer: `def classificar_ipv4(ip):
    itens = ip.strip().split(".")
    if len(itens) != 4:
        raise ValueError("invalido")
    nums = [int(x) for x in itens]
    if any(n < 0 or n > 255 for n in nums):
        raise ValueError("fora do limite")
    a, b, c, d = nums
    if nums == [0, 0, 0, 0]:
        return "indefinido"
    if nums == [255, 255, 255, 255]:
        return "broadcast"
    if a == 127:
        return "loopback"
    if a == 169 and b == 254:
        return "link-local"
    if a == 100 and 64 <= b < 128:
        return "cgnat"
    if (a == 192 and b == 0 and c == 2) or (a == 198 and b == 51 and c == 100) or (a == 203 and b == 0 and c == 113):
        return "documentacao"
    if a == 10 or (a == 172 and 16 <= b < 32) or (a == 192 and b == 168):
        return "privado"
    if 224 <= a < 240:
        return "multicast"
    return "publico"
`,
      },
    ],
    reject: [
      {
        why: "tratou toda a faixa 172.0.0.0/8 como privada, errando 172.32.0.1",
        swap: [["(a == 172 and 16 <= b <= 31)", "(a == 172)"]],
      },
      {
        why: "tratou todo 100.x como CGNAT, errando 100.128.0.1",
        swap: [["if a == 100 and 64 <= b <= 127:", "if a == 100:"]],
      },
      {
        why: "não validou octetos maiores que 255",
        swap: [
          [
            'if any(x < 0 or x > 255 for x in (a, b, c, d)):\n        raise ValueError("octeto fora de 0..255")',
            "pass",
          ],
        ],
      },
      {
        why: "retornou sempre privado",
        answer: `def classificar_ipv4(ip):
    return "privado"
`,
      },
    ],
  },
  "rd-ip-classificar-e-ler-cabecalho": {
    accept: [
      {
        answer: `def classificar_ipv4_e_ler_cabecalho(cabecalho_hex):
    limpo = "".join(c for c in cabecalho_hex if c not in " :\\n\\t")
    if len(limpo) % 2 != 0:
        raise ValueError("impar")
    b = bytes.fromhex(limpo)
    if len(b) < 20:
        raise ValueError("curto")
    ver = b[0] // 16
    ihl = b[0] % 16
    if ver != 4 or ihl < 5 or len(b) < ihl * 4:
        raise ValueError("invalido")
    def cls(octs):
        x, y, z, w = octs
        if octs == (0, 0, 0, 0): return "indefinido"
        if octs == (255, 255, 255, 255): return "broadcast"
        if x == 127: return "loopback"
        if x == 169 and y == 254: return "link-local"
        if x == 100 and 64 <= y <= 127: return "cgnat"
        if (x, y, z) in [(192, 0, 2), (198, 51, 100), (203, 0, 113)]: return "documentacao"
        if x == 10 or (x == 172 and 16 <= y <= 31) or (x == 192 and y == 168): return "privado"
        if 224 <= x <= 239: return "multicast"
        return "publico"
    protos = {1: "ICMP", 6: "TCP", 17: "UDP"}
    p = b[9]
    s = tuple(b[12:16])
    d = tuple(b[16:20])
    return {
        "versao": ver,
        "ihl_bytes": ihl * 4,
        "comprimento_total": int.from_bytes(b[2:4], "big"),
        "ttl": b[8],
        "protocolo": protos.get(p, f"outro({p})"),
        "ip_origem": ".".join(map(str, s)),
        "ip_destino": ".".join(map(str, d)),
        "classe_origem": cls(s),
        "classe_destino": cls(d),
    }
`,
      },
    ],
    reject: [
      {
        why: "classificou 172.32.0.1 como privado",
        swap: [["(a == 172 and 16 <= b <= 31)", "(a == 172 and b >= 16)"]],
      },
      {
        why: "devolveu IHL bruto em vez de multiplicar por 4 bytes",
        swap: [['"ihl_bytes": ihl * 4,', '"ihl_bytes": ihl,']],
      },
      {
        why: "não recusou versão diferente de 4",
        swap: [
          ["if versao != 4 or ihl < 5 or len(raw) < ihl * 4:", "if ihl < 5 or len(raw) < ihl * 4:"],
        ],
      },
      {
        why: "retornou dicionário fixo do exemplo de sala para piano",
        answer: `def classificar_ipv4_e_ler_cabecalho(cabecalho_hex):
    return {
        "versao": 4,
        "ihl_bytes": 20,
        "comprimento_total": 60,
        "ttl": 64,
        "protocolo": "TCP",
        "ip_origem": "10.40.10.11",
        "ip_destino": "10.42.10.11",
        "classe_origem": "privado",
        "classe_destino": "privado",
    }
`,
      },
    ],
  },
};
