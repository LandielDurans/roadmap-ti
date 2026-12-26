import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-forno-respeitou-a-pasta": {
    accept: [
      // Reconstrói a curva a cada décimo de segundo e conta os instantes acima.
      {
        answer: `def avalia(leituras):
    sobe = desce = False
    acima = 0
    for (t1, c1), (t2, c2) in zip(leituras, leituras[1:]):
        taxa = (c2 - c1) / (t2 - t1)
        sobe = sobe or taxa > 2
        desce = desce or -taxa > 4
        n = round((t2 - t1) * 10)
        for i in range(n):
            if c1 + (c2 - c1) * (i + 0.5) / n > 217:
                acima += 1
    quente = sorted(c for _, c in leituras)[-1]
    regras = {
        "subida": sobe,
        "tempo": acima < 300 or acima > 900,
        "pico": quente < 230 or quente > 245,
        "resfriamento": desce,
    }
    return [nome for nome, falhou in regras.items() if falhou]
`,
      },
      // Acha o primeiro e o último cruzamento e subtrai.
      {
        answer: `def avalia(leituras):
    cruzamentos = []
    taxas = []
    for i in range(len(leituras) - 1):
        t1, c1 = leituras[i]
        t2, c2 = leituras[i + 1]
        taxas.append((c2 - c1) / (t2 - t1))
        if min(c1, c2) <= 217 <= max(c1, c2):
            cruzamentos.append(t1 + (217 - c1) / (c2 - c1) * (t2 - t1))
    acima = max(cruzamentos) - min(cruzamentos)
    pico = max(leituras, key=lambda p: p[1])[1]
    saida = []
    if any(x > 2 for x in taxas):
        saida += ["subida"]
    if acima < 30 or acima > 90:
        saida += ["tempo"]
    if pico < 230 or pico > 245:
        saida += ["pico"]
    if any(x < -4 for x in taxas):
        saida += ["resfriamento"]
    return saida
`,
      },
    ],
    reject: [
      { why: "não confere o pico alto demais", swap: [["230 <= pico <= 245", "230 <= pico"]] },
      { why: "não confere o pico baixo", swap: [["230 <= pico <= 245", "pico <= 245"]] },
      {
        why: "aceita pico até o limite de um chip, e não o da pasta",
        swap: [["230 <= pico <= 245", "230 <= pico <= 250"]],
      },
      { why: "só aceita o perfil curto", swap: [["30 <= acima <= 90", "30 <= acima <= 60"]] },
      { why: "só aceita o perfil longo", swap: [["30 <= acima <= 90", "60 <= acima <= 90"]] },
      { why: "não confere tempo longo demais", swap: [["30 <= acima <= 90", "30 <= acima"]] },
      { why: "não confere a subida", swap: [["max(taxas) > 2", "False"]] },
      { why: "não confere o resfriamento", swap: [["min(taxas) < -4", "False"]] },
      { why: "usa 2 °C/s também para a descida", swap: [["min(taxas) < -4", "min(taxas) < -2"]] },
      { why: "2 °C/s exatos já reprovam", swap: [["max(taxas) > 2", "max(taxas) >= 2"]] },
      { why: "4 °C/s exatos já reprovam", swap: [["min(taxas) < -4", "min(taxas) <= -4"]] },
      {
        why: "não calcula o cruzamento: conta o trecho inteiro",
        swap: [["    return t2 - cruza if c2 > c1 else cruza - t1\n", "    return t2 - t1\n"]],
      },
      {
        why: "não calcula o cruzamento: ignora o trecho que cruza",
        swap: [["    return t2 - cruza if c2 > c1 else cruza - t1\n", "    return 0\n"]],
      },
      {
        why: "troca o pedaço de cima pelo de baixo",
        swap: [["t2 - cruza if c2 > c1 else cruza - t1", "cruza - t1 if c2 > c1 else t2 - cruza"]],
      },
      {
        why: "usa a taxa média da subida inteira, e não a de cada trecho",
        swap: [
          [
            "max(taxas) > 2",
            "(pico - leituras[0][1]) / (max(leituras, key=lambda p: p[1])[0]) > 2",
          ],
        ],
      },
      {
        why: "devolve só a primeira falha",
        swap: [["    return falhas\n", "    return falhas[:1]\n"]],
      },
      {
        why: "devolve as falhas em ordem alfabética",
        swap: [["    return falhas\n", "    return sorted(falhas)\n"]],
      },
    ],
  },
};
