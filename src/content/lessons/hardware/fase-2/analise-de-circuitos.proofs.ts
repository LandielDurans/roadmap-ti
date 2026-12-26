import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "tensao-de-um-no": {
    accept: [
      // Acumula em um laço, sem `sum`.
      {
        answer: `def tensao_no(ligacoes):
    if len(ligacoes) == 0:
        return None
    i = g = 0
    for par in ligacoes:
        i += par[0] / par[1]
        g += 1 / par[1]
    return i / g
`,
      },
      // Junta os resistores dois a dois, como equivalentes de Thévenin em paralelo.
      {
        answer: `def tensao_no(ligacoes):
    atual = None
    for v, r in ligacoes:
        if atual is None:
            atual = (v, r)
        else:
            va, ra = atual
            atual = ((va * r + v * ra) / (r + ra), r * ra / (r + ra))
    return atual[0] if atual else None
`,
      },
    ],
    reject: [
      {
        why: "a tensão é média simples, sem olhar os resistores",
        swap: [
          ["return corrente / condutancia", "return sum(v for v, r in ligacoes) / len(ligacoes)"],
        ],
      },
      {
        why: "pesa pela resistência, e o resistor maior passa a mandar",
        swap: [
          ["v / r for", "v * r for"],
          ["1 / r for", "r for"],
        ],
      },
      {
        why: "o que vai ao GND fica fora da conta",
        swap: [["for v, r in ligacoes)\n    return", "for v, r in ligacoes if v)\n    return"]],
      },
      {
        why: "lista vazia derruba a função",
        swap: [["    if not ligacoes:\n        return None\n", ""]],
      },
      {
        why: "lista vazia devolve 0, que é o nó no GND",
        swap: [["return None", "return 0.0"]],
      },
      {
        why: "nó no GND vira flutuando",
        swap: [
          ["    return corrente", "    if not corrente:\n        return None\n    return corrente"],
        ],
      },
      {
        why: "tensão negativa entra como positiva",
        swap: [["v / r for", "abs(v) / r for"]],
      },
    ],
  },
  "sinal-de-dez-volts": {
    accept: [{ answer: { r1: 3600, r2: 1600 } }, { answer: { r1: 3000, r2: 1500 } }],
    reject: [
      { why: "passa de 3,3 V na entrada", answer: { r1: 3000, r2: 1800 } },
      { why: "usa pouco da faixa do conversor", answer: { r1: 3900, r2: 1300 } },
      { why: "pede mais de 2,5 mA do transmissor", answer: { r1: 2200, r2: 1000 } },
      { why: "a saída fica fraca para a entrada de 20 kΩ", answer: { r1: 4700, r2: 2200 } },
    ],
  },
  "filtro-entre-sensor-e-adc": {
    accept: [{ answer: { r: 10000, c: 1e-7 } }, { answer: { r: 3300, c: 3.3e-7 } }],
    reject: [
      { why: "o ruído do motor passa", answer: { r: 4700, c: 1e-7 } },
      { why: "ainda não acomodou quando o firmware lê", answer: { r: 10000, c: 2.2e-7 } },
      { why: "a impedância é alta demais para o conversor", answer: { r: 22000, c: 4.7e-8 } },
    ],
  },
};
