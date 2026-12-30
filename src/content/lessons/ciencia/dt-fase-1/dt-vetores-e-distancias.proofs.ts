import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-vet-num-normas": {
    accept: [{ answer: "12" }, { answer: "12.0" }],
    reject: [
      { why: "informou apenas a norma L2 (5)", answer: "5" },
      { why: "informou apenas a norma L1 (7)", answer: "7" },
    ],
  },
  "dt-vet-py-normas-e-dot": {
    accept: [
      {
        answer: `import math

def resumo_vetorial(u, v):
    if len(u) == 0 or len(u) != len(v):
        raise ValueError("dimensoes invalidas")
    dot = math.fsum(u[i] * v[i] for i in range(len(u)))
    l1 = math.fsum(abs(x) for x in u)
    l2 = math.hypot(*u)
    dl1 = math.fsum(abs(u[i] - v[i]) for i in range(len(u)))
    dl2 = math.dist(u, v)
    return {
        "dot": dot,
        "norma_l1_u": l1,
        "norma_l2_u": l2,
        "dist_l1": dl1,
        "dist_l2": dl2,
    }`,
      },
    ],
    reject: [
      {
        why: "não valida dimensões diferentes e trunca no zip",
        swap: [["if not u or len(u) != len(v):", "if not u:"]],
      },
      {
        why: "esquece abs() na norma L1 e erra com valores negativos",
        swap: [["abs(a) for a in u", "a for a in u"]],
      },
      {
        why: "esquece math.sqrt na distância euclidiana",
        swap: [
          [
            "dist_l2 = math.sqrt(math.fsum((a - b) ** 2 for a, b in zip(u, v)))",
            "dist_l2 = math.fsum((a - b) ** 2 for a, b in zip(u, v))",
          ],
        ],
      },
      {
        why: "solução preguiçosa devolvendo dicionário fixo",
        answer: `def resumo_vetorial(u, v):
    return {"dot": 0.0, "norma_l1_u": 7.0, "norma_l2_u": 5.0, "dist_l1": 7.0, "dist_l2": 5.0}`,
      },
    ],
  },
  "dt-vet-prever-ortogonal": {
    accept: [{ answer: "0.0\n[5.0, 0.0]" }],
    reject: [
      { why: "errou o sinal do produto interno", answer: "4.0\n[5.0, 0.0]" },
      { why: "devolveu o vetor u inteiro em vez da projeção", answer: "0.0\n[5.0, 3.0]" },
    ],
  },
  "dt-vet-lacunas-distancias": {
    accept: [{ answer: ["sqrt", "fsum", "strict"] }],
    reject: [
      { why: "trocou sqrt por pow", answer: ["pow", "fsum", "strict"] },
      { why: "errou o nome do parâmetro strict do zip", answer: ["sqrt", "fsum", "exact"] },
    ],
  },
  "dt-vet-py-cosseno-seguro": {
    accept: [
      {
        answer: `import math

def semelhanca_cosseno(u, v):
    if len(u) == 0 or len(u) != len(v):
        raise ValueError("invalido")
    nu = math.hypot(*u)
    nv = math.hypot(*v)
    if nu == 0 or nv == 0:
        raise ValueError("vetor nulo")
    prod = math.fsum(a * b for a, b in zip(u, v))
    res = prod / (nu * nv)
    if res > 1.0:
        return 1.0
    if res < -1.0:
        return -1.0
    return res`,
      },
    ],
    reject: [
      {
        why: "não valida vetor nulo e dispara ZeroDivisionError em vez de ValueError",
        swap: [
          [
            `    if nu == 0.0 or nv == 0.0:
        raise ValueError("vetor nulo nao tem direcao definida")
`,
            "",
          ],
        ],
      },
      {
        why: "esquece raiz quadrada nas normas",
        swap: [["nu = math.sqrt(math.fsum(a * a for a in u))", "nu = math.fsum(a * a for a in u)"]],
      },
      {
        why: "solução preguiçosa devolvendo 1.0",
        answer: `def semelhanca_cosseno(u, v):
    return 1.0`,
      },
    ],
  },
  "dt-vet-py-estacao-mais-parecida": {
    accept: [
      {
        answer: `import math

def estacao_mais_parecida(alvo, estacoes, metrica="euclidiana"):
    if not alvo or not estacoes or metrica not in ("euclidiana", "cosseno"):
        raise ValueError("parametros invalidos")
    na = math.hypot(*alvo)
    if metrica == "cosseno" and na == 0:
        raise ValueError("alvo nulo")
    pares = []
    for nome in sorted(estacoes):
        v = estacoes[nome]
        if len(v) != len(alvo):
            raise ValueError("dimensao")
        if metrica == "euclidiana":
            val = math.dist(alvo, v)
        else:
            nv = math.hypot(*v)
            if nv == 0:
                raise ValueError("estacao nula")
            val = max(-1.0, min(1.0, math.fsum(x * y for x, y in zip(alvo, v)) / (na * nv)))
        pares.append((nome, val))
    melhor_nome, melhor_val = pares[0]
    for nome, val in pares[1:]:
        if math.isclose(val, melhor_val, abs_tol=1e-9):
            continue
        if (metrica == "euclidiana" and val < melhor_val) or (metrica == "cosseno" and val > melhor_val):
            melhor_nome, melhor_val = nome, val
    return {"estacao": melhor_nome, "valor": melhor_val}`,
      },
    ],
    reject: [
      {
        why: "escolhe menor valor também no cosseno em vez de maior semelhança",
        swap: [["and valor > melhor_valor", "and valor < melhor_valor"]],
      },
      {
        why: "não ordena chaves e falha no desempate alfabético",
        swap: [["for nome in sorted(estacoes.keys()):", "for nome in estacoes.keys():"]],
      },
      {
        why: "não valida vetor nulo da estação no cosseno e gera ZeroDivisionError",
        swap: [
          [
            `            if norma_vec == 0.0:
                raise ValueError(f"estacao {nome} possui vetor nulo")
`,
            "",
          ],
        ],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def estacao_mais_parecida(alvo, estacoes, metrica="euclidiana"):
    return {"estacao": "SC-02", "valor": 1.0}`,
      },
    ],
  },
};
