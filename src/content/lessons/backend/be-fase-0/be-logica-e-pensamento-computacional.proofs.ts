import type { LessonProofs } from "../../proofs";

const REGRA = "(valor >= 80 and distancia <= 5) or assinante";
const casos = (...linhas: string[]) => `casos = [\n${linhas.map((l) => `    ${l},\n`).join("")}]\n`;

export const proofs: LessonProofs = {
  "quem-nao-paga-entrega": {
    accept: [
      { swap: [[REGRA, "assinante or valor >= 80 and distancia <= 5"]] },
      { swap: [[REGRA, "assinante or not (valor < 80 or distancia > 5)"]] },
      {
        answer:
          "def entrega_gratis(valor, distancia, assinante):\n    if assinante:\n        return True\n    if valor < 80:\n        return False\n    return distancia <= 5\n",
      },
    ],
    reject: [
      {
        why: "os limites exatos ficam de fora",
        swap: [[REGRA, "(valor > 80 and distancia < 5) or assinante"]],
      },
      {
        why: "80 fica de fora",
        swap: [[REGRA, "(valor > 80 and distancia <= 5) or assinante"]],
      },
      {
        why: "5 km fica de fora",
        swap: [[REGRA, "(valor >= 80 and distancia < 5) or assinante"]],
      },
      {
        why: "basta uma das duas exigências",
        swap: [[REGRA, "valor >= 80 or distancia <= 5 or assinante"]],
      },
      {
        why: "assinante precisa cumprir a distância",
        swap: [[REGRA, "(valor >= 80 or assinante) and distancia <= 5"]],
      },
      { why: "assinante foi esquecido", swap: [[REGRA, "valor >= 80 and distancia <= 5"]] },
      { why: "entrega grátis para todos", swap: [[REGRA, "True"]] },
    ],
  },
  "derrube-quatro-programas": {
    accept: [
      // Dois casos espertos bastam.
      { answer: casos("([-4, -4, -9], -9)", "([-4], None)") },
      { answer: casos("([10, 10, 3, 1], 3)", "([-1, -2, -3], -2)", "([5, 5], None)") },
      { answer: "casos = [([8, 3, 8], 3), ([], None), ([-7, -1], -7), ([6, 6, 6], None)]\n" },
    ],
    reject: [
      { why: "faltam negativos: o A sobrevive", answer: casos("([9, 9, 4], 4)", "([7], None)") },
      {
        why: "faltam repetidos: o B sobrevive",
        answer: casos("([-5, -2], -5)", "([9, 4], 4)", "([7], None)"),
      },
      {
        why: "o maior vem sempre no fim: o C sobrevive",
        answer: casos("([-5, -2], -5)", "([4, 9, 9], 4)", "([7], None)"),
      },
      {
        why: "toda lista tem segundo valor: o D sobrevive",
        answer: casos("([-5, -2], -5)", "([9, 9, 4], 4)"),
      },
      {
        why: "uma resposta contraria o contrato, e derrubaria até um programa certo",
        answer: casos("([-5, -2], -5)", "([9, 9, 4], 9)", "([9, 4], 4)", "([7], 7)"),
      },
      { why: "nenhum caso", answer: "casos = []\n" },
    ],
  },
  "o-relatorio-do-freezer": {
    accept: [
      {
        swap: [
          [
            "    if len(leituras) == 0:\n        return None\n    campeao = leituras[0]\n    for t in leituras:\n        if t > campeao:\n",
            "    campeao = None\n    for t in leituras:\n        if campeao is None or t > campeao:\n",
          ],
          [
            "    for i in range(0, len(leituras)):\n        if leituras[i] > limite:\n",
            "    for t in leituras:\n        if t > limite:\n",
          ],
          [
            "    if contar_acima(leituras, limite) >= 2 and not em_manutencao:\n        return True\n    return False",
            "    if em_manutencao:\n        return False\n    return contar_acima(leituras, limite) > 1",
          ],
        ],
      },
      {
        swap: [
          [
            "    if len(leituras) == 0:\n        return None\n    campeao = leituras[0]\n    for t in leituras:\n        if t > campeao:\n            campeao = t\n    return campeao",
            "    return max(leituras) if leituras else None",
          ],
        ],
      },
      // Menos infinito perde para qualquer número: esse começo é correto.
      { swap: [["campeao = leituras[0]", 'campeao = float("-inf")']] },
    ],
    reject: [
      {
        why: "o campeão ainda começa num número inventado",
        swap: [["campeao = leituras[0]", "campeao = -20"]],
      },
      {
        why: "o número inventado é baixo, e um sensor quebrado manda outro ainda menor",
        swap: [["campeao = leituras[0]", "campeao = -999"]],
      },
      {
        why: "o começo inventado passa por temperatura possível",
        swap: [["campeao = leituras[0]", "campeao = -100"]],
      },
      {
        why: "a lista vazia devolve 0",
        swap: [["        return None", "        return 0"]],
      },
      {
        why: "a primeira leitura não é contada",
        swap: [["range(0, len(leituras))", "range(1, len(leituras))"]],
      },
      {
        why: "a última leitura não é contada",
        swap: [["range(0, len(leituras))", "range(0, len(leituras) - 1)"]],
      },
      {
        why: "o limite conta como acima",
        swap: [["leituras[i] > limite", "leituras[i] >= limite"]],
      },
      { why: "duas leituras não bastam", swap: [[">= 2 and", "> 2 and"]] },
      { why: "uma leitura já basta", swap: [[">= 2 and", ">= 1 and"]] },
      { why: "a manutenção não segura o alerta", swap: [[" and not em_manutencao", ""]] },
      { why: "o alerta ignora as leituras", swap: [[">= 2 and not", ">= 2 or not"]] },
    ],
  },
};
