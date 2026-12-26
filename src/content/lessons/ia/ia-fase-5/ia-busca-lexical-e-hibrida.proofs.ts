import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "analisar-texto": {
    accept: [
      // Uma passada só, com o código como primeira alternativa.
      {
        answer: String.raw`import re


def analisar(texto):
    partes = re.finditer(
        r"\b(al|nr|ts)[ -]?(\d+(?:\.\d+)*)|([a-z]*\d+(?:\.\d+)+)|([a-z0-9]+)",
        sem_acento(texto).lower(),
    )
    termos = []
    for p in partes:
        termo = p[1] + p[2] if p[1] else p[0]
        if termo not in VAZIAS:
            termos.append(termo)
    return termos
`,
      },
    ],
    reject: [
      {
        why: "não passa para minúsculas",
        swap: [["sem_acento(texto.lower())", "sem_acento(texto)"]],
      },
      { why: "não tira o acento", swap: [["sem_acento(texto.lower())", "texto.lower()"]] },
      {
        why: "tira o acento só depois de cortar",
        swap: [
          ["sem_acento(texto.lower())", "texto.lower()"],
          ["return [t for t", "return [sem_acento(t) for t"],
        ],
      },
      { why: "não junta o código", swap: [[String.raw`re.sub(codigo, r"\1\2", texto)`, "texto"]] },
      { why: "não junta o código escrito com espaço", swap: [["[- ]?", "-?"]] },
      { why: "não junta o código escrito com hífen", swap: [["[- ]?", " ?"]] },
      { why: "falta um dos prefixos: `ts`", swap: [['"|".join(PREFIXOS)', '"al|nr"']] },
      { why: "falta um dos prefixos: `nr`", swap: [['"|".join(PREFIXOS)', '"al|ts"']] },
      { why: "junta prefixo no fim de outra palavra", swap: [[String.raw`r"\b("`, 'r"("']] },
      {
        why: "junta qualquer palavra curta com o número",
        swap: [['"|".join(PREFIXOS)', '"[a-z]{2,4}"']],
      },
      { why: "o ponto entre algarismos separa", swap: [[String.raw`(?:(?<=\d)\.\d+)*`, ""]] },
      { why: "o ponto entre letra e algarismo fica", swap: [[String.raw`(?<=\d)`, ""]] },
      {
        why: "o ponto final da frase fica",
        swap: [[String.raw`[a-z0-9]+(?:(?<=\d)\.\d+)*`, "[a-z0-9.]+"]],
      },
      { why: "as palavras de `VAZIAS` ficam", swap: [[" if t not in VAZIAS", ""]] },
    ],
  },
  "escreva-o-bm25": {
    accept: [
      {
        answer: `def pontuar(termos, doc, acervo, k1=1.2, b=0.75):
    media = sum(map(len, acervo)) / len(acervo)
    norma = k1 * ((1 - b) + b * (len(doc) / media))
    return sum(idf(t, acervo) * (k1 + 1) * doc.count(t) / (doc.count(t) + norma) for t in termos if t in doc)
`,
      },
    ],
    reject: [
      { why: "não multiplica pelo peso do termo", swap: [["idf(termo, acervo) * vezes", "vezes"]] },
      {
        why: "falta a parte da repetição",
        swap: [
          ["* vezes * (k1 + 1) / (vezes + k1 * desconto)", "* (k1 + 1) / (1 + k1 * desconto)"],
        ],
      },
      { why: "falta o `k1 + 1` da fórmula", swap: [[" * (k1 + 1)", ""]] },
      { why: "não desconta o tamanho", swap: [["k1 * desconto", "k1"]] },
      { why: "ignora o `b` recebido", swap: [["1 - b + b *", "0.25 + 0.75 *"]] },
      {
        why: "ignora o `k1` recebido",
        swap: [
          ["vezes * (k1 + 1) / (vezes + k1 * desconto)", "vezes * 2.2 / (vezes + 1.2 * desconto)"],
        ],
      },
      { why: "fica com o último termo em vez de somar", swap: [["total += idf", "total = idf"]] },
      {
        why: "fica com o maior termo em vez de somar",
        swap: [
          [
            "total += idf(termo, acervo) * vezes * (k1 + 1) / (vezes + k1 * desconto)",
            "total = max(total, idf(termo, acervo) * vezes * (k1 + 1) / (vezes + k1 * desconto))",
          ],
        ],
      },
      {
        why: "mede o tamanho em caracteres",
        swap: [
          ["sum(len(d) for d in acervo)", 'sum(len(" ".join(d)) for d in acervo)'],
          ["len(doc) / media", 'len(" ".join(doc)) / media'],
        ],
      },
      {
        why: "tira o próprio documento da média",
        swap: [
          [
            "media = sum(len(d) for d in acervo) / len(acervo)",
            "outros = [d for d in acervo if d is not doc]\n    media = sum(len(d) for d in outros) / len(outros)",
          ],
        ],
      },
    ],
  },
  "fundir-e-comparar": {
    accept: [
      // Fusão pelo `index` de cada lista e comparação agrupada por tipo.
      {
        answer: `def fundir(listas, k=60):
    todos = sorted({id for lista in listas for id in lista})

    def pontos(id):
        return sum(1 / (k + lista.index(id) + 1) for lista in listas if id in lista)

    return sorted(todos, key=pontos, reverse=True)


def comparar(testes, buscas, n):
    if not testes:
        return {}
    grupos = {"todos": list(testes)}
    for t in testes:
        grupos.setdefault(t["tipo"], []).append(t)
    saida = {}
    for tipo, casos in grupos.items():
        saida[tipo] = {}
        for nome, buscar in buscas.items():
            certos = [c for c in casos if c["certo"] in buscar(c["pergunta"])[:n]]
            saida[tipo][nome] = len(certos) / len(casos)
    return saida


buscas = {
    "lexical": lexical,
    "vetorial": vetorial,
    "hibrida": lambda p: fundir([lexical(p), vetorial(p)]),
}
`,
      },
    ],
    reject: [
      {
        why: "junta as listas uma atrás da outra",
        swap: [["return sorted(pontos, key=lambda id: (-pontos[id], id))", "return list(pontos)"]],
      },
      { why: "conta as posições a partir de zero", swap: [["start=1", "start=0"]] },
      { why: "ignora o `k` recebido", swap: [["1 / (k + posicao)", "1 / (60 + posicao)"]] },
      {
        why: "guarda só a última lista em que o id aparece",
        swap: [["pontos.get(id, 0) + 1", "1"]],
      },
      { why: "empate não sai em ordem alfabética", swap: [["(-pontos[id], id)", "-pontos[id]"]] },
      {
        why: "id repetido na mesma lista soma de novo",
        swap: [["if id not in vistos:", "if True:"]],
      },
      {
        why: "id repetido vale pela última posição",
        swap: [
          [
            "        vistos = set()\n        for posicao, id in enumerate(lista, start=1):\n            if id not in vistos:\n                vistos.add(id)\n                pontos[id]",
            "        ultima = {id: posicao for posicao, id in enumerate(lista, start=1)}\n        for id, posicao in ultima.items():\n                pontos[id]",
          ],
        ],
      },
      { why: "falta a chave `todos`", swap: [['(teste["tipo"], "todos")', '(teste["tipo"],)']] },
      { why: "falta a separação por tipo", swap: [['(teste["tipo"], "todos")', '("todos",)']] },
      {
        why: "devolve a contagem, não a fração",
        swap: [["sum(lista) / len(lista)", "sum(lista)"]],
      },
      {
        why: "divide todo tipo pelo total de perguntas",
        swap: [["sum(lista) / len(lista)", "sum(lista) / len(testes)"]],
      },
      { why: "procura o certo na lista inteira, sem o `n`", swap: [["[:n]", ""]] },
      { why: "olha sempre os três primeiros", swap: [["[:n]", "[:3]"]] },
      {
        why: "sem perguntas, não devolve `{}`",
        swap: [
          [
            "    acertos = {}\n",
            '    acertos = {"todos": {nome: [False] for nome in buscas}} if not testes else {}\n',
          ],
        ],
      },
    ],
  },
};
