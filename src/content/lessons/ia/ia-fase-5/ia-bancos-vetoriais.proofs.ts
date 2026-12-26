import type { LessonProofs } from "../../proofs";

const LACO = `    for i in ordem:
        if abertas >= probes and len(achados) >= k:
            break
        abertas += 1
        achados += [r for r in listas[i] if r.get("cliente") in permitidos]
`;

export const proofs: LessonProofs = {
  "gavetas-mais-proximas": {
    accept: [
      // Pares de distância e número, sem função de chave.
      {
        answer: `from math import dist


def buscar(consulta, vetores, centros, listas, k, probes):
    gavetas = sorted((dist(consulta, c), i) for i, c in enumerate(centros))
    achados = []
    for _, i in gavetas[:probes]:
        for id in listas[i]:
            achados.append((dist(consulta, vetores[id]), id))
    achados.sort()
    return [id for _, id in achados][:k]


vetores = {
    "a1": (1, 2), "a2": (2, 3), "a3": (3, 1),
    "b1": (6, 2), "b2": (9, 3), "b3": (9, 1),
    "c1": (5, 8), "c2": (5, 10),
}
centros = [(5, 9), (2, 2), (8, 2)]
listas = [["c1", "c2"], ["a1", "a2", "a3"], ["b1", "b2", "b3"]]
`,
      },
    ],
    reject: [
      {
        why: "abre as primeiras gavetas, não as mais próximas",
        swap: [["ordem[:probes]", "range(len(centros))[:probes]"]],
      },
      {
        why: "abre as gavetas mais longe",
        swap: [["dist(consulta, centros[i]))", "-dist(consulta, centros[i]))"]],
      },
      { why: "ignora `probes` e olha tudo", swap: [["ordem[:probes]", "ordem"]] },
      { why: "abre sempre uma gaveta só", swap: [["ordem[:probes]", "ordem[:1]"]] },
      { why: "não corta em `k`", swap: [[", id))[:k]", ", id))"]] },
      {
        why: "corta em `k` antes de ordenar",
        swap: [["return sorted(candidatos,", "return sorted(candidatos[:k],"]],
      },
      {
        why: "devolve do mais longe para o mais perto",
        swap: [
          [
            "(dist(consulta, vetores[id]), id))[:k]",
            "(dist(consulta, vetores[id]), id))[:k][::-1]",
          ],
        ],
      },
      {
        why: "empate sai na ordem da gaveta",
        swap: [["(dist(consulta, vetores[id]), id)", "dist(consulta, vetores[id])"]],
      },
    ],
  },
  "montar-e-medir": {
    accept: [
      {
        answer: `from math import dist, inf


def montar(vetores, centros):
    gavetas = {i: [] for i in range(len(centros))}
    for id in sorted(vetores):
        melhor, menor = 0, inf
        for i, centro in enumerate(centros):
            d = dist(vetores[id], centro)
            if d < menor:
                melhor, menor = i, d
        gavetas[melhor].append(id)
    return list(gavetas.values())


def recall(exata, indice):
    soma = 0
    for n in range(len(exata)):
        soma += sum(id in indice[n] for id in exata[n]) / len(exata[n])
    return soma / len(exata)
`,
      },
    ],
    reject: [
      { why: "cada id vai para o centro mais longe", swap: [["perto = min(", "perto = max("]] },
      {
        why: "distribui em rodízio, sem olhar a distância",
        swap: [
          [
            "perto = min(range(len(centros)), key=lambda i: dist(ponto, centros[i]))",
            "perto = sum(map(len, listas)) % len(centros)",
          ],
        ],
      },
      {
        why: "empate vai para a gaveta de número maior",
        swap: [["dist(ponto, centros[i]))", "(dist(ponto, centros[i]), -i))"]],
      },
      {
        why: "a gaveta vazia some",
        swap: [
          [
            "        listas[perto].append(id)\n    return listas",
            "        listas[perto].append(id)\n    return [l for l in listas if l]",
          ],
        ],
      },
      {
        why: "as gavetas saem da maior para a menor, não na ordem dos centros",
        swap: [
          [
            "        listas[perto].append(id)\n    return listas",
            "        listas[perto].append(id)\n    return sorted(listas, key=len, reverse=True)",
          ],
        ],
      },
      {
        why: "exige a mesma ordem nas duas buscas",
        swap: [["len(set(certos) & set(achados))", "sum(a == b for a, b in zip(certos, achados))"]],
      },
      {
        why: "divide pelos ids das duas buscas juntas",
        swap: [["/ len(certos)", "/ len(set(certos) | set(achados))"]],
      },
      {
        why: "divide pelo que o índice trouxe",
        swap: [["/ len(certos)", "/ max(1, len(achados))"]],
      },
      {
        why: "soma os ids de todas as perguntas em vez de tirar a média delas",
        swap: [
          [
            "return sum(fracoes) / len(fracoes)",
            "return sum(f * len(c) for f, c in zip(fracoes, exata)) / sum(map(len, exata))",
          ],
        ],
      },
      {
        why: "devolve a soma, não a média",
        swap: [["return sum(fracoes) / len(fracoes)", "return sum(fracoes)"]],
      },
      {
        why: "devolve só a primeira pergunta",
        swap: [["return sum(fracoes) / len(fracoes)", "return fracoes[0]"]],
      },
    ],
  },
  "duas-etapas": {
    accept: [
      {
        answer: `def buscar(consulta, acervo, k, candidatos):
    por_bits = []
    for id, vetor in acervo.items():
        trocas = 0
        for x, y in zip(consulta, vetor):
            trocas += (x > 0) != (y > 0)
        por_bits.append((trocas, id))
    por_bits.sort()
    finais = [(1 - cosseno(consulta, acervo[id]), id) for _, id in por_bits[:candidatos]]
    return [id for _, id in sorted(finais)[:k]]


acervo = {
    "viagem": [0.2, 0.3, 0.9, 0.2],
    "reembolso": [0.9, 0.1, 0.1, -0.1],
    "ferias": [0.1, 0.9, 0.2, 0.1],
    "senha": [-0.8, -0.2, 0.1, -0.5],
}
pergunta = [0.9, 0.2, 0.1, 0.1]
`,
      },
    ],
    reject: [
      {
        why: "não faz a segunda etapa",
        swap: [
          [
            "return sorted(rapidos, key=lambda id: (-cosseno(consulta, acervo[id]), id))[:k]",
            "return rapidos[:k]",
          ],
        ],
      },
      {
        why: "pula a primeira etapa e reordena o acervo inteiro",
        swap: [["sorted(rapidos,", "sorted(acervo,"]],
      },
      {
        why: "a primeira etapa fica com `k`, não com `candidatos`",
        swap: [["ordem[:candidatos]", "ordem[:k]"]],
      },
      { why: "não corta em `k` no fim", swap: [[", id))[:k]", ", id))"]] },
      { why: "o menor cosseno vem primeiro", swap: [["-cosseno", "cosseno"]] },
      {
        why: "usa o produto interno, não o cosseno",
        swap: [
          ["-cosseno(consulta, acervo[id])", "-sum(x * y for x, y in zip(consulta, acervo[id]))"],
        ],
      },
      {
        why: "empate da primeira etapa sai na ordem do acervo",
        swap: [["(diferentes(alvo, bits(acervo[id])), id)", "diferentes(alvo, bits(acervo[id]))"]],
      },
      {
        why: "empate da segunda etapa não sai em ordem alfabética",
        swap: [["(-cosseno(consulta, acervo[id]), id)", "-cosseno(consulta, acervo[id])"]],
      },
    ],
  },
  "busca-com-permissao": {
    accept: [
      // Abre as `probes` de uma vez e completa com um segundo laço.
      {
        answer: `from math import dist


def buscar(consulta, indice, sessao, k, probes):
    if not sessao.get("cliente"):
        raise PermissionError
    fila = sorted((dist(consulta, c), i) for i, c in enumerate(indice["centros"]))
    fila = [i for _, i in fila]

    def abrir(i):
        saida = []
        for r in indice["listas"][i]:
            if "cliente" in r and r["cliente"] in (sessao["cliente"], "publico"):
                saida.append((dist(consulta, r["vetor"]), r["id"]))
        return saida

    abertas = min(probes, len(fila))
    achados = [par for i in fila[:abertas] for par in abrir(i)]
    while len(achados) < k and abertas < len(fila):
        achados += abrir(fila[abertas])
        abertas += 1
    return [id for _, id in sorted(achados)[:k]], abertas
`,
      },
    ],
    reject: [
      {
        why: "sessão com `cliente` vazio passa",
        swap: [["if not cliente:", 'if "cliente" not in sessao:']],
      },
      {
        why: "sessão sem `cliente` devolve lista vazia, sem erro",
        swap: [['raise PermissionError("sessão sem cliente")', "return [], 0"]],
      },
      { why: "o documento público não aparece", swap: [['{cliente, "publico"}', "{cliente}"]] },
      {
        why: "mostra documento de outro cliente",
        swap: [[' if r.get("cliente") in permitidos', ""]],
      },
      {
        why: "registro sem `cliente` aparece para todos",
        swap: [['r.get("cliente") in', 'r.get("cliente", "publico") in']],
      },
      {
        why: "registro sem `cliente` derruba a busca",
        swap: [['r.get("cliente") in', 'r["cliente"] in']],
      },
      {
        why: "não abre as `probes` pedidas quando já tem `k`",
        swap: [["abertas >= probes and ", ""]],
      },
      {
        why: "não abre mais gavetas quando faltam resultados",
        swap: [[" and len(achados) >= k", ""]],
      },
      {
        why: "quando falta resultado, abre todas de uma vez",
        swap: [
          [
            LACO,
            `    achados = [r for i in ordem[:probes] for r in listas[i] if r.get("cliente") in permitidos]
    abertas = min(probes, len(ordem))
    if len(achados) < k:
        achados = [r for i in ordem for r in listas[i] if r.get("cliente") in permitidos]
        abertas = len(ordem)
`,
          ],
        ],
      },
      {
        why: "filtra só no fim, depois de contar os `k`",
        swap: [
          [' if r.get("cliente") in permitidos]', "]"],
          [
            "    achados.sort(",
            '    achados = [r for r in achados if r.get("cliente") in permitidos]\n    achados.sort(',
          ],
        ],
      },
      {
        why: "abre na ordem do armário",
        swap: [["for i in ordem:", "for i in range(len(centros)):"]],
      },
      {
        why: "devolve na ordem das gavetas, não da distância",
        swap: [['    achados.sort(key=lambda r: (dist(consulta, r["vetor"]), r["id"]))\n', ""]],
      },
      {
        why: "empate não sai em ordem alfabética",
        swap: [['(dist(consulta, r["vetor"]), r["id"])', 'dist(consulta, r["vetor"])']],
      },
      { why: "não corta em `k`", swap: [["achados[:k]", "achados"]] },
      {
        why: "devolve as gavetas pedidas, não as abertas",
        swap: [["achados[:k]], abertas", "achados[:k]], probes"]],
      },
      {
        why: "conta gavetas que não existem",
        swap: [["achados[:k]], abertas", "achados[:k]], max(abertas, probes)"]],
      },
    ],
  },
};
