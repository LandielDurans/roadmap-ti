import type { LessonProofs } from "../../proofs";

const RECUSA = `        excluir(indice, id)
        return "recusado"`;

export const proofs: LessonProofs = {
  "limpar-paginas": {
    accept: [
      // Conta por página na hora de decidir, tira o rodapé antes do cabeçalho e junta sem olhar o que vem antes do hífen.
      {
        answer: String.raw`import re


def limpar(paginas):
    folhas = []
    for pagina in paginas:
        folhas.append([l.strip() for l in pagina.splitlines() if l.strip()])

    def repetida(linha):
        vezes = sum(1 for f in folhas if f and molde(linha) in (molde(f[0]), molde(f[-1])))
        return vezes > 1 and vezes * 2 > len(folhas)

    saida = []
    for f in folhas:
        if f and repetida(f[-1]):
            f = f[:-1]
        if f and repetida(f[0]):
            f = f[1:]
        saida.extend(f)
    return re.sub(r"-\n(?=[a-záéíóúâêôãõàç])", "", "\n".join(saida))
`,
      },
    ],
    reject: [
      {
        why: "deixa espaços nas pontas das linhas",
        swap: [
          [
            '[l.strip() for l in p.split("\\n") if l.strip()]',
            '[l for l in p.split("\\n") if l.strip()]',
          ],
        ],
      },
      {
        why: "deixa as linhas vazias",
        swap: [
          [
            '[l.strip() for l in p.split("\\n") if l.strip()]',
            '[l.strip() for l in p.split("\\n")]',
          ],
        ],
      },
      {
        why: "compara as linhas, não os moldes",
        swap: [
          ["{molde(folha[0]), molde(folha[-1])}", "{folha[0], folha[-1]}"],
          ["molde(folha[0]) in repetidas", "folha[0] in repetidas"],
          ["molde(folha[-1]) in repetidas", "folha[-1] in repetidas"],
        ],
      },
      { why: "não tira a última linha", swap: [["folha = folha[:-1]", "pass"]] },
      { why: "não tira a primeira linha", swap: [["folha = folha[1:]", "pass"]] },
      {
        why: "tira a linha repetida também do meio da página",
        swap: [["linhas += folha", "linhas += [l for l in folha if molde(l) not in repetidas]"]],
      },
      {
        why: "aceita metade exata das páginas",
        swap: [["n > len(paginas) / 2", "n >= len(paginas) / 2"]],
      },
      { why: "não exige a maioria das páginas", swap: [[" and n > len(paginas) / 2", ""]] },
      { why: "não exige pelo menos duas páginas", swap: [["n >= 2 and ", ""]] },
      {
        why: "conta duas vezes a página de uma linha só",
        swap: [["{molde(folha[0]), molde(folha[-1])}", "[molde(folha[0]), molde(folha[-1])]"]],
      },
      {
        why: "não junta a palavra partida",
        swap: [[String.raw`r"\1", "\n".join(linhas)`, String.raw`r"\1-\n", "\n".join(linhas)`]],
      },
      {
        why: "junta quando a próxima linha começa com número",
        swap: [["(?=[a-zà-ÿ])", String.raw`(?=\w)`]],
      },
      {
        why: "junta quando a próxima linha começa com maiúscula",
        swap: [["(?=[a-zà-ÿ])", "(?=[A-Za-zà-ÿ])"]],
      },
      { why: "não junta quando a próxima linha começa com acento", swap: [["[a-zà-ÿ]", "[a-z]"]] },
      {
        why: "junta as palavras antes de tirar o cabeçalho",
        swap: [
          [
            "def limpar(paginas):\n",
            String.raw`def limpar(paginas):
    paginas = re.sub(r"(\w)-\n(?=[a-zà-ÿ])", r"\1", "\n\f\n".join(paginas)).split("\n\f\n")
`,
          ],
          [
            String.raw`return re.sub(r"(\w)-\n(?=[a-zà-ÿ])", r"\1", "\n".join(linhas))`,
            String.raw`return "\n".join(linhas)`,
          ],
        ],
      },
    ],
  },
  "linhas-com-cabecalho": {
    accept: [
      {
        answer: `def descrever(titulo, cabecalho, linhas):
    saida, acima = [], "não informado"
    for linha in linhas:
        limpa = [c.strip() for c in linha]
        if "".join(limpa) == "":
            continue
        if limpa[0]:
            acima = limpa[0]
        texto = f"{titulo} | {cabecalho[0]}: {acima}"
        for i in range(1, len(cabecalho)):
            texto += f" | {cabecalho[i]}: {limpa[i] if limpa[i] else 'não informado'}"
        saida.append(texto)
    return saida
`,
      },
    ],
    reject: [
      {
        why: "não tira os espaços das células",
        swap: [["c.strip() for c in linha", "c for c in linha"]],
      },
      { why: "falta o título da tabela", swap: [["[titulo] + partes", "partes"]] },
      { why: "falta o nome da coluna", swap: [["{nome}: {valor or", "{valor or"]] },
      { why: "não repete o valor da célula mesclada", swap: [["celulas[0] = grupo", "pass"]] },
      {
        why: "célula mesclada só com espaços vira valor",
        swap: [["grupo = celulas[0] or grupo", "grupo = linha[0].strip() if linha[0] else grupo"]],
      },
      {
        why: "outra coluna vazia herda o valor de cima",
        swap: [["valor or 'não informado'", "valor or grupo"]],
      },
      { why: "célula vazia fica vazia", swap: [["{valor or 'não informado'}", "{valor}"]] },
      { why: "não ignora a linha toda vazia", swap: [["if not any(celulas):", "if False:"]] },
      {
        why: "ignora a linha com uma célula vazia",
        swap: [["if not any(celulas):", "if not all(celulas):"]],
      },
    ],
  },
  "ingestao-que-se-repete": {
    accept: [
      // Registro em tupla, leitores comparados como conjunto e exclusão que troca o dicionário.
      {
        answer: `def excluir(indice, id):
    antes = len(indice["trechos"])
    indice["trechos"] = {c: t for c, t in indice["trechos"].items() if t["documento"] != id}
    if id in indice["documentos"]:
        del indice["documentos"][id]
    for pergunta in list(indice["cache"]):
        if id in indice["cache"][pergunta]["fontes"]:
            del indice["cache"][pergunta]
    return antes - len(indice["trechos"])


def ingerir(indice, doc, extrator):
    id, leitores = doc["id"], doc.get("leitores", [])
    if len(leitores) == 0:
        excluir(indice, id)
        return "recusado"
    versao = (resumo(doc["texto"]), extrator)
    antigo = indice["documentos"].get(id)
    if antigo and antigo[0] == versao:
        if antigo[1] == set(leitores):
            return "igual"
        trechos = {c: {**t, "leitores": leitores} for c, t in indice["trechos"].items() if t["documento"] == id}
        situacao = "permissao"
    else:
        trechos = {}
        for i, texto in enumerate(cortar(doc["texto"])):
            trechos[id + "#" + str(i + 1)] = dict(documento=id, texto=texto, vetor=vetor(texto), leitores=leitores)
        situacao = "novo" if antigo is None else "atualizado"
    excluir(indice, id)
    indice["trechos"].update(trechos)
    indice["documentos"][id] = (versao, set(leitores))
    return situacao
`,
      },
    ],
    reject: [
      {
        why: "a ordem dos leitores conta como mudança",
        swap: [['sorted(doc["leitores"])', 'list(doc["leitores"])']],
      },
      {
        why: "documento igual é refeito, com vetor novo",
        swap: [
          ["if antigo == registro:", "if False:"],
          ['if antigo and antigo["hash"]', 'if antigo and antigo != registro and antigo["hash"]'],
        ],
      },
      {
        why: "mudança só de leitores passa por igual",
        swap: [["if antigo == registro:", 'if antigo and antigo["hash"] == registro["hash"]:']],
      },
      {
        why: "mudança só de leitores recalcula os vetores",
        swap: [
          [
            'if antigo and antigo["hash"] == registro["hash"] and antigo["extrator"] == extrator:',
            "if False:",
          ],
        ],
      },
      {
        why: "mudou o texto e os leitores, e só os leitores são atualizados",
        swap: [
          [
            'if antigo and antigo["hash"] == registro["hash"] and antigo["extrator"] == extrator:',
            'if antigo and antigo["leitores"] != leitores and antigo["extrator"] == extrator:',
          ],
        ],
      },
      {
        why: "extrator novo não refaz o documento",
        swap: [
          ['"extrator": extrator, ', '"extrator": 0, '],
          [' and antigo["extrator"] == extrator', ""],
        ],
      },
      {
        why: "a versão nova deixa sobra da antiga",
        swap: [
          [
            '    excluir(indice, id)\n    indice["trechos"].update(novos)',
            '    esquecer_respostas(indice, id)\n    indice["trechos"].update(novos)',
          ],
        ],
      },
      {
        why: "documento sem leitores entra",
        swap: [
          ['if not doc.get("leitores"):', "if False:"],
          ['sorted(doc["leitores"])', 'sorted(doc.get("leitores", []))'],
        ],
      },
      {
        why: "perdeu os leitores, e os trechos antigos ficam",
        swap: [[RECUSA, '        return "recusado"']],
      },
      {
        why: "perdeu os leitores, e só o registro sai",
        swap: [[RECUSA, '        indice["documentos"].pop(id, None)\n        return "recusado"']],
      },
      {
        why: "perdeu os leitores, e a resposta em cache fica",
        swap: [
          [
            RECUSA,
            '        cache = indice["cache"]\n        excluir(indice, id)\n        indice["cache"] = cache\n        return "recusado"',
          ],
        ],
      },
      {
        why: "campo de leitores ausente recusa sem apagar",
        swap: [
          [
            RECUSA,
            '        if "leitores" in doc:\n            excluir(indice, id)\n        return "recusado"',
          ],
        ],
      },
      { why: "a chave começa em zero", swap: [["start=1", "start=0"]] },
      {
        why: "o trecho fica sem o vetor",
        swap: [['"vetor": vetor(texto)', '"vetor": vetor(texto) and None']],
      },
      {
        why: "mudar a permissão não limpa o cache",
        swap: [
          [
            '        esquecer_respostas(indice, id)\n        indice["documentos"][id] = registro\n        return "permissao"',
            '        indice["documentos"][id] = registro\n        return "permissao"',
          ],
        ],
      },
      {
        why: "excluir não limpa o cache",
        swap: [
          ["    esquecer_respostas(indice, id)\n    return len(chaves)", "    return len(chaves)"],
        ],
      },
      {
        why: "excluir esvazia o cache inteiro",
        swap: [
          [
            "    esquecer_respostas(indice, id)\n    return len(chaves)",
            '    indice["cache"] = {}\n    return len(chaves)',
          ],
        ],
      },
      {
        why: "o vetor falha depois que a versão antiga já foi apagada",
        swap: [["    novos = {\n", "    excluir(indice, id)\n    novos = {\n"]],
      },
      {
        why: "engole o erro do vetor",
        swap: [
          ["def ingerir(indice, doc, extrator):", "def ingerir_sem_rede(indice, doc, extrator):"],
          [
            "indice = vazio()\n",
            'def ingerir(indice, doc, extrator):\n    try:\n        return ingerir_sem_rede(indice, doc, extrator)\n    except RuntimeError:\n        return "erro"\n\n\nindice = vazio()\n',
          ],
        ],
      },
      {
        why: "excluir não apaga o registro",
        swap: [['    indice["documentos"].pop(id, None)\n', ""]],
      },
      {
        why: "excluir apaga pelo começo da chave",
        swap: [['t["documento"] == id]', "c.startswith(id)]"]],
      },
      {
        why: "excluir não devolve a quantidade",
        swap: [["return len(chaves)", "return bool(chaves)"]],
      },
    ],
  },
};
