import type { Lesson } from "@/domain/lesson";

/** O laço vem antes de ler arquivo: aqui as linhas chegam prontas, numa lista. */
const LER_LINHAS = `
def ler_linhas():
    import sys

    return sys.stdin.read().split("\\n")
`;

export const lesson: Lesson = {
  topicId: "dv-python-para-operar",
  opening:
    "Véspera de feriado, quatro da manhã, a primeira balsa sai às cinco. A Bia tem uma lista na tela: `bilhete;parado;1`, `aviso;no-ar;9`, `fila;parado;3`. O combinado da equipe é simples: serviço parado que caiu menos de três vezes na última hora pode subir sozinho; com três ou mais, chama gente. Com três linhas ela decide de cabeça. Na lista de hoje há quarenta, uma delas cortada ao meio. Como passar essa decisão para um programa em que a equipe confie?",
  goal: "No fim você escreve em Python uma função que lê linhas de estado, separa quem sobe sozinho de quem precisa de gente, aguenta linha torta sem escondê-la e devolve o código de saída combinado.",
  chapters: [
    {
      id: "a-primeira-linha",
      title: "Um valor com nome",
      covers: ["dv-python-para-operar--primeiro-programa", "dv-python-para-operar--valor-e-nome"],
      blocks: [
        {
          k: "texto",
          text: 'Um programa em Python é um arquivo de texto com uma ordem por linha, lido de cima para baixo. O Ubuntu já traz quem sabe ler: o comando `python3`. Crie a pasta `~/balsa/ferramentas`, abra um arquivo com `nano ola.py`, escreva `print("bilhete")` e salve. Depois rode `python3 ola.py`. `print` mostra na tela o que está entre os parênteses.',
        },
        {
          k: "texto",
          text: 'Programa trabalha com valores, e você dá nome a eles para usar depois. Esse nome se chama variável. `nome = "bilhete"` guarda um texto, com aspas. `quedas = 1` guarda um número, sem aspas. Dali em diante, onde você escrever `quedas`, o Python lê 1.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "O mesmo sinal, dois resultados",
          code: 'nome = "bilhete"\nquedas = 3\nprint(quedas + 1)\nprint("3" + "1")\nprint(int("3") + 1)\nprint(f"subir {nome}, que caiu {quedas} vezes")',
          output: "4\n31\n4\nsubir bilhete, que caiu 3 vezes",
          notes: [
            { from: 4, text: "Entre textos, `+` cola um no outro." },
            { from: 5, text: '`int("3")` transforma o texto em número inteiro.' },
            {
              from: 6,
              text: "Com `f` antes das aspas, o que está entre chaves é trocado pelo valor.",
            },
          ],
        },
        {
          k: "texto",
          text: 'Guarde a quarta linha, porque ela explica muito defeito: tudo o que chega de fora do programa, de um arquivo ou de outro comando, chega como texto. Quem esquece o `int` soma 3 com 1 e obtém 31. E `int("x")` para o programa, porque não há número ali.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "some-as-quedas",
            kind: "codigo",
            runtime: "python",
            level: "aquecimento",
            title: "Passo 1: some as quedas",
            prompt:
              "`input()` recebe uma linha de fora e devolve um texto. As três primeiras linhas do programa já estão prontas: recebem o nome de um serviço, as quedas de ontem e as de hoje. Escreva o resto, para mostrar uma frase com a soma das quedas, como `bilhete caiu 3 vezes`.",
            starter: `nome = input()
ontem = input()
hoje = input()

print(nome, "caiu", ontem + hoje, "vezes")
`,
            solution: `nome = input()
ontem = input()
hoje = input()

total = int(ontem) + int(hoje)
print(f"{nome} caiu {total} vezes")
`,
            tests: [
              {
                name: "bilhete, 1 e 2",
                hint: "Se apareceu 12, você colou dois textos. Transforme cada um em número antes de somar.",
                stdin: "bilhete\n1\n2",
                stdout: "bilhete caiu 3 vezes",
              },
              {
                name: "outro serviço, com outros números",
                hint: "O nome e os números vêm das variáveis, e não escritos no programa.",
                stdin: "fila\n10\n0",
                stdout: "fila caiu 10 vezes",
              },
            ],
            hints: [
              "Falta transformar `ontem` e `hoje` em números.",
              "Guarde a soma numa variável: `total = int(ontem) + int(hoje)`. Depois mostre com `print`.",
            ],
            explain:
              "Não houve erro no ponto de partida, só um número grande demais. Por isso a conversão mora na entrada: assim que o dado chega, vira número, e o resto do programa não precisa lembrar disso.",
          },
        },
        {
          k: "terminal",
          title: "Quando dá erro, comece pelo fim",
          lines: [
            { cmd: "python3 ola.py" },
            {
              out: "Traceback (most recent call last):\n  File \"/home/ana/balsa/ferramentas/ola.py\", line 2, in <module>\n    print(nom)\n          ^^^\nNameError: name 'nom' is not defined. Did you mean: 'nome'?",
            },
          ],
        },
        {
          k: "texto",
          text: "A última linha diz o que houve: ninguém criou o nome `nom`. As de cima dizem onde: arquivo `ola.py`, linha 2. Para testar uma ideia solta, rode só `python3`; ele responde a cada linha na hora, e `exit()` sai.",
        },
      ],
    },
    {
      id: "lista-e-dicionario",
      title: "Vários valores juntos",
      covers: ["dv-python-para-operar--lista-e-dicionario"],
      blocks: [
        {
          k: "texto",
          text: 'Quarenta serviços não cabem em quarenta nomes. Uma lista guarda valores em ordem, entre colchetes. `subir = []` cria uma vazia, `subir.append("bilhete")` põe um item no fim e `len(subir)` diz quantos há. A contagem das posições começa no zero: o primeiro item é `subir[0]`, e o segundo, `subir[1]`.',
        },
        {
          k: "texto",
          text: "Um dicionário liga um nome a um valor, entre chaves. Você pede pelo nome, e não pela posição, como numa agenda. Use lista quando importa a ordem ou a quantidade: os serviços parados, as linhas de um arquivo. Use dicionário quando você tem uma chave na mão e quer o que está ligado a ela: a porta deste serviço, o dono daquele.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma lista e uma agenda de portas",
          code: 'parados = ["fila", "aviso"]\nparados.append("bilhete")\nprint(len(parados), parados[0])\n\nportas = {"bilhete": 8080, "fila": 8081}\nportas["embarque"] = 8082\nprint(portas["fila"])\nprint(portas.get("lanche"))',
          output: "3 fila\n8081\nNone",
          notes: [
            { from: 6, text: "Guarda um par novo. Se o nome já existisse, trocaria o valor." },
            {
              from: 8,
              text: '`None` é o nada do Python. Com `portas["lanche"]`, o programa pararia com `KeyError`.',
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "mais-um-na-lista",
            kind: "codigo",
            runtime: "python",
            level: "aquecimento",
            title: "Passo 2: mais um na lista",
            prompt:
              "O programa recebe o nome de um serviço que acabou de parar. Complete-o:\n- ponha esse nome no fim da lista `parados`;\n- mostre quantos serviços a lista tem agora;\n- mostre, na linha seguinte, a porta desse serviço. Se ele não está em `portas`, aparece `None`.",
            starter: `nome = input()
parados = ["aviso", "embarque"]
portas = {"bilhete": 8080, "fila": 8081}

print(parados)
`,
            solution: `nome = input()
parados = ["aviso", "embarque"]
portas = {"bilhete": 8080, "fila": 8081}

parados.append(nome)
print(len(parados))
print(portas.get(nome))
`,
            tests: [
              {
                name: "bilhete entra na lista e tem a porta 8080",
                hint: "São duas linhas na tela: a quantidade e a porta.",
                stdin: "bilhete",
                stdout: "3\n8080",
              },
              {
                name: "fila também, com a porta dela",
                hint: "Use a variável `nome` para procurar no dicionário.",
                stdin: "fila",
                stdout: "3\n8081",
              },
              {
                name: "serviço desconhecido mostra None e não quebra",
                hint: "Colchetes exigem que o nome exista. `get` aceita que ele falte.",
                stdin: "lanche",
                stdout: "3\nNone",
              },
            ],
            hints: [
              "São três linhas, uma por pedido: `append`, `len` e `get`.",
              "`parados.append(nome)`, `print(len(parados))` e `print(portas.get(nome))`.",
            ],
            explain:
              "Escolha entre os colchetes e o `get` pensando no que a falta significa. Se o nome tem de existir, deixe quebrar, e o erro aponta o lugar. Se a falta é esperada, use `get` e cuide do `None` logo em seguida.",
          },
        },
      ],
    },
    {
      id: "escolher-um-caminho",
      title: "Escolher um caminho",
      covers: ["dv-python-para-operar--decidir"],
      blocks: [
        {
          k: "texto",
          text: "A regra da equipe tem a forma “se isso, faça aquilo”. Em Python, `if` testa uma condição, e as linhas que dependem dela ficam embaixo, recuadas com quatro espaços. O recuo não é enfeite: ele diz o que pertence ao `if`. `elif` testa outra condição quando a anterior falhou, e `else` fica com o que sobrou.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um sinal guarda, dois comparam",
          code: 'estado = "parado"\nquedas = 2\nif estado == "no-ar":\n    print("nada a fazer")\nelif quedas < 3:\n    print("subir")\nelse:\n    print("chamar")\nprint("decidido")',
          output: "subir\ndecidido",
          notes: [
            { from: 3, text: "`==` pergunta se são iguais. O fim da linha tem dois-pontos." },
            { from: 9, text: "Sem recuo: roda sempre, qualquer que tenha sido o caminho." },
          ],
        },
        {
          k: "texto",
          text: "`and` pede que as duas condições valham, `or` aceita uma só, `not` inverte. O engano mora no limite. `quedas < 3` deixa o três de fora, `quedas <= 3` o inclui, e a diferença só aparece no serviço que caiu exatamente três vezes. Antes do código, escreva a regra em português com o número do limite dentro: “com três quedas, chama gente”.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "sobe-ou-chama",
            kind: "codigo",
            runtime: "python",
            level: "aquecimento",
            title: "Passo 3: sobe ou chama?",
            prompt:
              "O programa recebe o estado de um serviço e quantas vezes ele caiu na última hora. Mostre uma palavra só:\n- `nada`, se o estado é `no-ar`, com qualquer número de quedas;\n- `subir`, se está parado e caiu menos de três vezes;\n- `chamar`, se está parado e caiu três vezes ou mais.",
            starter: `estado = input()
quedas = int(input())

if quedas <= 3:
    print("subir")
`,
            solution: `estado = input()
quedas = int(input())

if estado == "no-ar":
    print("nada")
elif quedas < 3:
    print("subir")
else:
    print("chamar")
`,
            tests: [
              { name: "parado, com 2 quedas: subir", stdin: "parado\n2", stdout: "subir" },
              {
                name: "parado, com exatamente 3: chamar",
                hint: "Três já é motivo para chamar. Que sinal deixa o três de fora do `subir`?",
                stdin: "parado\n3",
                stdout: "chamar",
              },
              { name: "parado, com 7: chamar", stdin: "parado\n7", stdout: "chamar" },
              { name: "parado, sem queda: subir", stdin: "parado\n0", stdout: "subir" },
              {
                name: "no ar com 9 quedas: nada",
                hint: "Olhe o estado antes das quedas.",
                stdin: "no-ar\n9",
                stdout: "nada",
              },
              {
                name: "no ar com 1 queda: nada",
                stdin: "no-ar\n1",
                stdout: "nada",
              },
            ],
            hints: [
              "São três caminhos: `if`, `elif` e `else`.",
              'Comece por `if estado == "no-ar":`. Quem passa daí já está parado, e falta só olhar as quedas.',
            ],
            explain:
              "A ordem dos testes faz parte da regra. Com o `no-ar` na frente, os outros dois caminhos não precisam repetir que o serviço está parado. Se a ordem fosse outra, um serviço que caiu nove vezes e já voltou chamaria alguém de madrugada à toa.",
          },
        },
      ],
    },
    {
      id: "uma-linha-por-vez",
      title: "A mesma coisa para cada linha",
      covers: ["dv-python-para-operar--repetir"],
      blocks: [
        {
          k: "texto",
          text: 'Falta aplicar a regra a todas as linhas. `for linha in linhas:` pega um item por volta, dá a ele o nome `linha` e roda o que está recuado embaixo. Duas ferramentas de texto ajudam lá dentro. `linha.strip()` tira espaços e a quebra das pontas. `"bilhete;parado;1".split(";")` corta nos pontos e vírgulas e devolve uma lista de três textos.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Contar enquanto passa",
          code: 'quedas = [1, 0, 3]\ntotal = 0\nfor q in quedas:\n    total = total + q\n    print("somei", q)\nprint("total:", total)',
          output: "somei 1\nsomei 0\nsomei 3\ntotal: 4",
          notes: [
            {
              from: 2,
              text: "O contador nasce antes do laço. Dentro dele, voltaria a zero a cada volta.",
            },
            { from: 4, text: "Pega o valor atual, soma `q` e guarda de volta no mesmo nome." },
            { from: 6, text: "Sem recuo, fora do laço: roda uma vez, no fim." },
          ],
        },
        {
          k: "texto",
          text: "Esse desenho serve para quase tudo o que você vai escrever em operação: um valor inicial, uma passada pelos itens, um resultado depois. O valor inicial pode ser um zero, para contar, ou uma lista vazia, para juntar os nomes que interessam. E o recuo continua mandando: uma linha empurrada quatro espaços para dentro roda uma vez por item, e a mesma linha encostada na margem roda uma vez só.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "volta-por-volta",
            kind: "prever",
            lang: "python",
            level: "pratica",
            title: "Volta por volta",
            prompt:
              "`continue` pula para a próxima volta. `not` inverte a resposta, e um texto vazio conta como falso. Então `if not linha.strip()` quer dizer: se não sobrou nada na linha. Escreva o que aparece na tela.",
            code: 'linhas = ["bilhete;parado;1", "", "  aviso;no-ar;0", "fila;parado"]\nfor linha in linhas:\n    if not linha.strip():\n        continue\n    partes = linha.strip().split(";")\n    print(partes[0], len(partes))\nprint("fim")',
            accept: ["bilhete 3\naviso 3\nfila 2\nfim"],
            hints: [
              "São quatro voltas, e uma delas não mostra nada.",
              "`len(partes)` conta em quantos pedaços a linha foi cortada. A última linha tem um ponto e vírgula só.",
            ],
            explain:
              "Sem o `continue`, a linha vazia seguiria adiante, e pedir `partes[2]` dela pararia o programa. O mesmo vale para `fila;parado`, que tem dois pedaços: as posições são 0 e 1, e a 2 não existe. O erro teria o nome de `IndexError`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "so-os-parados",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 4: só os parados",
            prompt:
              "`ler_linhas()` já está pronta e devolve uma lista de linhas como `bilhete;parado;1`. Mostre o nome de cada serviço parado, um por linha, na ordem em que aparecem. Linha vazia, ou só com espaços, é pulada. Aqui toda linha com texto tem as três partes, sem espaços no meio.",
            setup: LER_LINHAS,
            starter: `linhas = ler_linhas()

for linha in linhas:
    print(linha)
`,
            solution: `linhas = ler_linhas()

for linha in linhas:
    if not linha.strip():
        continue
    partes = linha.strip().split(";")
    if partes[1] == "parado":
        print(partes[0])
`,
            tests: [
              {
                name: "mostra os dois parados e deixa o que está no ar",
                hint: "O estado é a segunda parte, na posição 1.",
                stdin: "bilhete;parado;1\naviso;no-ar;9\nfila;parado;3",
                stdout: "bilhete\nfila",
              },
              {
                name: "pula a linha vazia e a que só tem espaços",
                hint: "Pergunte pelo vazio antes de cortar a linha.",
                stdin: "embarque;parado;0\n\n   \nlanche;parado;5\n",
                stdout: "embarque\nlanche",
              },
              {
                name: "ninguém parado: não mostra nada",
                stdin: "bilhete;no-ar;0\nparado-antigo;no-ar;2",
                stdout: "",
              },
            ],
            hints: [
              "Dentro do laço são três passos: pular a vazia, cortar em partes, testar o estado.",
              'O teste é `if partes[1] == "parado":`, e o `print` fica recuado dentro dele, com oito espaços.',
            ],
            explain:
              "Procurar a palavra `parado` na linha inteira parece mais curto, mas acusa um serviço que se chame `parado-antigo` e esteja no ar. Cortar em partes dá um lugar para cada informação, e você compara só a que interessa.",
          },
        },
      ],
    },
    {
      id: "uma-funcao-que-so-decide",
      title: "Uma função que só decide",
      covers: ["dv-python-para-operar--funcao"],
      blocks: [
        {
          k: "texto",
          text: "Uma função é um pedaço de programa com nome. `def` cria, os nomes entre parênteses são o que ela recebe, e `return` devolve a resposta e encerra. Escrever a função não roda nada: ela só trabalha quando alguém a chama pelo nome, com parênteses.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Criar uma vez, chamar quantas quiser",
          code: "def porta_livre(porta, ocupadas):\n    if porta in ocupadas:\n        return False\n    return True\n\n\nprint(porta_livre(8080, [8080, 8081]))\nprint(porta_livre(8099, [8080, 8081]))",
          output: "False\nTrue",
          notes: [
            { from: 2, text: "`in` pergunta se o valor está na lista." },
            { from: 3, text: "Quem chega aqui sai da função. A linha 4 nem é lida." },
          ],
        },
        {
          k: "texto",
          text: "`print` mostra para gente; `return` entrega para o programa. Se uma função só mostra, quem a chamou recebe `None` e não tem com o que continuar. Divida o trabalho em dois: uma função decide, recebendo uma lista e devolvendo a resposta, sem ler arquivo nem mostrar nada. Outra parte conversa com o mundo: abre o arquivo, chama a primeira, mostra o resultado. Assim você testa a decisão com três linhas escritas na hora, sem servidor nenhum.",
        },
        {
          k: "pense",
          question:
            "Um colega escreveu uma função que decide e, no mesmo lugar, já sobe o serviço. Como você testaria a regra das três quedas?",
          answer:
            "Só derrubando um serviço três vezes, ou fingindo que derrubou. A função mistura a pergunta com a ação, e não há como fazer a pergunta sem sofrer a ação. Se ela apenas devolvesse `subir` ou `chamar`, o teste seria uma linha, e quem age seria outra parte, pequena, que só obedece.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-decisao-com-nome",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 5: a decisão com nome",
            prompt:
              'Escreva a função `destino(estado, quedas, limite)`. Ela devolve, com `return`, um destes textos:\n- `"nada"`, se o estado é `no-ar`;\n- `"subir"`, se as quedas estão abaixo do limite;\n- `"chamar"`, se chegaram ao limite ou passaram dele.\nO limite agora vem de quem chama. A função não mostra nada na tela.',
            starter: `def destino(estado, quedas, limite):
    print("subir")


destino("parado", 1, 3)
`,
            solution: `def destino(estado, quedas, limite):
    if estado == "no-ar":
        return "nada"
    if quedas < limite:
        return "subir"
    return "chamar"


print(destino("parado", 1, 3))
`,
            tests: [
              {
                name: "abaixo do limite, devolve `subir`",
                hint: "Se veio None, a função mostrou em vez de devolver.",
                expr: '[destino("parado", 0, 3), destino("parado", 2, 3)]',
                expect: "['subir', 'subir']",
              },
              {
                name: "no limite e acima dele, devolve `chamar`",
                expr: '[destino("parado", 3, 3), destino("parado", 8, 3)]',
                expect: "['chamar', 'chamar']",
              },
              {
                name: "com outro limite, a resposta muda",
                hint: "Compare com `limite`, e não com 3.",
                expr: '[destino("parado", 4, 5), destino("parado", 1, 1)]',
                expect: "['subir', 'chamar']",
              },
              {
                name: "no ar é `nada`, com qualquer número de quedas",
                expr: '[destino("no-ar", 0, 3), destino("no-ar", 9, 3)]',
                expect: "['nada', 'nada']",
              },
            ],
            hints: [
              "É a decisão do passo 3, com `return` no lugar de `print`.",
              "Como o `return` encerra a função, dá para usar três `if` simples em vez de `elif`: quem chegou à última linha já não é nenhum dos anteriores.",
            ],
            explain:
              "Agora a regra tem um lugar só. Se a equipe trocar três quedas por cinco, muda-se o valor passado na chamada, e não a função. E ela pode ser testada com uma linha, que foi o que esta página acabou de fazer oito vezes.",
          },
        },
      ],
    },
    {
      id: "dado-de-verdade-vem-torto",
      title: "Dado de verdade vem torto",
      covers: [
        "dv-python-para-operar--ler-arquivo-e-entrada",
        "dv-python-para-operar--linha-torta",
      ],
      blocks: [
        {
          k: "texto",
          text: 'As linhas moram num arquivo. `open` abre, e com `with` na frente ele se fecha sozinho no fim, mesmo que algo falhe no meio: `with open("estado.txt") as arquivo:`. A palavra depois de `as` é o nome que você dá ao arquivo aberto. Ele funciona como uma lista de linhas: serve direto no `for`. O nome dele costuma vir no comando, como em `python3 decidir.py estado.txt`, e o programa o encontra em `sys.argv[1]`, o equivalente ao `$1` do shell. `import sys`, no topo do arquivo, traz essa parte do Python.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "abra-e-percorra",
            kind: "lacunas",
            lang: "python",
            level: "pratica",
            title: "Abra e percorra",
            prompt:
              "Complete o programa que conta as linhas do arquivo indicado no comando. `encoding` diz como as letras com acento estão guardadas.",
            template:
              'import sys\n\nquantas = 0\nwith {{1}}(sys.{{2}}[1], encoding="utf-8") {{3}} arquivo:\n    for linha in {{4}}:\n        quantas = quantas + 1\nprint(quantas)',
            blanks: [
              { accept: ["open"] },
              { accept: ["argv"] },
              { accept: ["as"] },
              { accept: ["arquivo"] },
            ],
            hints: [
              "Abrir, em inglês. E a lista das palavras do comando está em `sys`.",
              "`with ... as nome:` dá um nome ao arquivo aberto, e é esse nome que o laço percorre.",
            ],
            explain:
              "Para receber de outro comando, com `|`, troque o arquivo por `sys.stdin`: o laço fica igual. Cada linha lida traz a quebra no fim, e o `strip()` cuida dela.",
          },
        },
        {
          k: "texto",
          text: 'Arquivo escrito por outro programa vem com linha cortada, campo a mais, um `x` onde devia haver número. Há três saídas ruins: quebrar e perder as quarenta linhas por causa de uma; pular calado; inventar um zero. A boa é contar e avisar. Antes de usar a linha, confira se há três partes e se a terceira é feita só de algarismos: `"3".isdecimal()` responde `True`, e `"x".isdecimal()` responde `False`.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Conferir antes de usar",
          code: 'tortas = 0\nfor linha in ["bilhete;parado;1", "fila;parado", "embarque;parado;x"]:\n    partes = linha.split(";")\n    if len(partes) != 3 or not partes[2].isdecimal():\n        tortas = tortas + 1\n        continue\n    print(partes[0], int(partes[2]))\nprint(f"{tortas} ilegíveis")',
          output: "bilhete 1\n2 ilegíveis",
          notes: [
            {
              from: 4,
              text: "`!=` pergunta se são diferentes. A ordem importa: se faltar a terceira parte, o `or` já está satisfeito, e `partes[2]` nem é pedido.",
            },
          ],
        },
        {
          k: "texto",
          text: "O número de ilegíveis aparece no fim porque é notícia. Um serviço que está caindo escreve pela metade, e a linha que você não entendeu pode ser justamente a dele. Por isso, na regra desta aula, uma linha ilegível basta para chamar gente.",
        },
      ],
    },
    {
      id: "quando-o-programa-para",
      title: "O erro e o número que ficam para quem chamou",
      covers: ["dv-python-para-operar--excecao", "dv-python-para-operar--codigo-de-saida"],
      blocks: [
        {
          k: "texto",
          text: "Exceção é o erro que interrompe o programa, como `IndexError` ou `FileNotFoundError`. Quando você sabe o que fazer com um deles, use `try:` em volta do trecho e `except` com o tipo do erro. `OSError` reúne os problemas com arquivo: não existe, sem permissão.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O começo de `decidir.py`",
          code: 'import sys\n\n# saídas: 0 nada a fazer, 3 há serviço para subir, 4 precisa de gente\ntry:\n    with open(sys.argv[1], encoding="utf-8") as arquivo:\n        linhas = list(arquivo)\nexcept OSError as erro:\n    print("não consegui ler:", erro, file=sys.stderr)\n    sys.exit(2)',
          notes: [
            { from: 6, text: "`list` transforma o arquivo aberto numa lista de linhas." },
            {
              from: 8,
              text: "`file=sys.stderr` manda o aviso para o canal de erro, separado do resultado.",
            },
            { from: 9, text: "Encerra o programa com o código 2." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "zero-linhas-sempre",
            kind: "achar-linha",
            lang: "python",
            level: "pratica",
            title: "Zero linhas, sempre",
            prompt:
              "Este programa responde `0 linhas lidas` para qualquer arquivo, mesmo um cheio, e sai com 0. Há um erro de digitação nele, e há uma linha que esconde esse erro. Marque as duas.",
            code: 'import sys\n\ntry:\n    with open(sys.argv[1], encoding="utf-8") as arquivo:\n        linhas = arquivo.readlnes()\nexcept:\n    linhas = []\n\nprint(len(linhas), "linhas lidas")\nsys.exit(0)',
            lines: [5, 6],
            hints: [
              "A ordem certa para ler todas as linhas é `readlines`.",
              "Que linha aceita qualquer erro, de qualquer tipo, sem dizer nada?",
            ],
            explain:
              "`except:` sem tipo pega tudo: o arquivo que falta e também o seu dedo errado. Com `except OSError:`, o Python teria parado com `AttributeError` e o número da linha. Trate só o erro que você sabe resolver e deixe o resto aparecer.",
          },
        },
        {
          k: "texto",
          text: "Quem lê a resposta do seu programa às quatro da manhã é outro programa, e ele só vê o código de saída. `sys.exit(3)` encerra com 3. Combine os números e escreva-os no topo do arquivo. Aqui, 0 é nada a fazer, 3 é há serviço para subir e 4 é precisa de gente. O 1 e o 2 ficam de fora de propósito: o Python sai com 1 quando uma exceção o derruba, e 2 é o costume para chamada errada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-numero-saiu",
            kind: "associar",
            level: "pratica",
            title: "Que número saiu?",
            prompt:
              "Cinco execuções de `decidir.py` naquela madrugada. Ligue cada código de saída à situação que o produziu, seguindo o combinado da aula.",
            pairs: [
              { left: "`0`", right: "Os quatro serviços responderam e estão bem" },
              { left: "`3`", right: "Só o `bilhete` parou, e caiu uma vez na última hora" },
              { left: "`4`", right: "O `bilhete` caiu uma vez, e a linha da `fila` veio cortada" },
              { left: "`1`", right: "Uma exceção sem `except` derrubou o programa no meio" },
              { left: "`2`", right: "O comando apontou para um arquivo que não existe" },
            ],
            hints: [
              "Dois números não falam dos serviços. Falam do próprio programa.",
              "Havendo motivo para subir e motivo para chamar gente, vale o mais grave.",
            ],
            explain:
              "Se “há serviço para subir” fosse 1, uma pane do programa mandaria subir serviços. Com números próprios para as decisões, quem chamou consegue separar uma resposta de um acidente.",
          },
        },
      ],
    },
    {
      id: "shell-python-e-bibliotecas",
      title: "Quando trocar de linguagem e onde guardar as peças",
      covers: ["dv-python-para-operar--shell-ou-python", "dv-python-para-operar--ambiente-virtual"],
      blocks: [
        {
          k: "texto",
          text: "Isso não aposenta o seu `publicar.sh`. Chamar cinco comandos em ordem é trabalho para o shell. Passe para Python quando aparecer lista para percorrer, conta, JSON ou mais de duas condições encaixadas. Os dois se juntam pelo código de saída: o script chama `python3 decidir.py estado.txt`, olha `$?` e age.",
        },
        {
          k: "comparacao",
          left: {
            title: "Fica no shell",
            verdict: "neutro",
            text: "Copiar a versão nova, trocar o ponteiro, reiniciar o serviço, conferir `/saude`. Quatro comandos em fila, e cada um só roda se o anterior deu certo.",
          },
          right: {
            title: "Passa para Python",
            verdict: "neutro",
            text: "Ler quarenta linhas, separar as tortas, comparar as quedas com um limite e juntar nomes em duas listas. Aqui há dado para guardar e regra para testar.",
          },
        },
        {
          k: "texto",
          text: "Outro sinal é o teste. Se você quer provar que a regra acerta no caso do limite, precisa de uma função que receba valores e devolva a resposta, e isso é o ponto forte do Python. O erro comum vai no outro sentido: reescrever em Python um script de cinco linhas que funciona, e ganhar com isso trinta linhas para manter.",
        },
        {
          k: "texto",
          text: "Um dia você vai querer código pronto de outras pessoas, que se chama biblioteca. `pip` instala. No Ubuntu, instalar direto no sistema é recusado, porque programas da própria máquina usam aquele Python. A saída é o ambiente virtual: uma pasta, `.venv`, só com as bibliotecas do seu projeto. Dentro dele, `pip freeze` lista o que está instalado com a versão exata, e o arquivo `requirements.txt` guarda essa lista para o colega instalar igual. A lista vai para o Git. A pasta não vai: ponha `.venv` no `.gitignore`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-ambiente-so-do-projeto",
            kind: "ordenar",
            level: "pratica",
            title: "Um ambiente só do projeto",
            prompt:
              "Você vai usar o `pytest`, uma biblioteca de testes, nas ferramentas da balsa. Ponha os comandos na ordem.",
            code: true,
            items: [
              "cd ~/balsa/ferramentas",
              "python3 -m venv .venv",
              "source .venv/bin/activate",
              "pip install pytest",
              "pip freeze > requirements.txt",
              "git add requirements.txt",
            ],
            hints: [
              "Só dá para entrar no ambiente depois de criá-lo, e a biblioteca precisa cair dentro dele.",
              "`pip freeze` anota o que já está instalado. Antes da instalação, anotaria uma lista vazia.",
            ],
            explain:
              "Se você instalar antes do `source`, o Ubuntu recusa ou diz que não achou o `pip`, e as duas respostas são um bom lembrete. Na outra máquina, o colega cria o ambiente, entra nele e roda `pip install -r requirements.txt`. Se o `venv` faltar, `sudo apt install python3-venv` resolve.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "quem-precisa-de-mao",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Quem precisa de mão?",
    prompt:
      'Escreva `decidir(linhas)`, que recebe uma lista de linhas `nome;estado;quedas` e devolve um dicionário com quatro valores:\n- `"subir"`: lista com os nomes dos parados com menos de 3 quedas;\n- `"chamar"`: lista com os nomes dos parados com 3 quedas ou mais;\n- `"tortas"`: quantas linhas não deu para ler;\n- `"saida"`: 4 se há alguém em `chamar` ou alguma linha torta; senão, 3 se há alguém em `subir`; senão, 0. Lista vazia conta como falso: `if chamar:` pergunta se há alguém nela.\n\nRegras:\n- os nomes ficam na ordem em que apareceram, e serviço `no-ar` não entra em lista nenhuma;\n- linha vazia, ou só com espaços, é pulada e não conta como torta;\n- espaços em volta de cada parte não atrapalham: `fila ; parado ; 1` é uma linha boa;\n- é torta a linha que não tem três partes, a que traz quedas que não são só algarismos e a que traz um estado que não é `no-ar` nem `parado`;\n- a função não mostra nada nem para o programa.',
    starter: `def decidir(linhas):
    subir = []
    chamar = []
    tortas = 0
    for linha in linhas:
        partes = linha.split(";")
        if partes[1] == "parado":
            subir.append(partes[0])
    return {"subir": subir, "chamar": chamar, "tortas": tortas, "saida": 0}


print(decidir(["bilhete;parado;1", "aviso;no-ar;9", "fila;parado;3"]))
`,
    solution: `def decidir(linhas):
    subir = []
    chamar = []
    tortas = 0
    for linha in linhas:
        if not linha.strip():
            continue
        partes = linha.split(";")
        if len(partes) != 3 or not partes[2].strip().isdecimal():
            tortas = tortas + 1
            continue
        nome = partes[0].strip()
        estado = partes[1].strip()
        quedas = int(partes[2])
        if estado == "no-ar":
            continue
        if estado != "parado":
            tortas = tortas + 1
        elif quedas < 3:
            subir.append(nome)
        else:
            chamar.append(nome)

    saida = 0
    if chamar or tortas > 0:
        saida = 4
    elif subir:
        saida = 3
    return {"subir": subir, "chamar": chamar, "tortas": tortas, "saida": saida}


print(decidir(["bilhete;parado;1", "aviso;no-ar;9", "fila;parado;3"]))
`,
    tests: [
      {
        name: "a lista da abertura: um sobe, um chama gente, saída 4",
        expr: '[decidir(["bilhete;parado;1", "aviso;no-ar;9", "fila;parado;3"])[c] for c in ("subir", "chamar", "tortas", "saida")]',
        expect: "[['bilhete'], ['fila'], 0, 4]",
      },
      {
        name: "só gente para subir, na ordem em que apareceram: saída 3",
        hint: "Duas quedas ainda é menos de três.",
        expr: '[decidir(["lanche;parado;2", "bilhete;parado;0"])[c] for c in ("subir", "chamar", "saida")]',
        expect: "[['lanche', 'bilhete'], [], 3]",
      },
      {
        name: "tudo no ar, ou lista vazia: saída 0",
        expr: '[decidir(["bilhete;no-ar;0", "fila;no-ar;7"])["saida"], decidir([])["saida"], decidir(["bilhete;no-ar;0"])["subir"]]',
        expect: "[0, 0, []]",
      },
      {
        name: "linha vazia é pulada sem contar",
        hint: "Pergunte pelo vazio antes de cortar a linha em partes.",
        expr: '[decidir(["", "embarque;parado;1", "   ", "\\n"])[c] for c in ("subir", "tortas", "saida")]',
        expect: "[['embarque'], 0, 3]",
      },
      {
        name: "espaços em volta das partes não atrapalham",
        hint: "`strip()` em cada parte: no nome, no estado e nas quedas.",
        expr: '[decidir([" mala ; parado ; 12 ", "fila; no-ar ;0", "aviso;parado; 1\\n"])[c] for c in ("subir", "chamar", "tortas")]',
        expect: "[['aviso'], ['mala'], 0]",
      },
      {
        name: "linha cortada, com campo a mais ou sem número é contada, e as outras seguem",
        hint: "Confira a quantidade de partes antes de pedir a terceira. Depois de contar, `continue`.",
        expr: '[decidir(["fila;parado", "fila", "a;parado;1;2", "b;parado;x", "c;parado;", "d;no-ar;x", "bilhete;parado;1"])[c] for c in ("subir", "chamar", "tortas")]',
        expect: "[['bilhete'], [], 6]",
      },
      {
        name: "estado desconhecido também é linha torta",
        hint: "O que não é `no-ar` nem `parado` ninguém sabe o que é. Conte.",
        expr: '[decidir(["fila;reiniciando;1", "bilhete;no-ar;0"])[c] for c in ("subir", "chamar", "tortas", "saida")]',
        expect: "[[], [], 1, 4]",
      },
      {
        name: "uma linha torta basta para a saída 4",
        hint: "A saída 3 só vale se ninguém precisa de gente e nada veio ilegível.",
        expr: '[decidir(["torta"])["saida"], decidir(["torta", "bilhete;parado;1"])["saida"]]',
        expect: "[4, 4]",
      },
      {
        name: "duas chamadas não se misturam",
        hint: "As listas precisam nascer dentro da função.",
        expr: '[decidir(["a;parado;1"])["subir"], decidir(["b;parado;1"])["subir"]]',
        expect: "[['a'], ['b']]",
      },
    ],
    hints: [
      "Você já escreveu todas as peças: o laço do passo 4, a conferência da linha torta e a decisão do passo 5. A novidade é a ordem delas dentro do `for`.",
      "Vazia primeiro, com `continue`. Depois a quantidade de partes e os algarismos. Só então nome, estado e quedas, cada um com `strip()`.",
      "A saída se decide depois do laço, sem recuo de `for`: `if chamar or tortas > 0:` vale 4, `elif subir:` vale 3. Uma lista vazia conta como falso.",
    ],
    explain:
      'Esta função não sabe de onde vieram as linhas, e é por isso que coube numa página de testes. Na sua máquina falta a outra metade: abrir o arquivo com `try`, chamar `decidir`, mostrar `subir NOME` ou `chamar NOME`, avisar das tortas em `sys.stderr` e terminar com `sys.exit(plano["saida"])`. Teste primeiro com três quedas exatas e com uma linha cortada.',
  },
  recap: [
    "O que vem de fora é texto. Transforme em número com `int` na entrada, depois de conferir que é número.",
    "Lista guarda em ordem, a partir da posição zero; dicionário liga nome a valor; `if` escolhe; `for` repete.",
    "Separe a função que decide, com `return`, da parte que lê arquivo e mostra na tela. A primeira se testa com três linhas.",
    "Linha ilegível é contada e avisada. Nunca some, nunca vira zero, nunca derruba as outras.",
    "Trate só o erro que você sabe resolver, e use códigos de saída próprios para decisões: 1 e 2 já têm dono.",
    "Bibliotecas ficam num ambiente virtual do projeto, com as versões anotadas em `requirements.txt`.",
  ],
};
