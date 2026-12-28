import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-maior-demora": {
    accept: [{ answer: "2140\n812" }],
    reject: [
      { why: "acha que o Python converte pelo tipo anotado", answer: "2140\n2140" },
      { why: "acha que o texto aparece com aspas", answer: "2140\n'812'" },
    ],
  },
  "a-triagem-em-campos": {
    accept: [
      { answer: ["frozen", "None | float", "default_factory", "list"] },
      { answer: ["frozen", "float | None", "default_factory", "lambda: []"] },
    ],
    reject: [
      {
        why: "passa uma lista pronta",
        answer: ["frozen", "float | None", "default_factory", "[]"],
      },
      {
        why: "esquece que a confiança pode faltar",
        answer: ["frozen", "float", "default_factory", "list"],
      },
      {
        why: "divide a mesma lista entre todos",
        answer: ["frozen", "float | None", "default", "list"],
      },
    ],
  },
  "contar-membros": {
    accept: [{ answer: "2\n0" }],
    reject: [{ why: "acha que o membro é igual ao texto dele", answer: "2\n2" }],
  },
  "de-dicionario-a-chamada": {
    accept: [
      // Tudo numa função, procurando o motivo na lista e criando a causa pelo `KeyError` do Enum não.
      {
        swap: [
          [
            `def inteiro(linha: int, campo: str, valor: object) -> int:
    if type(valor) is not int or valor < 0:
        raise RegistroInvalido(linha, campo, valor)
    return valor


`,
            "",
          ],
          [
            `    ms = inteiro(linha, "ms", dados.get("ms"))
    saida = dados.get("saida")
    if saida is not None:
        saida = inteiro(linha, "saida", saida)
    return Chamada(motivo, ms, saida)
`,
            `    for campo in ("ms", "saida"):
        valor = dados.get(campo)
        if campo == "saida" and valor is None:
            continue
        if not isinstance(valor, int) or valor < 0:
            raise RegistroInvalido(linha, campo, valor)
    return Chamada(motivo=motivo, ms=dados["ms"], saida=dados.get("saida"))
`,
          ],
        ],
      },
      // Confere os números antes do motivo.
      {
        swap: [
          [
            `    motivo_lido = dados.get("motivo")
`,
            `    ms = inteiro(linha, "ms", dados.get("ms"))
    motivo_lido = dados.get("motivo")
`,
          ],
          [
            `from erro
    ms = inteiro(linha, "ms", dados.get("ms"))
`,
            "from erro\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "guarda o motivo como texto",
        swap: [["return Chamada(motivo, ms, saida)", "return Chamada(motivo_lido, ms, saida)"]],
      },
      { why: "não liga a causa", swap: [["motivo_lido) from erro", "motivo_lido) from None"]] },
      {
        why: "deixa subir o ValueError sem linha nem campo",
        swap: [["except ValueError as erro:", "except KeyError as erro:"]],
      },
      {
        why: "converte o texto em vez de recusar",
        swap: [
          ["if type(valor) is not int or valor < 0:", "valor = int(valor)\n    if valor < 0:"],
        ],
      },
      { why: "aceita demora negativa", swap: [[" or valor < 0:", ":"]] },
      {
        why: "aceita número decimal",
        swap: [["type(valor) is not int", "not isinstance(valor, (int, float))"]],
      },
      {
        why: "exige a saída, que pode faltar",
        swap: [["    if saida is not None:\n        saida", "    if True:\n        saida"]],
      },
      {
        why: "não confere a saída",
        swap: [['        saida = inteiro(linha, "saida", saida)', "        pass"]],
      },
      {
        why: "deixa passar saída decimal",
        swap: [
          [
            'inteiro(linha, "saida", saida)',
            'inteiro(linha, "saida", int(saida) if type(saida) is float else saida)',
          ],
        ],
      },
      {
        why: "deixa passar saída com texto vazio",
        swap: [["if saida is not None:", "if saida:"]],
      },
      {
        why: "transforma saída zero em ausente",
        swap: [["return Chamada(motivo, ms, saida)", "return Chamada(motivo, ms, saida or None)"]],
      },
      {
        why: "aponta sempre o campo ms",
        swap: [
          [
            "raise RegistroInvalido(linha, campo, valor)",
            'raise RegistroInvalido(linha, "ms", valor)',
          ],
        ],
      },
      {
        why: "não diz a linha certa",
        swap: [
          [
            'RegistroInvalido(linha, "motivo", motivo_lido)',
            'RegistroInvalido(1, "motivo", motivo_lido)',
          ],
        ],
      },
    ],
  },
  "a-amostra-da-revisao": {
    accept: [
      {
        answer: `def amostra(ids, quantas, sorteio, hoje):
    copia = list(ids)
    sorteio.shuffle(copia)
    return {"ids": copia[:quantas], "data": hoje.isoformat()}
`,
      },
      {
        answer: `def amostra(ids, quantas, sorteio, hoje):
    restam = [x for x in ids]
    fora = []
    while restam and len(fora) < quantas:
        fora.append(restam.pop(sorteio.randrange(len(restam))))
    return {"data": str(hoje), "ids": fora}
`,
      },
    ],
    reject: [
      {
        why: "pega os primeiros, sem sortear",
        swap: [["sorteio.sample(ids, min(quantas, len(ids)))", "ids[:quantas]"]],
      },
      {
        why: "sorteia só o começo e leva um pedaço seguido",
        answer: `def amostra(ids, quantas, sorteio, hoje):
    quantas = min(quantas, len(ids))
    inicio = sorteio.randrange(len(ids) - quantas + 1)
    return {"data": hoje.isoformat(), "ids": ids[inicio : inicio + quantas]}
`,
      },
      { why: "usa o sorteio do módulo", swap: [["sorteio.sample", "random.sample"]] },
      { why: "pergunta a data ao mundo", swap: [["hoje.isoformat()", "date.today().isoformat()"]] },
      { why: "quebra com lista menor", swap: [["min(quantas, len(ids))", "quantas"]] },
      {
        why: "pode repetir o mesmo id",
        swap: [
          [
            "sorteio.sample(ids, min(quantas, len(ids)))",
            "sorteio.choices(ids, k=min(quantas, len(ids)))",
          ],
        ],
      },
      {
        why: "embaralha a lista de quem chamou",
        swap: [
          [
            "escolhidos = sorteio.sample(ids, min(quantas, len(ids)))",
            "sorteio.shuffle(ids)\n    escolhidos = ids[:quantas]",
          ],
        ],
      },
      {
        why: "cria um sorteio próprio, sempre com a mesma semente",
        swap: [["sorteio.sample(ids", "random.Random(7).sample(ids"]],
      },
    ],
  },
  "o-que-o-verificador-acha": {
    accept: [{ answer: ["24", "28", "32", "36", "37"] }],
    reject: [
      {
        why: "marca a conta errada, que tem o tipo certo",
        answer: ["20", "24", "28", "32", "36", "37"],
      },
      { why: "marca o texto que só falha ao rodar", answer: ["24", "28", "32", "35", "36"] },
      { why: "marca a importação sem uso, que é do linter", answer: ["1", "28", "32", "36", "37"] },
    ],
  },
};
