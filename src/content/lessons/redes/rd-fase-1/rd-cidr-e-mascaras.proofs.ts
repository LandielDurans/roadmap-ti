import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-cm-hosts-uteis-27": {
    accept: [{ answer: "30" }],
    reject: [
      { why: "esqueceu de descontar rede e broadcast", answer: "32" },
      { why: "confundiu /27 com /26", answer: "62" },
    ],
  },
  "rd-cm-lacunas-barra-31-32": {
    accept: [{ answer: ["2", "254", "1", "255"] }],
    reject: [
      { why: "disse 0 endereços úteis para /31", answer: ["0", "254", "1", "255"] },
      { why: "colocou 252 (máscara de /30) em vez de 254", answer: ["2", "252", "1", "255"] },
    ],
  },
  "rd-cm-prever-mascara-and": {
    accept: [{ answer: "10.40.10.128 10.40.10.159" }],
    reject: [
      {
        why: "usou o próximo bloco 160 como broadcast em vez de 159",
        answer: "10.40.10.128 10.40.10.160",
      },
      { why: "errou o alinhamento de /27", answer: "10.40.10.138 10.40.10.159" },
    ],
  },
  "rd-cm-mesma-subrede": {
    accept: [
      {
        answer: `def mesma_subrede(ip1, ip2, prefixo):
    if type(prefixo) is not int or prefixo < 0 or prefixo > 32:
        raise ValueError("prefixo invalido")
    def conv(s):
        ps = s.strip().split(".")
        if len(ps) != 4:
            raise ValueError("ip invalido")
        nums = [int(x) for x in ps]
        if any(x < 0 or x > 255 for x in nums):
            raise ValueError("octeto invalido")
        return (nums[0] << 24) + (nums[1] << 16) + (nums[2] << 8) + nums[3]
    a, b = conv(ip1), conv(ip2)
    if prefixo == 0:
        return True
    shift = 32 - prefixo
    return (a >> shift) == (b >> shift)
`,
      },
    ],
    reject: [
      {
        why: "comparou apenas os 3 primeiros octetos, ignorando o prefixo /25 e /22",
        answer: `def mesma_subrede(ip1, ip2, prefixo):
    if not (0 <= prefixo <= 32):
        raise ValueError("invalido")
    return ip1.split(".")[:3] == ip2.split(".")[:3]
`,
      },
      {
        why: "não tratou prefixo == 0 (deslocamento de 32 bits em Python não zera sem cuidado)",
        swap: [
          [
            "mascara = 0 if prefixo == 0 else ((0xFFFFFFFF << (32 - prefixo)) & 0xFFFFFFFF)",
            "mascara = 0xFFFFFFFF >> (32 - prefixo)",
          ],
        ],
      },
      {
        why: "devolveu sempre True",
        answer: `def mesma_subrede(ip1, ip2, prefixo):
    return True
`,
      },
    ],
  },
  "rd-cm-analisar-cidr": {
    accept: [
      {
        answer: `def analisar_cidr(cidr):
    if cidr.count("/") != 1:
        raise ValueError("cidr invalido")
    ip_s, p_s = cidr.strip().split("/")
    octs = ip_s.split(".")
    if len(octs) != 4:
        raise ValueError("ip invalido")
    nums = [int(x) for x in octs]
    if any(x < 0 or x > 255 for x in nums):
        raise ValueError("octeto invalido")
    p = int(p_s)
    if p < 0 or p > 32:
        raise ValueError("prefixo invalido")
    ip_n = (nums[0] << 24) + (nums[1] << 16) + (nums[2] << 8) + nums[3]
    mask = ((1 << p) - 1) << (32 - p) if p > 0 else 0
    net = ip_n & mask
    total = 2 ** (32 - p)
    fmt = lambda n: f"{(n >> 24) & 255}.{(n >> 16) & 255}.{(n >> 8) & 255}.{n & 255}"
    if p == 32:
        return {"rede": fmt(net), "mascara": fmt(mask), "broadcast": None, "primeiro_util": fmt(net), "ultimo_util": fmt(net), "total_enderecos": 1, "hosts_uteis": 1}
    if p == 31:
        return {"rede": fmt(net), "mascara": fmt(mask), "broadcast": None, "primeiro_util": fmt(net), "ultimo_util": fmt(net + 1), "total_enderecos": 2, "hosts_uteis": 2}
    bc = net + total - 1
    return {"rede": fmt(net), "mascara": fmt(mask), "broadcast": fmt(bc), "primeiro_util": fmt(net + 1), "ultimo_util": fmt(bc - 1), "total_enderecos": total, "hosts_uteis": total - 2}
`,
      },
    ],
    reject: [
      {
        why: "tratou /31 com a fórmula geral 2^(32-n)-2 (0 úteis) em vez da RFC 3021",
        swap: [["elif prefixo == 31:", "elif prefixo == 99:"]],
      },
      {
        why: "tratou /32 como tendo broadcast e -1 úteis",
        swap: [["if prefixo == 32:", "if prefixo == 98:"]],
      },
      {
        why: "não aplicou AND para alinhar o endereço de rede quando recebe IP de host (ex.: .75/26)",
        swap: [["rede_int = ip_int & mascara", "rede_int = ip_int"]],
      },
      {
        why: "devolveu resultado fixo de 10.40.10.64/26",
        answer: `def analisar_cidr(cidr):
    return {
        "rede": "10.40.10.64",
        "mascara": "255.255.255.192",
        "broadcast": "10.40.10.127",
        "primeiro_util": "10.40.10.65",
        "ultimo_util": "10.40.10.126",
        "total_enderecos": 64,
        "hosts_uteis": 62,
    }
`,
      },
    ],
  },
};
