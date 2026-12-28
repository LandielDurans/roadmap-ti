import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "onze-perguntas-quatro-vagas": {
    accept: [{ answer: "9" }],
    reject: [
      { why: "divide e não arredonda para cima", answer: "8,25" },
      { why: "soma como fila", answer: "33" },
      { why: "esquece as rodadas", answer: "3" },
    ],
  },
  "a-fila-disfarcada": {
    accept: [{ answer: ["4"] }],
    reject: [
      { why: "culpa o for", answer: ["3"] },
      { why: "culpa o append", answer: ["5"] },
    ],
  },
  "quem-fecha-primeiro": {
    accept: [{ answer: "abre A\nabre B\nfecha B\nfecha A\nfim" }],
    reject: [
      { why: "pensa em fila", answer: "abre A\nfecha A\nabre B\nfecha B\nfim" },
      { why: "acha que o grupo não espera", answer: "abre A\nabre B\nfim\nfecha B\nfecha A" },
    ],
  },
  "no-maximo-tantas": {
    accept: [
      // `gather` no lugar do grupo.
      {
        answer: `import asyncio


async def perguntar_com_teto(pedidos, teto):
    vagas = asyncio.Semaphore(teto)

    async def uma(pedido):
        async with vagas:
            return (await chamar(pedido))["texto"]

    return await asyncio.gather(*[uma(p) for p in pedidos])
`,
      },
      // Trabalhadores que tiram da fila, cada um guardando na posição certa.
      {
        answer: `import asyncio


async def perguntar_com_teto(pedidos, teto):
    textos = [None] * len(pedidos)
    fila = list(enumerate(pedidos))

    async def trabalhar():
        while fila:
            i, pedido = fila.pop(0)
            resposta = await chamar(pedido)
            textos[i] = resposta["texto"]

    async with asyncio.TaskGroup() as grupo:
        for _ in range(teto):
            grupo.create_task(trabalhar())
    return textos
`,
      },
    ],
    reject: [
      {
        why: "não tem teto",
        swap: [
          [
            "        async with vagas:\n            resposta = await",
            "        if True:\n            resposta = await",
          ],
        ],
      },
      { why: "ignora o teto recebido", swap: [["Semaphore(teto)", "Semaphore(3)"]] },
      {
        why: "devolve na ordem de chegada",
        answer: `import asyncio


async def perguntar_com_teto(pedidos, teto):
    vagas = asyncio.Semaphore(teto)
    textos = []

    async def uma(pedido):
        async with vagas:
            resposta = await chamar(pedido)
        textos.append(resposta["texto"])

    async with asyncio.TaskGroup() as grupo:
        for pedido in pedidos:
            grupo.create_task(uma(pedido))
    return textos
`,
      },
      {
        why: "usa o tamanho da lista como teto",
        swap: [["asyncio.Semaphore(teto)", "asyncio.Semaphore(len(pedidos) or 1)"]],
      },
      {
        why: "anda em grupos fixos e deixa vaga parada",
        answer: `import asyncio


async def perguntar_com_teto(pedidos, teto):
    textos = []
    for i in range(0, len(pedidos), teto):
        grupo = await asyncio.gather(*[chamar(p) for p in pedidos[i : i + teto]])
        textos += [r["texto"] for r in grupo]
    return textos
`,
      },
      {
        why: "cria um semáforo para cada tarefa",
        swap: [
          ["    vagas = asyncio.Semaphore(teto)\n", ""],
          ["        async with vagas:", "        async with asyncio.Semaphore(teto):"],
        ],
      },
    ],
  },
  "feche-o-que-abriu": {
    accept: [
      {
        swap: [
          [
            `    try:
        return await conexao.perguntar(pedido)
    finally:
        conexao.fechar()
`,
            `    try:
        resposta = await conexao.perguntar(pedido)
    except BaseException:
        conexao.fechar()
        raise
    conexao.fechar()
    return resposta
`,
          ],
        ],
      },
      {
        answer: `from contextlib import contextmanager


@contextmanager
def aberta():
    c = abrir()
    try:
        yield c
    finally:
        c.fechar()


async def perguntar_uma(pedido):
    with aberta() as conexao:
        return await conexao.perguntar(pedido)
`,
      },
    ],
    reject: [
      {
        why: "fecha só com erro comum e esquece o cancelamento",
        swap: [
          [
            `    try:
        return await conexao.perguntar(pedido)
    finally:
        conexao.fechar()
`,
            `    try:
        resposta = await conexao.perguntar(pedido)
    except Exception:
        conexao.fechar()
        raise
    conexao.fechar()
    return resposta
`,
          ],
        ],
      },
      {
        why: "fecha e engole o erro e o cancelamento",
        swap: [
          [
            "        return await conexao.perguntar(pedido)\n    finally:\n        conexao.fechar()",
            "        return await conexao.perguntar(pedido)\n    except BaseException:\n        return None\n    finally:\n        conexao.fechar()",
          ],
        ],
      },
      {
        why: "fecha duas vezes quando há resposta",
        swap: [
          [
            "        return await conexao.perguntar(pedido)",
            "        resposta = await conexao.perguntar(pedido)\n        conexao.fechar()\n        return resposta",
          ],
        ],
      },
      { why: "não devolve a resposta", swap: [["return await conexao", "await conexao"]] },
      {
        why: "devolve só o texto, e não a resposta",
        swap: [
          [
            "return await conexao.perguntar(pedido)",
            'return (await conexao.perguntar(pedido))["texto"]',
          ],
        ],
      },
    ],
  },
  "o-lote-do-feriado": {
    accept: [
      // `gather` e `wait_for`.
      {
        answer: `import asyncio


async def perguntar_todas(pedidos, teto, prazo):
    vagas = asyncio.Semaphore(teto)

    async def uma(pedido):
        r = {"id": pedido["id"], "final": "erro", "texto": None}
        async with vagas:
            try:
                resposta = await asyncio.wait_for(chamar(pedido), prazo)
                r["final"], r["texto"] = resposta["motivo"], resposta["texto"]
            except TimeoutError:
                r["final"] = "prazo"
            except Exception:
                pass
        return r

    return await asyncio.gather(*(uma(p) for p in pedidos))
`,
      },
      // Trabalhadores com fila.
      {
        answer: `import asyncio


async def perguntar_todas(pedidos, teto, prazo):
    fila = asyncio.Queue()
    for item in enumerate(pedidos):
        fila.put_nowait(item)
    prontos = {}

    async def trabalhar():
        while not fila.empty():
            i, pedido = fila.get_nowait()
            texto = None
            try:
                async with asyncio.timeout(prazo):
                    resposta = await chamar(pedido)
                    final, texto = resposta["motivo"], resposta["texto"]
            except TimeoutError:
                final = "prazo"
            except ConnectionError:
                final = "erro"
            prontos[i] = {"texto": texto, "final": final, "id": pedido["id"]}

    async with asyncio.TaskGroup() as grupo:
        for _ in range(teto):
            grupo.create_task(trabalhar())
    return [prontos[i] for i in range(len(pedidos))]
`,
      },
    ],
    reject: [
      {
        why: "conta o tempo de fila no prazo",
        swap: [
          [
            `        async with vagas:
            try:
                async with asyncio.timeout(prazo):
                    resposta = await chamar(pedido)
            except TimeoutError:
                return {"id": pedido["id"], "final": "prazo", "texto": None}
            except ConnectionError:
                return {"id": pedido["id"], "final": "erro", "texto": None}
`,
            `        try:
            async with asyncio.timeout(prazo):
                async with vagas:
                    resposta = await chamar(pedido)
        except TimeoutError:
            return {"id": pedido["id"], "final": "prazo", "texto": None}
        except ConnectionError:
            return {"id": pedido["id"], "final": "erro", "texto": None}
`,
          ],
        ],
      },
      {
        why: "não trata a queda e perde as boas",
        swap: [["except ConnectionError:", "except KeyError:"]],
      },
      {
        why: "não trata o prazo e perde as boas",
        swap: [["except TimeoutError:", "except KeyError:"]],
      },
      { why: "não tem teto", swap: [["Semaphore(teto)", "Semaphore(1000)"]] },
      { why: "pergunta em fila", swap: [["Semaphore(teto)", "Semaphore(1)"]] },
      { why: "ignora o prazo recebido", swap: [["asyncio.timeout(prazo)", "asyncio.timeout(60)"]] },
      {
        why: "marca toda resposta como fim",
        swap: [['"final": resposta["motivo"]', '"final": "fim"']],
      },
      {
        why: "joga fora o texto do corte e da recusa",
        swap: [
          [
            '"texto": resposta["texto"]}',
            '"texto": resposta["texto"] if resposta["motivo"] == "fim" else None}',
          ],
        ],
      },
      {
        why: "marca o prazo pelo relógio e espera a lenta até o fim",
        answer: `import asyncio
import time


async def perguntar_todas(pedidos, teto, prazo):
    vagas = asyncio.Semaphore(teto)

    async def uma(pedido):
        async with vagas:
            comeco = time.perf_counter()
            try:
                resposta = await chamar(pedido)
            except ConnectionError:
                return {"id": pedido["id"], "final": "erro", "texto": None}
            if time.perf_counter() - comeco > prazo:
                return {"id": pedido["id"], "final": "prazo", "texto": None}
        return {"id": pedido["id"], "final": resposta["motivo"], "texto": resposta["texto"]}

    async with asyncio.TaskGroup() as grupo:
        tarefas = [grupo.create_task(uma(pedido)) for pedido in pedidos]
    return [tarefa.result() for tarefa in tarefas]
`,
      },
      { why: "chama prazo de erro", swap: [['"final": "prazo"', '"final": "erro"']] },
      {
        why: "engole o cancelamento e segue abrindo chamadas",
        answer: `import asyncio


async def perguntar_todas(pedidos, teto, prazo):
    prontos = [None] * len(pedidos)
    fila = list(enumerate(pedidos))

    async def trabalhar():
        while fila:
            i, pedido = fila.pop(0)
            try:
                async with asyncio.timeout(prazo):
                    resposta = await chamar(pedido)
                prontos[i] = {"id": pedido["id"], "final": resposta["motivo"], "texto": resposta["texto"]}
            except TimeoutError:
                prontos[i] = {"id": pedido["id"], "final": "prazo", "texto": None}
            except BaseException:
                prontos[i] = {"id": pedido["id"], "final": "erro", "texto": None}

    async with asyncio.TaskGroup() as grupo:
        for _ in range(teto):
            grupo.create_task(trabalhar())
    return prontos
`,
      },
      {
        why: "anda em grupos fixos e deixa vaga parada",
        answer: `import asyncio


async def perguntar_todas(pedidos, teto, prazo):
    async def uma(pedido):
        r = {"id": pedido["id"], "final": "erro", "texto": None}
        try:
            async with asyncio.timeout(prazo):
                resposta = await chamar(pedido)
            r.update(final=resposta["motivo"], texto=resposta["texto"])
        except TimeoutError:
            r["final"] = "prazo"
        except ConnectionError:
            pass
        return r

    prontos = []
    for i in range(0, len(pedidos), teto):
        prontos += await asyncio.gather(*[uma(p) for p in pedidos[i : i + teto]])
    return prontos
`,
      },
      {
        why: "deixa tarefas soltas quando o lote é cancelado",
        swap: [
          [
            `    async with asyncio.TaskGroup() as grupo:
        tarefas = [grupo.create_task(uma(pedido)) for pedido in pedidos]
`,
            `    tarefas = [asyncio.create_task(uma(pedido)) for pedido in pedidos]
    if tarefas:
        await asyncio.wait(tarefas)
`,
          ],
        ],
      },
    ],
  },
};
