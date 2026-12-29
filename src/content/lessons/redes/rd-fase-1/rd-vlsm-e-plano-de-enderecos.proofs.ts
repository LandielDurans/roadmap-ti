import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "rd-vl-prefixo-para-hosts": {
    accept: [{ answer: "25" }],
    reject: [
      { why: "escolheu /26 que só suporta 62 hosts úteis", answer: "26" },
      { why: "desperdiçou um /24 inteiro", answer: "24" },
    ],
  },
  "rd-vl-lacunas-semantica": {
    accept: [{ answer: ["Matriz", "mídia", "41", "30"] }],
    reject: [
      { why: "trocou matriz por farol", answer: ["farol", "midia", "41", "30"] },
      {
        why: "colocou terceiro octeto 10 (sala) em vez de 30 (gerencia)",
        answer: ["matriz", "midia", "41", "10"],
      },
    ],
  },
  "rd-vl-menor-prefixo": {
    accept: [
      {
        answer: `import math
def menor_prefixo(hosts_necessarios):
    if not isinstance(hosts_necessarios, int) or isinstance(hosts_necessarios, bool) or hosts_necessarios <= 0 or hosts_necessarios > (2**32 - 2):
        raise ValueError("invalido")
    if hosts_necessarios == 1:
        return 32
    if hosts_necessarios == 2:
        return 31
    bits = math.ceil(math.log2(hosts_necessarios + 2))
    return 32 - bits
`,
      },
    ],
    reject: [
      {
        why: "esqueceu de somar +2 (rede e broadcast), errando 63 hosts como /26",
        swap: [
          [
            "if (1 << bits_host) - 2 >= hosts_necessarios:",
            "if (1 << bits_host) >= hosts_necessarios:",
          ],
        ],
      },
      {
        why: "usou /30 em vez de /31 para 2 hosts",
        swap: [["if hosts_necessarios == 2:\n        return 31", "pass"]],
      },
      {
        why: "devolveu sempre 24",
        answer: `def menor_prefixo(hosts_necessarios):
    return 24
`,
      },
    ],
  },
  "rd-vl-detectar-sobreposicao": {
    accept: [
      {
        answer: `import ipaddress
def tem_sobreposicao(blocos):
    intervalos = []
    for b in blocos:
        net = ipaddress.IPv4Network(b.strip(), strict=False)
        intervalos.append((int(net.network_address), int(net.broadcast_address)))
    intervalos.sort()
    for i in range(1, len(intervalos)):
        if intervalos[i][0] <= intervalos[i - 1][1]:
            return True
    return False
`,
      },
    ],
    reject: [
      {
        why: "comparou apenas blocos adjacentes sem ordenar antes",
        answer: `import ipaddress
def tem_sobreposicao(blocos):
    redes = [ipaddress.IPv4Network(b.strip(), strict=False) for b in blocos]
    for i in range(1, len(redes)):
        if redes[i].overlaps(redes[i - 1]):
            return True
    return False
`,
      },
      {
        why: "comparou igualdade de texto em vez de sobreposição de faixas",
        answer: `def tem_sobreposicao(blocos):
    return len(set(blocos)) != len(blocos)
`,
      },
    ],
  },
  "rd-vl-alocar-vlsm": {
    accept: [
      {
        answer: `import ipaddress
def alocar_vlsm(bloco_base, demandas):
    base = ipaddress.IPv4Network(bloco_base, strict=False)
    if not demandas:
        return []
    def pref(h):
        if type(h) is not int or h <= 0:
            raise ValueError("invalido")
        if h == 1: return 32
        if h == 2: return 31
        b = 2
        while (2 ** b) - 2 < h:
            b += 1
        return 32 - b
    itens = sorted([(pref(d["hosts"]), d["nome"]) for d in demandas])
    atual = int(base.network_address)
    limite = int(base.broadcast_address)
    out = []
    for p, nome in itens:
        tam = 2 ** (32 - p)
        resto = atual % tam
        if resto:
            atual += tam - resto
        fim = atual + tam - 1
        if fim > limite:
            raise ValueError("sem espaco")
        rede = str(ipaddress.IPv4Address(atual))
        if p == 32:
            bcast, u1, u2, ut = None, rede, rede, 1
        elif p == 31:
            bcast, u1, u2, ut = None, rede, str(ipaddress.IPv4Address(atual + 1)), 2
        else:
            bcast = str(ipaddress.IPv4Address(fim))
            u1 = str(ipaddress.IPv4Address(atual + 1))
            u2 = str(ipaddress.IPv4Address(fim - 1))
            ut = tam - 2
        out.append({"nome": nome, "cidr": f"{rede}/{p}", "rede": rede, "broadcast": bcast, "primeiro_util": u1, "ultimo_util": u2, "hosts_uteis": ut})
        atual = fim + 1
    return out
`,
      },
    ],
    reject: [
      {
        why: "não ordenou do maior bloco para o menor, alocando na ordem de entrada",
        swap: [["preparadas.sort(key=lambda item: (item[0], item[1]))", "pass"]],
      },
      {
        why: "não verificou se o bloco alocado ultrapassou o fim do bloco_base",
        swap: [
          [
            'if fim > fim_base:\n            raise ValueError("espaco insuficiente no bloco_base")',
            "pass",
          ],
        ],
      },
      {
        why: "não tratou /31 como 2 úteis sem broadcast",
        swap: [["elif pref == 31:", "elif pref == 99:"]],
      },
      {
        why: "devolveu sempre lista vazia",
        answer: `def alocar_vlsm(bloco_base, demandas):
    return []
`,
      },
    ],
  },
};
