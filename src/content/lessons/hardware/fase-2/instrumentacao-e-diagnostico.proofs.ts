import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "que-velocidade-e-essa": {
    accept: [
      // Laço à mão, com a diferença medida em proporção à medida.
      {
        answer: `PADRAO = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200]

def velocidade(bordas):
    menor = None
    for i in range(1, len(bordas)):
        d = bordas[i] - bordas[i - 1]
        if menor is None or d < menor:
            menor = d
    if menor is None:
        return None
    for v in PADRAO:
        if abs(1e6 / menor / v - 1) <= 0.03:
            return v
`,
      },
      // Ordena por distância.
      {
        answer: `PADRAO = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200]

def velocidade(bordas):
    pulsos = sorted(b - a for a, b in zip(bordas, bordas[1:]))
    if not pulsos:
        return None
    medida = 10**6 / pulsos[0]
    melhor = sorted(PADRAO, key=lambda v: abs(v - medida))[0]
    return melhor if abs(melhor - medida) / medida < 0.03 else None
`,
      },
    ],
    reject: [
      {
        why: "usa o primeiro intervalo, e não o mais curto",
        swap: [["min(b - a for a, b in zip(bordas, bordas[1:]))", "bordas[1] - bordas[0]"]],
      },
      {
        why: "usa a média dos intervalos",
        swap: [
          [
            "min(b - a for a, b in zip(bordas, bordas[1:]))",
            "(bordas[-1] - bordas[0]) / (len(bordas) - 1)",
          ],
        ],
      },
      {
        why: "devolve a medida, e não a velocidade da lista",
        swap: [["    return perto", "    return round(medida)"]],
      },
      {
        why: "sempre devolve a mais próxima, por pior que seja",
        swap: [["    if abs(perto - medida) > 0.03 * perto:\n        return None\n", ""]],
      },
      { why: "aceita 5% de diferença", swap: [["0.03", "0.05"]] },
      { why: "aceita só 1% de diferença", swap: [["0.03", "0.01"]] },
      {
        why: "só recusa quando está rápido demais",
        swap: [["abs(perto - medida) >", "medida - perto >"]],
      },
      {
        why: "só recusa quando está lento demais",
        swap: [["abs(perto - medida) >", "perto - medida >"]],
      },
      {
        why: "quebra com menos de duas bordas",
        swap: [["    if len(bordas) < 2:\n        return None\n", ""]],
      },
      {
        why: "trata uma borda só como captura válida",
        swap: [["len(bordas) < 2", "len(bordas) < 1"]],
      },
    ],
  },
};
