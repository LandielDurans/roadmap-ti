import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt-mat-prever-multiplicacao": {
    accept: [{ answer: "[6, -6, 6]" }],
    reject: [
      { why: "errou o sinal em (-1) * (-2)", answer: "[6, -6, 2]" },
      { why: "esqueceu o sinal negativo na segunda linha", answer: "[6, 6, 6]" },
    ],
  },
  "dt-mat-py-transposta": {
    accept: [
      {
        answer: `def transposta(A):
    if len(A) == 0 or len(A[0]) == 0:
        raise ValueError("vazia")
    largura = len(A[0])
    for linha in A:
        if len(linha) != largura:
            raise ValueError("irregular")
    return [list(col) for col in zip(*A)]`,
      },
    ],
    reject: [
      {
        why: "usa zip(*A) sem validar linhas irregulares",
        answer: `def transposta(A):
    return [list(col) for col in zip(*A)]`,
      },
      {
        why: "devolve a própria matriz A sem transpor",
        answer: `def transposta(A):
    if not A or not A[0]:
        raise ValueError("vazia")
    return A`,
      },
      {
        why: "solução preguiçosa devolvendo matriz fixa",
        answer: `def transposta(A):
    return [[1, 4], [2, 5], [3, 6]]`,
      },
    ],
  },
  "dt-mat-lacunas-sistema": {
    accept: [
      { answer: ["quadrada", "identidade", "singular"] },
      { answer: ["quadrada", "I", "singular"] },
    ],
    reject: [
      { why: "trocou quadrada por retangular", answer: ["retangular", "identidade", "singular"] },
      { why: "trocou singular por simétrica", answer: ["quadrada", "identidade", "simétrica"] },
    ],
  },
  "dt-mat-achar-bug-matmul": {
    accept: [{ answer: ["7"] }],
    reject: [
      { why: "marcou a linha de leitura de dimensões", answer: ["2"] },
      { why: "marcou duas linhas", answer: ["6", "7"] },
    ],
  },
  "dt-mat-py-multiplicar": {
    accept: [
      {
        answer: `import math

def multiplicar(A, B):
    if not A or not B or not A[0] or not B[0]:
        raise ValueError("vazia")
    k = len(A[0])
    if any(len(r) != k for r in A):
        raise ValueError("A irregular")
    n = len(B[0])
    if any(len(r) != n for r in B):
        raise ValueError("B irregular")
    if k != len(B):
        raise ValueError("incompatível")
    out = []
    for linha in A:
        nova = []
        for j in range(n):
            nova.append(math.fsum(linha[t] * B[t][j] for t in range(k)))
        out.append(nova)
    return out`,
      },
    ],
    reject: [
      {
        why: "não valida dimensão interna incompatível",
        swap: [['    if k_a != k_b:\n        raise ValueError("dimensões incompatíveis")\n', ""]],
      },
      {
        why: "multiplica B[j][t] em vez de B[t][j]",
        swap: [["B[t][j]", "B[j][t]"]],
      },
      {
        why: "solução preguiçosa devolvendo valor fixo",
        answer: `def multiplicar(A, B):
    return [[19.0, 22.0], [43.0, 50.0]]`,
      },
    ],
  },
  "dt-mat-py-prever-lote": {
    accept: [
      {
        answer: `import math

def prever_lote(X, w, b):
    if len(X) == 0 or len(X[0]) == 0:
        raise ValueError("X vazia")
    p = len(X[0])
    for row in X:
        if len(row) != p:
            raise ValueError("X irregular")
    if len(w) != p:
        raise ValueError("w incompatível")
    res = []
    for row in X:
        res.append(math.fsum(a * c for a, c in zip(row, w)) + b)
    return res`,
      },
    ],
    reject: [
      {
        why: "esquece de somar o intercepto b",
        swap: [[" + [b]", ""]],
      },
      {
        why: "não valida len(w) != p e deixa zip cortar silenciosamente",
        answer: `import math

def prever_lote(X, w, b):
    if not X or not X[0]:
        raise ValueError("vazia")
    return [math.fsum(a * c for a, c in zip(row, w)) + b for row in X]`,
      },
      {
        why: "solução preguiçosa devolvendo lista fixa",
        answer: `def prever_lote(X, w, b):
    return [3.4, 0.0, 5.5]`,
      },
    ],
  },
};
