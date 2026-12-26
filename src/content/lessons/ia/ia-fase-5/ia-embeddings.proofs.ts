import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "escreva-o-cosseno": {
    accept: [
      {
        answer: `from math import hypot


def cosseno(a, b):
    tamanho = hypot(*a) * hypot(*b)
    return sum(a[i] * b[i] for i in range(len(a))) / tamanho if tamanho else 0.0
`,
      },
    ],
    reject: [
      {
        why: "devolve o produto interno, sem dividir pelas normas",
        swap: [["return produto / (norma_a * norma_b)", "return produto"]],
      },
      {
        why: "divide por uma norma só",
        swap: [["produto / (norma_a * norma_b)", "produto / (norma_a * norma_a)"]],
      },
      {
        why: "norma sem a raiz quadrada",
        swap: [
          ["sqrt(sum(x * x for x in a))", "sum(x * x for x in a)"],
          ["sqrt(sum(x * x for x in b))", "sum(x * x for x in b)"],
        ],
      },
      {
        why: "só confere a norma zero do primeiro vetor",
        swap: [["norma_a == 0 or norma_b == 0", "norma_a == 0"]],
      },
      {
        why: "só confere a norma zero do segundo vetor",
        swap: [["norma_a == 0 or norma_b == 0", "norma_b == 0"]],
      },
      {
        why: "só trata zero quando os dois são zero",
        swap: [["norma_a == 0 or norma_b == 0", "norma_a == 0 and norma_b == 0"]],
      },
      {
        why: "perde o sinal: vetores opostos dão 1",
        swap: [
          ["return produto / (norma_a * norma_b)", "return abs(produto) / (norma_a * norma_b)"],
        ],
      },
      {
        why: "só olha as duas primeiras dimensões",
        swap: [
          ["produto = sum(x * y for x, y in zip(a, b))", "produto = a[0] * b[0] + a[1] * b[1]"],
        ],
      },
    ],
  },
  "o-que-recalcular": {
    accept: [
      {
        swap: [
          [
            `    faltam = []
    for id, texto in artigos.items():
        registro = indice.get(id)
        if (
            registro is None
            or registro["modelo"] != modelo
            or registro["hash"] != resumo(texto)
        ):
            faltam.append(id)
    return sorted(faltam)
`,
            `    def em_dia(id):
        return indice.get(id) == {"modelo": modelo, "hash": resumo(artigos[id])}

    return [id for id in sorted(artigos) if not em_dia(id)]
`,
          ],
        ],
      },
      {
        swap: [
          ["faltam = []", "faltam = set()"],
          [
            `        if (
            registro is None
            or registro["modelo"] != modelo
            or registro["hash"] != resumo(texto)
        ):
            faltam.append(id)`,
            `        if registro is None:
            faltam.add(id)
            continue
        if registro["modelo"] != modelo:
            faltam.add(id)
        if registro["hash"] != resumo(texto):
            faltam.add(id)`,
          ],
        ],
      },
    ],
    reject: [
      {
        why: "só pega artigo novo",
        swap: [
          [
            `
            or registro["modelo"] != modelo
            or registro["hash"] != resumo(texto)`,
            "",
          ],
        ],
      },
      {
        why: "não percebe que o texto mudou",
        swap: [['\n            or registro["hash"] != resumo(texto)', ""]],
      },
      {
        why: "não percebe a troca de modelo",
        swap: [['\n            or registro["modelo"] != modelo', ""]],
      },
      {
        why: "esquece o artigo que não está no índice",
        swap: [
          [
            "registro = indice.get(id)",
            'registro = indice.get(id, {"modelo": modelo, "hash": resumo(texto)})',
          ],
        ],
      },
      {
        why: "três `if` separados repetem o id",
        swap: [
          [
            `        if (
            registro is None
            or registro["modelo"] != modelo
            or registro["hash"] != resumo(texto)
        ):
            faltam.append(id)`,
            `        if registro is None:
            faltam.append(id)
            continue
        if registro["modelo"] != modelo:
            faltam.append(id)
        if registro["hash"] != resumo(texto):
            faltam.append(id)`,
          ],
        ],
      },
      {
        why: "devolve na ordem do dicionário",
        swap: [["return sorted(faltam)", "return faltam"]],
      },
      {
        why: "refaz tudo, sempre",
        swap: [["return sorted(faltam)", "return sorted(artigos)"]],
      },
      {
        why: "compara o hash guardado com o texto cru",
        swap: [["!= resumo(texto)", "!= texto"]],
      },
    ],
  },
  "busca-com-nota": {
    accept: [
      {
        answer: `def buscar(pergunta, acervo, k):
    notas = [(cosseno(pergunta, vetor), id) for id, vetor in acervo.items()]
    notas.sort(key=lambda par: par[1])
    notas.sort(key=lambda par: par[0], reverse=True)
    return [id for _, id in notas[:k]]


def nota(testes, acervo, k):
    acertos = 0
    for pergunta, certo in testes:
        if certo in buscar(pergunta, acervo, k):
            acertos += 1
    return acertos / max(len(testes), 1)
`,
      },
    ],
    reject: [
      {
        why: "usa produto interno: o vetor comprido passa na frente",
        swap: [
          ["-cosseno(pergunta, acervo[id])", "-sum(x * y for x, y in zip(pergunta, acervo[id]))"],
        ],
      },
      {
        why: "do menor para o maior",
        swap: [["-cosseno(pergunta, acervo[id])", "cosseno(pergunta, acervo[id])"]],
      },
      {
        why: "empate fica na ordem do dicionário",
        swap: [["(-cosseno(pergunta, acervo[id]), id)", "-cosseno(pergunta, acervo[id])"]],
      },
      {
        why: "`reverse=True` com o par inverte também o desempate",
        swap: [
          [
            "key=lambda id: (-cosseno(pergunta, acervo[id]), id))",
            "key=lambda id: (cosseno(pergunta, acervo[id]), id), reverse=True)",
          ],
        ],
      },
      { why: "devolve o acervo inteiro, sem cortar em `k`", swap: [["ordem[:k]", "ordem"]] },
      {
        why: "corta antes de ordenar",
        swap: [
          ["sorted(acervo, key", "sorted(list(acervo)[:k], key"],
          ["ordem[:k]", "ordem"],
        ],
      },
      {
        why: "`nota` só olha o primeiro lugar e ignora `k`",
        swap: [["buscar(pergunta, acervo, k) for", "buscar(pergunta, acervo, 1) for"]],
      },
      {
        why: "devolve quantos acertos, e não a fração",
        swap: [["return acertos / len(testes)", "return acertos"]],
      },
      {
        why: "divide pelo tamanho do acervo",
        swap: [["return acertos / len(testes)", "return acertos / len(acervo)"]],
      },
      {
        why: "divide pelo número de lugares olhados",
        swap: [["return acertos / len(testes)", "return acertos / (len(testes) * k)"]],
      },
      {
        why: "quebra sem nenhuma pergunta",
        swap: [["    if not testes:\n        return 0.0\n", ""]],
      },
      {
        why: "`nota` entrega sempre o mesmo número",
        swap: [["return acertos / len(testes)", "return 0.5"]],
      },
    ],
  },
};
