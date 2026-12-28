import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "quais-falharam": {
    accept: [{ answer: ["2", "4"] }],
    reject: [
      { why: "só conta a que alguém sentiu", answer: ["4"] },
      { why: "conta o conserto como falha", answer: ["2", "4", "5"] },
      { why: "conta o defeito antigo, que a regra deixou de fora", answer: ["2", "4", "6"] },
    ],
  },
  "o-valor-do-meio": {
    accept: [{ answer: "4,5" }, { answer: "4.5" }],
    reject: [
      { why: "não põe em ordem", answer: "17" },
      { why: "usa a média", answer: "8,5" },
      { why: "escolhe um dos dois do meio", answer: "4" },
    ],
  },
  "passo-1-a-mediana": {
    accept: [
      {
        answer: `def mediana(valores):
    if not valores:
        return None
    v = sorted(valores)
    a, b = v[(len(v) - 1) // 2], v[len(v) // 2]
    return (a + b) / 2`,
      },
      {
        answer: `def mediana(valores):
    v = list(valores)
    while len(v) > 2:
        v.remove(max(v))
        v.remove(min(v))
    return sum(v) / len(v) if v else None`,
      },
    ],
    reject: [
      { why: "média", answer: "def mediana(v):\n    return sum(v) / len(v) if v else None" },
      { why: "não põe em ordem", swap: [["sorted(valores)", "list(valores)"]] },
      {
        why: "par: fica com o de cima",
        swap: [["(em_ordem[meio - 1] + em_ordem[meio]) / 2", "em_ordem[meio]"]],
      },
      { why: "vazia vira zero", swap: [["return None", "return 0"]] },
      {
        why: "mexe na lista de quem chamou",
        swap: [["em_ordem = sorted(valores)", "valores.sort()\n    em_ordem = valores"]],
      },
      { why: "resposta decorada", answer: "def mediana(v):\n    return 4 if v else None" },
    ],
  },
  "medidas-do-mes": {
    accept: [
      {
        answer: `def medidas(pubs):
    n = len(pubs)
    abertas, minutos, falhou, extra = 0, [], 0, 0
    for p in pubs:
        if p["falhou"]:
            falhou += 1
            if p["recuperou"] is None:
                abertas += 1
            else:
                minutos.append(p["recuperou"])
        if p["planejada"] is False:
            extra += 1
    taxa = lambda x: round(100 * x / n, 1) if n else None
    return dict(em_aberto=abertas, recuperacao=mediana(minutos), falha=taxa(falhou), retrabalho=taxa(extra), publicacoes=n, tempo=mediana(p["horas"] for p in pubs))`,
      },
    ],
    reject: [
      {
        why: "média no tempo",
        swap: [
          [
            'mediana([p["horas"] for p in pubs])',
            'sum(p["horas"] for p in pubs) / total if total else None',
          ],
        ],
      },
      {
        why: "recuperação zero quando nada voltou",
        swap: [["mediana(voltaram)", "mediana(voltaram) or 0"]],
      },
      {
        why: "falha aberta entra como zero",
        swap: [
          [
            '[p["recuperou"] for p in falhas if p["recuperou"] is not None]',
            '[p["recuperou"] or 0 for p in falhas]',
          ],
        ],
      },
      { why: "falha aberta some", swap: [["len(falhas) - len(voltaram)", "0"]] },
      {
        why: "conta como aberta quem não falhou",
        swap: [["len(falhas) - len(voltaram)", 'len([p for p in pubs if p["recuperou"] is None])']],
      },
      {
        why: "volta instantânea tratada como aberta",
        swap: [['if p["recuperou"] is not None]', 'if p["recuperou"]]']],
      },
      { why: "quebra com a lista vazia", swap: [["    if total > 0:\n", "    if True:\n"]] },
      { why: "lista vazia vira 0%", swap: [["falha = None", "falha = 0"]] },
      {
        why: "mede o retrabalho pela falha",
        swap: [['if not p["planejada"]]', 'if p["falhou"]]']],
      },
      {
        why: "taxa sobre as falhas, e não sobre o total",
        swap: [["len(consertos) / total", "len(consertos) / (len(falhas) or 1)"]],
      },
    ],
  },
  "o-peso-de-uma-falha": {
    accept: [{ answer: "7,5" }],
    reject: [
      { why: "soma vinte pontos, como nas cinco publicações", answer: "25" },
      { why: "aumenta também o total", answer: "7,3" },
    ],
  },
  "a-frase-que-conclui-demais": {
    accept: [{ answer: ["3", "6", "8", "10"] }],
    reject: [
      { why: "não vê onde o relógio começa", answer: ["6", "8", "10"] },
      { why: "acusa a frase que mostra as duas falhas", answer: ["3", "6", "7", "10"] },
      { why: "acusa a comparação com quantidade ao lado", answer: ["3", "5", "8", "10"] },
    ],
  },
};
