import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-ar-lacunas-proxy-arp": {
    accept: [{ answer: ["GARP", "proxy", "FLUSH"] }],
    reject: [
      { why: "trocou Gratuitous por Proxy", answer: ["Proxy", "Gratuitous", "flush"] },
      { why: "usou delete em vez de flush", answer: ["Gratuitous", "Proxy", "delete"] },
    ],
  },
  "rd-ar-prever-cache-arp": {
    accept: [
      {
        answer:
          "10.40.10.1 REACHABLE 02:40:00:00:00:01\n10.40.10.50 STALE 02:40:10:00:00:50\n10.40.10.99 FAILED BROADCAST_ARP",
      },
    ],
    reject: [
      {
        why: "imprimiu None em vez de BROADCAST_ARP",
        answer:
          "10.40.10.1 REACHABLE 02:40:00:00:00:01\n10.40.10.50 STALE 02:40:10:00:00:50\n10.40.10.99 FAILED None",
      },
      {
        why: "achou que STALE também não tinha MAC",
        answer:
          "10.40.10.1 REACHABLE 02:40:00:00:00:01\n10.40.10.50 STALE BROADCAST_ARP\n10.40.10.99 FAILED BROADCAST_ARP",
      },
    ],
  },
  "rd-ar-ip-alvo-arp": {
    accept: [
      {
        answer: `def alvo_arp(host_ip, prefixo, gateway_ip, destino_ip):
    def to_int(ip):
        a, b, c, d = map(int, ip.split("."))
        return (a << 24) | (b << 16) | (c << 8) | d
    mask = 0 if prefixo == 0 else ((0xFFFFFFFF << (32 - prefixo)) & 0xFFFFFFFF)
    if (to_int(host_ip) & mask) == (to_int(destino_ip) & mask):
        return destino_ip
    return gateway_ip
`,
      },
    ],
    reject: [
      {
        why: "comparou apenas os 3 primeiros octetos, errando /25 e /22",
        answer: `def alvo_arp(host_ip, prefixo, gateway_ip, destino_ip):
    if host_ip.split(".")[:3] == destino_ip.split(".")[:3]:
        return destino_ip
    return gateway_ip
`,
      },
      {
        why: "devolveu sempre o destino_ip ignorando o gateway",
        answer: `def alvo_arp(host_ip, prefixo, gateway_ip, destino_ip):
    return destino_ip
`,
      },
    ],
  },
  "rd-ar-simular-resolucao": {
    accept: [
      {
        answer: `def simular_resolucao_arp(host, tabela_arp, destino_ip):
    def to_int(ip):
        p = [int(x) for x in ip.split(".")]
        return (p[0] << 24) + (p[1] << 16) + (p[2] << 8) + p[3]
    pref = host["prefixo"]
    mask = 0 if pref == 0 else ((0xFFFFFFFF << (32 - pref)) & 0xFFFFFFFF)
    local = (to_int(host["ip"]) & mask) == (to_int(destino_ip) & mask)
    alvo = destino_ip if local else host["gateway"]
    reg = tabela_arp.get(alvo) or {}
    estado = reg.get("estado")
    mac = reg.get("mac")
    if mac and estado == "REACHABLE":
        return {"destino_local": local, "ip_arp": alvo, "acao": "envio_direto", "mac_destino": mac, "disparar_arp": False}
    if mac and estado == "STALE":
        return {"destino_local": local, "ip_arp": alvo, "acao": "envio_com_revalidacao", "mac_destino": mac, "disparar_arp": True}
    return {"destino_local": local, "ip_arp": alvo, "acao": "arp_request_broadcast", "mac_destino": "ff:ff:ff:ff:ff:ff", "disparar_arp": True}
`,
      },
    ],
    reject: [
      {
        why: "consultou tabela_arp pelo destino_ip mesmo quando o destino era remoto",
        swap: [
          ['ip_arp = destino_ip if destino_local else host["gateway"]', "ip_arp = destino_ip"],
        ],
      },
      {
        why: "tratou STALE como envio_direto sem revalidação",
        swap: [
          [
            'acao = "envio_com_revalidacao"\n        mac_destino = entrada["mac"]\n        disparar_arp = True',
            'acao = "envio_direto"\n        mac_destino = entrada["mac"]\n        disparar_arp = False',
          ],
        ],
      },
      {
        why: "retornou dicionário fixo de broadcast",
        answer: `def simular_resolucao_arp(host, tabela_arp, destino_ip):
    return {
        "destino_local": False,
        "ip_arp": host["gateway"],
        "acao": "arp_request_broadcast",
        "mac_destino": "ff:ff:ff:ff:ff:ff",
        "disparar_arp": True,
    }
`,
      },
    ],
  },
};
