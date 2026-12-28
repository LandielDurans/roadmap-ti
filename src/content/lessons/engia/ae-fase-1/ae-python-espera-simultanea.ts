import type { Lesson } from "@/domain/lesson";
import { MODELO_SIMULADO_ASYNC } from "../simulado";

/** Uma chamada por pedido. "queda" espera a resposta e levanta `ConnectionError`. */
const CHAMAR = `${MODELO_SIMULADO_ASYNC}

async def chamar(pedido):
    falha = pedido.get("falha")
    if falha == "queda":
        await modelo_simulado_async(pedido["texto"], pedido["id"])
        raise ConnectionError("a conexão caiu")
    return await modelo_simulado_async(pedido["texto"], pedido["id"], falha)


_TEXTOS = ["Meu pedido ainda não chegou", "Quero trocar o tênis", "Fui cobrada duas vezes", "bom dia"]


def _pedidos(quantos, falhas={}):
    return [
        {"id": n, "texto": _TEXTOS[n % 4], "falha": falhas.get(n)} for n in range(1, quantos + 1)
    ]
`;

const MEDIR_TETO = `
import time as _time


def _segundos(funcao, *partes):
    comeco = _time.perf_counter()
    _asyncio.run(funcao(*partes))
    return _time.perf_counter() - comeco


def _pico(pedidos, teto):
    zerar_medidor()
    _asyncio.run(perguntar_com_teto(pedidos, teto))
    return MEDIDOR["pico"]
`;

const CONEXOES = `${CHAMAR}
CONEXOES = {"abertas": 0}


class _Conexao:
    async def perguntar(self, pedido):
        return await chamar(pedido)

    def fechar(self):
        CONEXOES["abertas"] -= 1


def abrir():
    CONEXOES["abertas"] += 1
    return _Conexao()


async def _com_prazo(pedido, prazo):
    async with _asyncio.timeout(prazo):
        return await perguntar_uma(pedido)


def _fim(corrotina):
    CONEXOES["abertas"] = 0
    try:
        veio = _asyncio.run(corrotina)
        inteira = isinstance(veio, dict) and "motivo" in veio
        como = "devolveu a resposta" if inteira else f"devolveu {veio!r}"
    except Exception as erro:
        como = type(erro).__name__
    return como, CONEXOES["abertas"]
`;

const MEDIR_LOTE = `
import time as _time


def _segundos(*partes):
    comeco = _time.perf_counter()
    _lote(*partes)
    return _time.perf_counter() - comeco


def _lote(quantos, teto, prazo, falhas={}):
    zerar_medidor()
    return _asyncio.run(perguntar_todas(_pedidos(quantos, falhas), teto, prazo))


async def _cancelar_no_meio(segundos):
    zerar_medidor()
    try:
        async with _asyncio.timeout(segundos):
            await perguntar_todas(_pedidos(20), 4, 60)
        como = "terminou"
    except TimeoutError:
        como = "parou"
    return como, MEDIDOR["iniciadas"], MEDIDOR["abertas"]
`;

export const lesson: Lesson = {
  topicId: "ae-python-espera-simultanea",
  opening:
    "São mil mensagens do feriado para triar, e cada resposta do modelo demora uns dois segundos. Em fila, isso dá mais de meia hora com o computador parado, só esperando. Alguém troca a fila por mil chamadas de uma vez. Em segundos o serviço começa a devolver 429, o código de limite excedido, uma resposta nunca volta, e o programa morre levando junto as seiscentas que já tinham chegado.",
  goal: "No fim você pergunta a um lote inteiro ao mesmo tempo, com teto de chamadas abertas e prazo em cada uma, devolve os resultados na ordem dos pedidos e não perde nenhuma resposta boa quando outra falha, trava ou o lote é cancelado.",
  chapters: [
    {
      id: "esperar-nao-ocupa",
      title: "Esperar não ocupa ninguém",
      covers: ["ae-python-espera-simultanea--esperar-nao-ocupa"],
      blocks: [
        {
          k: "texto",
          text: "Durante uma chamada ao modelo, o seu computador quase não trabalha. Ele manda a pergunta e espera a rede. Uma cozinheira que põe o pão no forno não fica olhando a porta: ela adianta o molho. O programa pode fazer o mesmo, e abrir a segunda pergunta enquanto a primeira não volta.",
        },
        {
          k: "texto",
          text: "Dez perguntas de 2 segundos em fila levam 20 segundos. Com três vagas, cada pergunta entra assim que uma vaga abre:",
        },
        {
          k: "tabela",
          caption: "Dez perguntas, três vagas",
          head: ["Vaga", "0 a 2 s", "2 a 4 s", "4 a 6 s", "6 a 8 s"],
          rows: [
            ["1", "1ª", "4ª", "7ª", "10ª"],
            ["2", "2ª", "5ª", "8ª", "livre"],
            ["3", "3ª", "6ª", "9ª", "livre"],
          ],
        },
        {
          k: "texto",
          text: "Oito segundos em vez de vinte, na mesma máquina. O ganho vem de sobrepor esperas. Se o trabalho fosse conta pesada, como ordenar dez milhões de números, não haveria espera para sobrepor, e nada disto ajudaria: conta se divide entre processos, com o módulo `concurrent.futures`. A pergunta antes de começar é sempre a mesma: neste trecho, o programa trabalha ou espera?",
        },
        {
          k: "texto",
          text: "Na prática as demoras variam, e a conta vira uma faixa. Some todas e divida pelo teto: o lote não termina antes disso, nem antes da chamada mais lenta, e não passa dos dois tempos somados. Sete perguntas de 2, 2, 6, 1, 3, 2 e 2 segundos somam 18. Com três vagas, 18 dividido por 3 dá 6, a mais lenta leva 6, e o lote acaba entre 6 e 12 segundos. Nessa ordem, acaba em 7.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "onze-perguntas-quatro-vagas",
            title: "Onze perguntas, quatro vagas",
            level: "aquecimento",
            prompt:
              "São 11 perguntas, e cada uma demora 3 segundos. No máximo 4 ficam abertas ao mesmo tempo. Em quantos segundos o lote termina?",
            answer: 9,
            tolerance: 0,
            unit: "s",
            hints: [
              "Monte a tabela de vagas: quantas colunas de 3 segundos você precisa?",
              "Quatro, mais quatro, mais três: quantas rodadas?",
            ],
            explain:
              "Três rodadas de 3 segundos. Uma vaga a mais não mudaria nada: com 5, ainda seriam três rodadas, a última com uma pergunta só. Com 6, caem para duas. Fazer essa conta antes diz o que esperar da medida, e uma medida longe dela acusa um defeito.",
          },
        },
      ],
    },
    {
      id: "async-e-await",
      title: "Funções que sabem pausar",
      covers: ["ae-python-espera-simultanea--async-e-await"],
      blocks: [
        {
          k: "texto",
          text: "`async def` cria uma função que sabe pausar, e `await` marca o ponto da pausa. Quem decide quem anda depois é o laço de eventos: ele roda uma função até o próximo `await`, deixa essa esperando e passa a outra que já possa andar. Só uma roda por vez. Entre dois `await`, ninguém interrompe. `asyncio.run` liga o laço e entra na primeira função.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Assíncrono, e ainda em fila",
          code: `import asyncio
import time


async def perguntar(mensagem):
    await asyncio.sleep(2)
    return f"triada: {mensagem}"


async def main():
    for mensagem in ["troca", "entrega", "cobrança"]:
        print(await perguntar(mensagem))


comeco = time.perf_counter()
asyncio.run(main())
print(round(time.perf_counter() - comeco), "segundos")`,
          notes: [
            { from: 6, text: "`asyncio.sleep` faz aqui o papel da rede: espera sem ocupar." },
            { from: 15, text: "`time.perf_counter` é o relógio certo para medir duração." },
          ],
          output: `triada: troca
triada: entrega
triada: cobrança
6 segundos`,
        },
        {
          k: "texto",
          text: "Seis segundos, igual à fila. O `await` dentro do `for` diz: espere esta terminar antes de passar à próxima. Escrever `async` não basta; falta abrir as três antes de esperar por elas. Outro tropeço é chamar `perguntar(\"troca\")` sem `await`: a função nem começa, você recebe um objeto corrotina, e o Python avisa com `coroutine 'perguntar' was never awaited`. Nesta página o relógio é acelerado: os segundos passam na hora, e a medida continua certa.",
        },
        {
          k: "pense",
          question:
            "Duas funções assíncronas somam no mesmo contador, com `total = total + 1`. Alguma soma pode se perder?",
          answer:
            "Nessa linha, não: sem `await` no meio, ela roda inteira antes de qualquer troca. O perigo é ler o valor, esperar uma resposta e só depois gravar, como em `antes = total`, `await perguntar(...)`, `total = antes + 1`. Nesse intervalo outra função somou, e a sua gravação apaga a dela. Espere primeiro, leia e grave depois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-fila-disfarcada",
            title: "A fila disfarçada",
            level: "aquecimento",
            prompt:
              "Trocaram tudo por `async`, e o lote demora o mesmo de antes. O medidor mostra no máximo 1 chamada aberta. Marque a linha que obriga cada mensagem a esperar a anterior.",
            lang: "python",
            code: `async def triar(mensagens):
    respostas = []
    for mensagem in mensagens:
        resposta = await perguntar(mensagem)
        respostas.append(resposta)
    print(len(respostas), "respostas")
    return respostas`,
            lines: [4],
            hints: [
              "O `for` sozinho não espera nada. Onde a função pausa?",
              "A volta seguinte só começa depois que essa linha termina.",
            ],
            explain:
              "O programa pausa ali, e não há mais ninguém para andar enquanto isso. A correção é criar todas as tarefas primeiro e esperar pelo conjunto, que é o assunto a seguir. O pico de chamadas abertas é a melhor pergunta quando o ganho não aparece.",
          },
        },
      ],
    },
    {
      id: "um-grupo-de-tarefas",
      title: "Um grupo de tarefas",
      covers: ["ae-python-espera-simultanea--grupo-de-tarefas"],
      blocks: [
        {
          k: "texto",
          text: "Uma tarefa é uma função assíncrona já posta para andar. O `TaskGroup` cria várias e, no fim do bloco `async with`, espera todas. Existe desde o Python 3.11. Antes de ver o resultado, preveja a ordem:",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-fecha-primeiro",
            title: "Quem fecha primeiro?",
            level: "pratica",
            prompt: "A demora 2 segundos e B demora 1. O que o programa escreve, linha a linha?",
            lang: "python",
            code: `import asyncio


async def perguntar(nome, segundos):
    print("abre", nome)
    await asyncio.sleep(segundos)
    print("fecha", nome)


async def main():
    async with asyncio.TaskGroup() as grupo:
        grupo.create_task(perguntar("A", 2))
        grupo.create_task(perguntar("B", 1))
    print("fim")


asyncio.run(main())`,
            accept: ["abre A\nabre B\nfecha B\nfecha A\nfim"],
            hints: [
              "Cada tarefa roda até o primeiro `await`, na ordem em que foi criada.",
              "Quem espera menos volta primeiro. O `fim` está fora do bloco.",
            ],
            explain:
              "As duas abrem antes de qualquer uma fechar: é a sobreposição que faltava. As respostas chegam fora da ordem das perguntas. Para devolver na ordem certa, guarde as tarefas numa lista na ordem em que as criou e leia `tarefa.result()` de cada uma depois do bloco.",
          },
        },
        {
          k: "texto",
          text: "E quando uma falha? O grupo cancela as que ainda rodam, espera a limpeza delas e levanta um `ExceptionGroup`, um erro que carrega os outros dentro.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "B cai aos 2 segundos",
          code: `import asyncio


async def perguntar(nome, segundos):
    await asyncio.sleep(segundos)
    if nome == "B":
        raise ConnectionError("a conexão caiu")
    print("chegou", nome)


async def main():
    async with asyncio.TaskGroup() as grupo:
        for nome, segundos in [("A", 1), ("B", 2), ("C", 3)]:
            grupo.create_task(perguntar(nome, segundos))


try:
    asyncio.run(main())
except ExceptionGroup as erros:
    print(erros.exceptions)`,
          output: `chegou A
(ConnectionError('a conexão caiu'),)`,
        },
        {
          k: "texto",
          text: "Sem o `except ExceptionGroup`, o programa pararia com `unhandled errors in a TaskGroup (1 sub-exception)`. A frase só conta que uma tarefa falhou, e a linha apontada é a do grupo. A causa vem mais embaixo no relatório, no bloco que começa com o número 1: ali estão o `ConnectionError` e a linha dele. Você vai topar com essa mensagem nos exercícios. Desça até o bloco numerado antes de mexer no código.",
        },
        {
          k: "texto",
          text: "C nunca chegou, e o que A respondeu se perdeu, porque o bloco terminou com erro. Esse comportamento é bom quando as partes só servem juntas, como buscar o pedido e o cliente dele. Num lote de mensagens independentes, trate o erro dentro da tarefa, para que nenhum escape, e devolva um resultado marcado:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Cada pergunta com o seu final",
          code: `import asyncio


async def perguntar(nome):
    await asyncio.sleep(1)
    if nome == "B":
        raise ConnectionError("a conexão caiu")
    return f"resposta de {nome}"


async def uma(nome):
    try:
        return {"nome": nome, "final": "fim", "texto": await perguntar(nome)}
    except ConnectionError:
        return {"nome": nome, "final": "erro", "texto": None}


async def main():
    async with asyncio.TaskGroup() as grupo:
        tarefas = [grupo.create_task(uma(nome)) for nome in "ABC"]
    return [tarefa.result() for tarefa in tarefas]


for resultado in asyncio.run(main()):
    print(resultado)`,
          output: `{'nome': 'A', 'final': 'fim', 'texto': 'resposta de A'}
{'nome': 'B', 'final': 'erro', 'texto': None}
{'nome': 'C', 'final': 'fim', 'texto': 'resposta de C'}`,
        },
        {
          k: "texto",
          text: "Em código mais antigo você vai encontrar `asyncio.gather`, que também junta várias e devolve na ordem. A diferença está na falha: por padrão, ele entrega o primeiro erro a quem espera e deixa as outras rodando, sem ninguém para ouvi-las. O grupo não deixa tarefa solta.",
        },
      ],
    },
    {
      id: "um-teto-de-chamadas",
      title: "Um teto de chamadas abertas",
      covers: ["ae-python-espera-simultanea--teto-com-semaforo"],
      blocks: [
        {
          k: "texto",
          text: "O grupo abre tudo de uma vez. Com 500 mensagens, são 500 chamadas no mesmo instante, e o fornecedor devolve 429. O semáforo resolve. `asyncio.Semaphore(3)` é um porteiro com três fichas: `async with vagas:` pega uma ficha, ou espera até alguém devolver, e devolve a sua quando o bloco termina, mesmo que ele termine com erro.",
        },
        {
          k: "texto",
          text: "Há outro jeito que parece igual: cortar a lista em grupos de três e esperar cada grupo terminar. O teto é respeitado, mas se uma das três demorar vinte segundos, as outras duas vagas ficam vazias esse tempo todo. Com o semáforo, a vaga que abre é ocupada na hora.",
        },
        {
          k: "texto",
          text: "Crie o semáforo uma vez, no começo do lote, e use o mesmo em todas as tarefas. Um semáforo criado dentro de cada tarefa tem três fichas para uma pessoa só, e não segura ninguém. E ele vale só dentro deste programa: se quatro cópias rodarem ao mesmo tempo, o fornecedor vê o teto vezes quatro.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Duas fichas para três perguntas",
          code: `import asyncio


async def main():
    vagas = asyncio.Semaphore(2)

    async def uma(nome, segundos):
        async with vagas:
            print("abre", nome)
            await asyncio.sleep(segundos)
        print("devolveu a ficha", nome)

    async with asyncio.TaskGroup() as grupo:
        for nome, segundos in [("A", 3), ("B", 1), ("C", 1)]:
            grupo.create_task(uma(nome, segundos))


asyncio.run(main())`,
          notes: [
            { from: 5, text: "Um semáforo só, criado antes das tarefas." },
            { from: 7, text: "`uma` nasce dentro de `main`, com um recuo a mais." },
          ],
          output: `abre A
abre B
devolveu a ficha B
abre C
devolveu a ficha C
devolveu a ficha A`,
        },
        {
          k: "texto",
          text: "Uma função escrita dentro de outra enxerga os nomes de quem está em volta. É assim que as três tarefas usam o mesmo `vagas` sem recebê-lo por parâmetro. Do lado de fora de `main`, `uma` pararia com `NameError`, porque `vagas` só existe lá dentro.",
        },
        {
          k: "diagrama",
          caption: "Todas as tarefas existem desde o começo. Só passa quem tem ficha.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "fila", label: "Tarefas criadas", hint: "uma por pedido" },
              { id: "vaga", label: "Semáforo", hint: "teto de fichas", accent: true },
              { id: "chamada", label: "Chamada aberta", hint: "com prazo próprio" },
              { id: "final", label: "Final marcado", hint: "a ficha volta" },
            ],
            edges: [
              { from: "fila", to: "vaga" },
              { from: "vaga", to: "chamada" },
              { from: "chamada", to: "final" },
              { from: "final", to: "vaga", label: "abre vaga" },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "no-maximo-tantas",
            title: "No máximo tantas de uma vez",
            level: "pratica",
            runtime: "python",
            prompt:
              '`chamar(pedido)` já existe: pergunta ao modelo simulado e devolve um dicionário com `"texto"`, entre outros campos. O ponto de partida funciona em fila. Reescreva `perguntar_com_teto(pedidos, teto)`:\n- no máximo `teto` chamadas abertas ao mesmo tempo, e todas as vagas usadas enquanto houver pedido;\n- devolve uma lista com o `"texto"` de cada resposta, na ordem dos pedidos;\n- lista vazia devolve lista vazia.\nNeste exercício nenhuma chamada cai, mas algumas demoram meio minuto a mais. `MEDIDOR["pico"]` guarda o máximo de chamadas abertas.',
            setup: CHAMAR + MEDIR_TETO,
            starter: `import asyncio


async def perguntar_com_teto(pedidos, teto):
    textos = []
    for pedido in pedidos:
        resposta = await chamar(pedido)
        textos.append(resposta["texto"])
    return textos


pedidos = [
    {"id": 1, "texto": "Meu pedido ainda não chegou"},
    {"id": 2, "texto": "Quero trocar o tênis"},
    {"id": 3, "texto": "Fui cobrada duas vezes"},
    {"id": 4, "texto": "Cadê o estorno?"},
]
for texto in asyncio.run(perguntar_com_teto(pedidos, 2)):
    print(texto)
print("máximo de abertas:", MEDIDOR["pico"])
`,
            solution: `import asyncio


async def perguntar_com_teto(pedidos, teto):
    vagas = asyncio.Semaphore(teto)

    async def uma(pedido):
        async with vagas:
            resposta = await chamar(pedido)
        return resposta["texto"]

    async with asyncio.TaskGroup() as grupo:
        tarefas = [grupo.create_task(uma(pedido)) for pedido in pedidos]
    return [tarefa.result() for tarefa in tarefas]


pedidos = [
    {"id": 1, "texto": "Meu pedido ainda não chegou"},
    {"id": 2, "texto": "Quero trocar o tênis"},
    {"id": 3, "texto": "Fui cobrada duas vezes"},
    {"id": 4, "texto": "Cadê o estorno?"},
]
for texto in asyncio.run(perguntar_com_teto(pedidos, 2)):
    print(texto)
print("máximo de abertas:", MEDIDOR["pico"])
`,
            tests: [
              {
                name: "com teto 3, chegam a ficar 3 abertas, e nunca 4",
                hint: "Pico 1 é fila: há um `await` dentro do `for`. Pico 12 é falta de semáforo.",
                expr: "_pico(_pedidos(12), 3)",
                expect: "3",
              },
              {
                name: "a vaga que abre é ocupada na hora, mesmo com uma chamada lenta ao lado",
                hint: "Grupos fixos de `teto` pedidos deixam vagas vazias até a mais lenta do grupo voltar.",
                expr: `_segundos(perguntar_com_teto, _pedidos(12, {1: "demora", 6: "demora"}), 3) < 50`,
                expect: "True",
              },
              {
                name: "o teto vem de quem chama",
                hint: "Crie o semáforo com `teto`, dentro da função.",
                expr: "[_pico(_pedidos(12), 1), _pico(_pedidos(12), 5)]",
                expect: "[1, 5]",
              },
              {
                name: "as respostas saem na ordem dos pedidos",
                hint: "Guarde as tarefas numa lista e leia os resultados dela, em vez de acrescentar conforme chegam.",
                expr: `_asyncio.run(perguntar_com_teto(_pedidos(12), 4)) == [modelo_simulado(p["texto"], p["id"])["texto"] for p in _pedidos(12)]`,
                expect: "True",
              },
              {
                name: "menos pedidos que vagas, e lista vazia",
                hint: "Um grupo sem tarefa nenhuma termina na hora.",
                expr: "[_pico(_pedidos(2), 9), _asyncio.run(perguntar_com_teto([], 3))]",
                expect: "[2, []]",
              },
            ],
            hints: [
              "Escreva uma função assíncrona `uma(pedido)` com o `async with vagas:` em volta da chamada.",
              "Crie as tarefas com `grupo.create_task(uma(pedido))` numa lista, e leia `tarefa.result()` depois do bloco do grupo.",
            ],
            explain:
              "As doze tarefas existem desde o começo, e só três passam do porteiro. Que número usar? Comece pequeno, meça o tempo e o número de 429, e suba enquanto o tempo cair. A partir de certo ponto, abrir mais só troca espera por recusa.",
          },
        },
      ],
    },
    {
      id: "dois-prazos",
      title: "Dois prazos",
      covers: ["ae-python-espera-simultanea--dois-prazos"],
      blocks: [
        {
          k: "texto",
          text: "Uma resposta que nunca volta segura a vaga dela para sempre. `async with asyncio.timeout(5):` dá cinco segundos ao bloco; passou disso, cancela o que está lá dentro e levanta `TimeoutError`. O erro sai do bloco, então o `except` fica do lado de fora dele.",
        },
        {
          k: "texto",
          text: "O lugar do prazo muda tudo. São seis perguntas de 2 segundos, duas vagas e prazo de 3. Com o prazo depois do semáforo, cada pergunta tem 3 segundos a partir do momento em que abre, e as seis respondem. Com o prazo por fora, o relógio corre também na fila:",
        },
        {
          k: "comparacao",
          left: {
            title: "O prazo conta a fila",
            verdict: "evite",
            text: "Respondem 2 de 6. Duas são cortadas no meio, e duas morrem sem nunca terem sido feitas.",
            code: {
              lang: "python",
              code: `async with asyncio.timeout(3):
    async with vagas:
        await perguntar(pedido)`,
            },
          },
          right: {
            title: "O prazo conta a chamada",
            verdict: "prefira",
            text: "Respondem as 6, em três rodadas de 2 segundos.",
            code: {
              lang: "python",
              code: `async with vagas:
    async with asyncio.timeout(3):
        await perguntar(pedido)`,
            },
          },
        },
        {
          k: "texto",
          text: "De onde sai o número? Das chamadas que deram certo. Pegue o percentil 95 das demoras já registradas, some uma folga e anote de onde veio. Prazo curto demais corta resposta boa que estava chegando; longo demais deixa a vaga presa numa que não vem.",
        },
        {
          k: "texto",
          text: "O segundo prazo fica em volta do lote inteiro e responde a outra pergunta: até quando vale a pena esperar por tudo? Se o relatório sai às 7h, o lote para às 6h50, com o que tiver. Só que o cancelamento joga fora a lista que a função ia devolver. Para aproveitar o que já chegou, guarde cada resultado na hora em que chega:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O lote para, e o que chegou fica",
          code: `import asyncio

prontas = []


async def uma(nome, segundos):
    await asyncio.sleep(segundos)
    prontas.append(nome)


async def main():
    try:
        async with asyncio.timeout(4):
            async with asyncio.TaskGroup() as grupo:
                for nome, segundos in [("A", 3), ("B", 60), ("C", 1)]:
                    grupo.create_task(uma(nome, segundos))
    except TimeoutError:
        print("o lote parou")


asyncio.run(main())
print("aproveitadas:", prontas)`,
          notes: [
            {
              from: 8,
              text: "Num lote de verdade, aqui vai uma linha no arquivo JSONL. Assim a próxima execução sabe quais faltam.",
            },
          ],
          output: `o lote parou
aproveitadas: ['C', 'A']`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "monte-a-chamada",
            title: "Uma pergunta, da fila à lista",
            level: "pratica",
            prompt:
              "O lote usa o semáforo por fora e o prazo por dentro. Ponha em ordem o que acontece com uma pergunta que esperou na fila e foi respondida a tempo.",
            items: [
              "A tarefa é criada e para no `async with vagas`",
              "Outra tarefa termina e devolve a ficha dela",
              "Esta tarefa pega a ficha",
              "O relógio do prazo começa a contar",
              "A pergunta sai para o modelo",
              "A resposta chega, e o relógio é desligado",
              "A ficha volta para a próxima da fila",
            ],
            hints: [
              "O que está por fora começa antes e termina depois.",
              "A pergunta só sai com as duas coisas prontas: a ficha na mão e o relógio andando.",
            ],
            explain:
              "Fora, a vaga; dentro, o relógio; no meio, a chamada. O tempo parado no primeiro passo não gasta prazo nenhum. E a ficha volta por último, com resposta ou sem ela: se o relógio estourasse, o cancelamento sairia pelos mesmos dois blocos, na mesma ordem.",
          },
        },
      ],
    },
    {
      id: "cancelar-e-limpar",
      title: "Cancelar e limpar",
      covers: ["ae-python-espera-simultanea--cancelar-e-limpar"],
      blocks: [
        {
          k: "texto",
          text: "Prazo estourado, grupo que falhou, pessoa que fechou a tela: tudo vira cancelamento. Ele chega como uma exceção, `CancelledError`, levantada no `await` em que a tarefa estava parada. As linhas seguintes não rodam. Se uma delas fechava a conexão, a conexão fica aberta.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Quem vê o cancelamento passar",
          code: `import asyncio


async def perguntar():
    try:
        await asyncio.sleep(60)
        print("respondeu")
    except Exception:
        print("deu erro")
    finally:
        print("fechou a conexão")


async def main():
    async with asyncio.timeout(5):
        await perguntar()


try:
    asyncio.run(main())
except TimeoutError:
    print("passou do prazo")`,
          output: `fechou a conexão
passou do prazo`,
        },
        {
          k: "texto",
          text: "O `finally` roda sempre: com resposta, com erro e com cancelamento. É ali que se fecha o que foi aberto. O `except Exception` não viu nada, porque `CancelledError` não descende de `Exception`; foi desenhada assim para que ninguém engula por acaso um pedido de parar. Se você a capturar de propósito, com `except asyncio.CancelledError`, termine com `raise`. Sem ele, quem mandou parar acha que a tarefa terminou bem, e o prazo não estoura. Dentro do `finally`, só limpeza curta: outra espera longa ali atrasa a parada de todo mundo.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Um cliente para o lote inteiro",
          text: "Para falar com um serviço de verdade, bibliotecas como a HTTPX têm um cliente assíncrono, que guarda conexões abertas para reaproveitar. A HTTPX2, que os kits da Claude e da OpenAI usam por dentro, também tem. Abra um só, com `async with`, em volta do lote, e passe para as tarefas. Abrir um por pergunta funciona, mas joga fora esse reaproveitamento e multiplica o que pode ficar esquecido aberto. O exercício a seguir usa uma conexão de mentira, só para contar quantas sobraram.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "feche-o-que-abriu",
            title: "Feche o que abriu",
            level: "pratica",
            runtime: "python",
            prompt:
              "`abrir()` devolve uma conexão, com `await conexao.perguntar(pedido)` e `conexao.fechar()`. A função abaixo só fecha quando dá tudo certo, e o serviço reclama de conexões esquecidas. Conserte `perguntar_uma(pedido)`:\n- fecha a conexão uma vez, com resposta, com erro ou com cancelamento;\n- o erro e o cancelamento seguem para quem chamou;\n- quando há resposta, devolve a resposta.\nO programa mostra quantas ficaram abertas.",
            setup: CONEXOES,
            starter: `import asyncio


async def perguntar_uma(pedido):
    conexao = abrir()
    resposta = await conexao.perguntar(pedido)
    conexao.fechar()
    return resposta


async def main():
    async with asyncio.timeout(2):
        await perguntar_uma({"id": 1, "texto": "Quero trocar", "falha": "demora"})


try:
    asyncio.run(main())
except TimeoutError:
    print("passou do prazo")
print("conexões abertas:", CONEXOES["abertas"])
`,
            solution: `import asyncio


async def perguntar_uma(pedido):
    conexao = abrir()
    try:
        return await conexao.perguntar(pedido)
    finally:
        conexao.fechar()


async def main():
    async with asyncio.timeout(2):
        await perguntar_uma({"id": 1, "texto": "Quero trocar", "falha": "demora"})


try:
    asyncio.run(main())
except TimeoutError:
    print("passou do prazo")
print("conexões abertas:", CONEXOES["abertas"])
`,
            tests: [
              {
                name: "com resposta, devolve a resposta inteira e fecha uma vez",
                hint: "Se o número ficou negativo, a conexão foi fechada duas vezes. A função devolve o que `perguntar` trouxe, sem escolher um campo.",
                expr: "_fim(perguntar_uma(_pedidos(1)[0]))",
                expect: "('devolveu a resposta', 0)",
              },
              {
                name: "com queda, fecha e deixa o erro seguir",
                hint: "Um `except` que não termina em `raise` esconde o erro de quem chamou.",
                expr: `_fim(perguntar_uma({"id": 1, "texto": "oi", "falha": "queda"}))`,
                expect: "('ConnectionError', 0)",
              },
              {
                name: "com cancelamento, fecha e o prazo estoura",
                hint: "`except Exception` não vê o cancelamento. O `finally` vê.",
                expr: `_fim(_com_prazo({"id": 1, "texto": "oi", "falha": "demora"}, 5))`,
                expect: "('TimeoutError', 0)",
              },
            ],
            hints: [
              "Qual bloco roda nos três casos: `try`, `except` ou `finally`?",
              "Abra antes do `try`, pergunte dentro dele e feche no `finally`.",
            ],
            explain:
              "O `return` dentro do `try` não pula o `finally`: ele roda antes de a função sair. Abrir fica fora do `try` porque, se `abrir()` falhar, não há o que fechar. Bibliotecas de rede já trazem isso pronto: `async with` numa conexão faz o fechamento por você.",
          },
        },
      ],
    },
    {
      id: "em-pedacos-e-sem-travar",
      title: "Em pedaços, e sem travar as outras",
      covers: [
        "ae-python-espera-simultanea--gerador-assincrono",
        "ae-python-espera-simultanea--bloqueio-que-trava-todas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma resposta longa pode chegar em pedaços, para a tela mostrar o começo logo. No Python, quem produz pedaços é um gerador: em vez de `return`, usa `yield`, que entrega um valor e pausa ali. Quem lê usa `async for`. O problema aparece quando quem lê desiste no meio.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Desistir no segundo pedaço",
          code: `import asyncio
from contextlib import aclosing


async def resposta():
    try:
        for pedaco in ["Quer", "trocar", "o tênis"]:
            await asyncio.sleep(1)
            yield pedaco
    finally:
        print("chamada encerrada")


async def sem_cuidado():
    pedacos = resposta()
    async for pedaco in pedacos:
        if pedaco == "trocar":
            break
    await asyncio.sleep(30)
    print("meio minuto depois")


async def com_cuidado():
    async with aclosing(resposta()) as pedacos:
        async for pedaco in pedacos:
            if pedaco == "trocar":
                break
    await asyncio.sleep(30)
    print("meio minuto depois")


asyncio.run(sem_cuidado())
print("--- agora com aclosing")
asyncio.run(com_cuidado())`,
          notes: [
            {
              from: 23,
              text: "`aclosing` encerra o gerador na saída do bloco, inclusive com `break` ou erro.",
            },
          ],
          output: `meio minuto depois
chamada encerrada
--- agora com aclosing
chamada encerrada
meio minuto depois`,
        },
        {
          k: "texto",
          text: "Sem `aclosing`, a limpeza espera o Python descartar o gerador. Enquanto alguma variável apontar para ele, a chamada fica aberta: o modelo pode seguir escrevendo para ninguém, e o que ele escreve entra na conta. Com `aclosing`, você sabe o momento exato.",
        },
        {
          k: "texto",
          text: "O último defeito é o oposto do primeiro capítulo. Entre dois `await`, só uma função roda. Se nesse trecho ela chamar algo comum e demorado, como `time.sleep(3)` ou um cliente de rede que não é assíncrono, todas as outras ficam paradas junto, e os prazos delas também atrasam.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma dorme, as duas esperam",
          code: `import asyncio
import time


async def pede_um_segundo():
    comeco = time.perf_counter()
    await asyncio.sleep(1)
    print("pediu 1, esperou", round(time.perf_counter() - comeco))


async def trava():
    time.sleep(3)


async def main():
    async with asyncio.TaskGroup() as grupo:
        grupo.create_task(pede_um_segundo())
        grupo.create_task(trava())


asyncio.run(main())`,
          output: "pediu 1, esperou 3",
        },
        {
          k: "texto",
          text: "Para achar a culpada, ligue o modo de depuração. Ele registra tudo que segurou o laço por mais de 100 milissegundos, com o nome da função, a linha e o tempo:",
        },
        {
          k: "terminal",
          title: "O mesmo programa, com `asyncio.run(main(), debug=True)`",
          lines: [
            { cmd: "python programa.py" },
            { out: "Executing <Task finished name='Task-3' coro=<trava() done, defined at" },
            { out: "programa.py:11> result=None ...> took 3.000 seconds" },
            { out: "pediu 1, esperou 3" },
          ],
        },
        {
          k: "texto",
          text: "O conserto é usar a versão assíncrona do que você chamou. Se ela não existir, `await asyncio.to_thread(funcao)` leva a função para outra linha de execução, e o laço continua livre. No programa acima, `await asyncio.to_thread(time.sleep, 3)` no lugar de `time.sleep(3)` faz a outra tarefa esperar só 1 segundo. Essa saída pede a sua máquina, porque o Python que roda nesta página não abre outras linhas de execução.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "do-sintoma-a-causa",
            title: "Do sintoma à causa",
            level: "pratica",
            prompt: "Cinco lotes com problema. Ligue o que se mediu ao defeito que explica.",
            pairs: [
              {
                left: "O pico de chamadas abertas é 1",
                right: "Há um `await` dentro do `for`",
              },
              {
                left: "Todas param juntas por 3 segundos, de tempos em tempos",
                right: "Uma função comum e demorada roda no laço",
              },
              {
                left: "Uma caiu, e as nove boas sumiram",
                right: "O erro escapou da tarefa e derrubou o grupo",
              },
              {
                left: "As últimas do lote estouram sem nunca terem aberto",
                right: "O prazo começa antes da vaga",
              },
              {
                left: "Mandaram parar, e o lote seguiu até o fim",
                right: "Alguém capturou `CancelledError` sem `raise`",
              },
            ],
            hints: [
              "Dois sintomas falam de tempo: num, todas param; no outro, nunca são duas.",
              "Quem morre na fila tem o relógio ligado cedo demais.",
            ],
            explain:
              "Cada sintoma se mede com pouco: o pico de abertas, o tempo total e a contagem de cada final. Código assíncrono errado costuma funcionar com três pedidos. Teste com trinta, e com um que nunca responde.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "o-lote-do-feriado",
    title: "O lote do feriado",
    level: "desafio",
    runtime: "python",
    prompt:
      'Escreva `perguntar_todas(pedidos, teto, prazo)`, que usa `chamar(pedido)` e devolve uma lista de dicionários com `"id"`, `"final"` e `"texto"`, na ordem dos pedidos:\n- se houve resposta, `"final"` é o `"motivo"` dela (`fim`, `corte`, `recusa`) e `"texto"` é o texto dela;\n- se a chamada passou de `prazo` segundos, `"final"` é `"prazo"` e `"texto"` é `None`;\n- se `chamar` levantou `ConnectionError`, `"final"` é `"erro"` e `"texto"` é `None`;\n- no máximo `teto` chamadas abertas, com todas as vagas em uso, e o prazo começa quando a chamada abre;\n- se quem chamou cancelar o lote, o cancelamento segue para quem chamou, nada fica aberto e nenhuma chamada nova começa.\nO modelo é simulado e as mensagens são inventadas.',
    setup: CHAMAR + MEDIR_LOTE,
    starter: `import asyncio


async def perguntar_todas(pedidos, teto, prazo):
    async with asyncio.TaskGroup() as grupo:
        tarefas = [grupo.create_task(chamar(pedido)) for pedido in pedidos]
    return [tarefa.result() for tarefa in tarefas]


pedidos = [
    {"id": 1, "texto": "Meu pedido ainda não chegou"},
    {"id": 2, "texto": "Quero trocar o tênis", "falha": "demora"},
    {"id": 3, "texto": "Fui cobrada duas vezes", "falha": "queda"},
    {"id": 4, "texto": "Qual é o telefone da cliente?"},
    {"id": 5, "texto": "A blusa veio com defeito"},
]
for resultado in asyncio.run(perguntar_todas(pedidos, 2, 10)):
    print(resultado)
print("máximo de abertas:", MEDIDOR["pico"])
`,
    solution: `import asyncio


async def perguntar_todas(pedidos, teto, prazo):
    vagas = asyncio.Semaphore(teto)

    async def uma(pedido):
        async with vagas:
            try:
                async with asyncio.timeout(prazo):
                    resposta = await chamar(pedido)
            except TimeoutError:
                return {"id": pedido["id"], "final": "prazo", "texto": None}
            except ConnectionError:
                return {"id": pedido["id"], "final": "erro", "texto": None}
        return {"id": pedido["id"], "final": resposta["motivo"], "texto": resposta["texto"]}

    async with asyncio.TaskGroup() as grupo:
        tarefas = [grupo.create_task(uma(pedido)) for pedido in pedidos]
    return [tarefa.result() for tarefa in tarefas]


pedidos = [
    {"id": 1, "texto": "Meu pedido ainda não chegou"},
    {"id": 2, "texto": "Quero trocar o tênis", "falha": "demora"},
    {"id": 3, "texto": "Fui cobrada duas vezes", "falha": "queda"},
    {"id": 4, "texto": "Qual é o telefone da cliente?"},
    {"id": 5, "texto": "A blusa veio com defeito"},
]
for resultado in asyncio.run(perguntar_todas(pedidos, 2, 10)):
    print(resultado)
print("máximo de abertas:", MEDIDOR["pico"])
`,
    tests: [
      {
        name: "cada pedido termina com o seu final, na ordem em que entrou",
        hint: "Trate `TimeoutError` e `ConnectionError` dentro da tarefa, e leia os resultados pela lista de tarefas.",
        expr: `[(r["id"], r["final"]) for r in _lote(6, 3, 10, {2: "demora", 3: "queda", 5: "recusa", 6: "corte"})]`,
        expect: "[(1, 'fim'), (2, 'prazo'), (3, 'erro'), (4, 'fim'), (5, 'recusa'), (6, 'corte')]",
      },
      {
        name: "corte e recusa levam o texto que chegou, mesmo partido ou vazio",
        hint: "`None` fica para prazo e erro. Se houve resposta, copie o `texto` dela como veio.",
        expr: `[r["texto"] == modelo_simulado(p["texto"], p["id"], p["falha"])["texto"] for r, p in zip(_lote(2, 2, 10, {1: "corte", 2: "recusa"}), _pedidos(2, {1: "corte", 2: "recusa"}))]`,
        expect: "[True, True]",
      },
      {
        name: "as 27 boas sobrevivem às 3 ruins, com o texto certo",
        hint: "Uma exceção que escapa da tarefa cancela o grupo inteiro.",
        expr: `(lambda rs: (sum(r["final"] == "fim" for r in rs), [r["texto"] for r in rs] == [None if p["falha"] else modelo_simulado(p["texto"], p["id"])["texto"] for p in _pedidos(30, {4: "queda", 11: "demora", 30: "queda"})]))(_lote(30, 5, 10, {4: "queda", 11: "demora", 30: "queda"}))`,
        expect: "(27, True)",
      },
      {
        name: "o teto é respeitado, e as vagas são usadas",
        hint: "Pico 1 é fila. Pico igual ao número de pedidos é falta de semáforo.",
        expr: `[(_lote(12, teto, 10), MEDIDOR["pico"])[1] for teto in (1, 3, 8)]`,
        expect: "[1, 3, 8]",
      },
      {
        name: "uma chamada lenta não deixa as outras vagas paradas",
        hint: "Grupos fixos de `teto` pedidos esperam a mais lenta de cada grupo. O semáforo não espera.",
        expr: `_segundos(12, 3, 60, {1: "demora", 6: "demora"}) < 50`,
        expect: "True",
      },
      {
        name: "o tempo de fila não conta no prazo",
        hint: "O `asyncio.timeout` fica dentro do `async with vagas`, e não em volta dele.",
        expr: `{r["final"] for r in _lote(30, 2, 6)}`,
        expect: "{'fim'}",
      },
      {
        name: "quem trava devolve a vaga: com teto 1, os outros respondem",
        hint: "A vaga só volta quando o bloco do semáforo termina.",
        expr: `[r["final"] for r in _lote(4, 1, 8, {1: "demora", 3: "queda"})]`,
        expect: "['prazo', 'fim', 'erro', 'fim']",
      },
      {
        name: "a chamada que passa do prazo é cortada, e não só marcada",
        hint: "Medir a demora depois que a resposta voltou não solta a vaga: uma chamada que nunca volta pararia o lote. Quem corta é o `asyncio.timeout`.",
        expr: `_segundos(4, 1, 8, {1: "demora", 3: "queda"}) < 25`,
        expect: "True",
      },
      {
        name: "lote cancelado: nada fica aberto e nada novo começa",
        hint: "Deixe o cancelamento seguir. Um `except` sem nome, ou `BaseException`, engole o pedido de parar.",
        expr: "_cancelar_no_meio(0.2)",
        expect: "('parou', 4, 0)",
      },
      {
        name: "lote vazio devolve lista vazia",
        hint: "Um grupo sem tarefas termina na hora.",
        expr: "_lote(0, 3, 10)",
        expect: "[]",
      },
    ],
    hints: [
      "Comece por uma função interna `uma(pedido)`, com a vaga por fora e o prazo por dentro.",
      "O `try` fica dentro da vaga e em volta do `asyncio.timeout`; os dois `except` devolvem o dicionário marcado.",
      "Depois do bloco do grupo, `[tarefa.result() for tarefa in tarefas]` devolve na ordem dos pedidos.",
    ],
    explain:
      "O lote termina com 27 respostas e três ruins identificadas, e quem chamou decide se repete só essas. Repare no que ficou de fora do `except`: um `KeyError` por engano no seu código ainda derruba o lote, com barulho, e deve derrubar. No serviço real, `chamar` usa um cliente de rede assíncrono, e a mesma estrutura vale. Falta só decidir quando repetir e quanto esperar antes, assunto de outra aula.",
  },
  recap: [
    "Sobrepor esperas economiza tempo; conta pesada não ganha nada com isso.",
    "`await` dentro do `for` é fila. Crie as tarefas primeiro e espere pelo grupo.",
    "Erro que escapa de uma tarefa derruba o grupo. Em lote independente, trate dentro e devolva o final de cada uma.",
    "Semáforo por fora, prazo por dentro. Outro prazo cuida do lote inteiro.",
    "`finally` fecha com resposta, erro e cancelamento. Quem captura `CancelledError` termina com `raise`.",
    "Função comum e demorada para todas. `debug=True` diz qual foi.",
  ],
};
