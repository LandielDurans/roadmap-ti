import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-de-numero-ttl-final": {
    accept: [{ answer: "61" }],
    reject: [
      { why: "descontou também o destino final piano", answer: "60" },
      { why: "esqueceu de decrementar o TTL", answer: "64" },
    ],
  },
  "rd-de-lacunas-ip-route": {
    accept: [{ answer: ["Forwarding Information Base", "GET", "0.0.0.0/0"] }],
    reject: [
      { why: "usou show em vez de get para consulta direta", answer: ["FIB", "show", "0.0.0.0/0"] },
      { why: "escreveu /32 na rota padrão", answer: ["FIB", "get", "0.0.0.0/32"] },
    ],
  },
  "rd-de-selecionar-rota-lpm": {
    accept: [
      {
        answer: `import ipaddress
def escolher_rota(tabela_rotas, destino_ip):
    ip = ipaddress.IPv4Address(destino_ip)
    melhor = None
    melhor_chave = None
    for r in tabela_rotas:
        net = ipaddress.IPv4Network(r["prefixo"], strict=False)
        if ip in net:
            chave = (net.prefixlen, -r["metrica"])
            if melhor_chave is None or chave > melhor_chave:
                melhor_chave = chave
                melhor = r
    return melhor
`,
      },
    ],
    reject: [
      {
        why: "devolveu a primeira rota que casou em vez de aplicar LPM",
        answer: `import ipaddress
def escolher_rota(tabela_rotas, destino_ip):
    ip = ipaddress.IPv4Address(destino_ip)
    for r in tabela_rotas:
        if ip in ipaddress.IPv4Network(r["prefixo"], strict=False):
            return r
    return None
`,
      },
      {
        why: "escolheu a menor métrica ignorando o comprimento do prefixo",
        swap: [
          [
            'candidatas.sort(key=lambda item: (-item[0], item[1]["metrica"]))',
            'candidatas.sort(key=lambda item: (item[1]["metrica"], -item[0]))',
          ],
        ],
      },
    ],
  },
  "rd-de-encaminhar-pacote": {
    accept: [
      {
        answer: `import ipaddress
def encaminhar_pacote(tabela_rotas, pacote):
    if pacote["ttl"] <= 1:
        return {"acao": "descartar", "icmp": "ICMP_TIME_EXCEEDED", "novo_ttl": 0, "interface": None, "next_hop": None, "prefixo": None}
    dst = ipaddress.IPv4Address(pacote["ip_destino"])
    matches = [(ipaddress.IPv4Network(r["prefixo"], strict=False).prefixlen, r) for r in tabela_rotas if dst in ipaddress.IPv4Network(r["prefixo"], strict=False)]
    if not matches:
        return {"acao": "descartar", "icmp": "ICMP_NET_UNREACHABLE", "novo_ttl": pacote["ttl"], "interface": None, "next_hop": None, "prefixo": None}
    best = min(matches, key=lambda x: (-x[0], x[1]["metrica"]))[1]
    return {"acao": "encaminhar", "icmp": None, "novo_ttl": pacote["ttl"] - 1, "interface": best["interface"], "next_hop": best["next_hop"], "prefixo": best["prefixo"]}
`,
      },
    ],
    reject: [
      {
        why: "escolheu a primeira rota da tabela em vez de aplicar LPM",
        swap: [['candidatas.sort(key=lambda item: (-item[0], item[1]["metrica"]))', "pass"]],
      },
      {
        why: "só descartou quando TTL <= 0, deixando passar TTL == 1 virando 0",
        swap: [["if ttl <= 1:", "if ttl <= 0:"]],
      },
      {
        why: "esqueceu de decrementar o TTL ao encaminhar",
        swap: [['"novo_ttl": ttl - 1,', '"novo_ttl": ttl,']],
      },
      {
        why: "escolheu menor métrica antes do prefixo mais longo",
        swap: [
          [
            'candidatas.sort(key=lambda item: (-item[0], item[1]["metrica"]))',
            'candidatas.sort(key=lambda item: (item[1]["metrica"], -item[0]))',
          ],
        ],
      },
    ],
  },
};
