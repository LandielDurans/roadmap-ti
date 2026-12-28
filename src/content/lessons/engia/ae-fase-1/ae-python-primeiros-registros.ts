import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ae-python-primeiros-registros",
  opening:
    "Na sexta a loja trocou a instrução que manda ao modelo. Na segunda, a chefe do atendimento pergunta: a versão nova piorou? O painel só mostra o total de chamadas, e o total é igual ao da semana passada. A resposta está nos registros, vinte linhas de cada versão, e ninguém previu essa pergunta quando desenhou o painel.",
  goal: "No fim você lê um lote de chamadas com Python puro, conta as falhas por motivo, calcula o percentil 95 e monta o quadro que responde à chefe, com a chamada sem demora contada à vista.",
  chapters: [
    {
      id: "um-valor-um-nome",
      title: "Um valor, um nome",
      covers: ["ae-python-primeiros-registros--valor-e-nome"],
      blocks: [
        {
          k: "texto",
          text: 'Um programa guarda valores e dá nome a eles. `falhas = 3` guarda o número 3 com o nome `falhas`; dali em diante, quem escreve `falhas` recebe 3. Texto vai entre aspas: `versao = "v2"`. As linhas rodam uma de cada vez, de cima para baixo.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Guardar, mostrar e perguntar o tipo",
          code: `falhas = 3
versao = "v2"
print(versao, falhas)
print(f"{versao} teve {falhas} falhas")
print(type(falhas), type("3"))`,
          notes: [
            { from: 3, text: "`print` mostra na tela o que está entre os parênteses." },
            {
              from: 4,
              text: "Com `f` antes das aspas, o que está entre chaves é trocado pelo valor.",
            },
            { from: 5, text: "`int` é número inteiro e `str` é texto." },
          ],
          output: `v2 3
v2 teve 3 falhas
<class 'int'> <class 'str'>`,
        },
        {
          k: "texto",
          text: 'Olhe a última linha da saída: `"3"` entre aspas é texto, mesmo sendo só um algarismo. Registro que passou por planilha ou por arquivo costuma trazer número assim. Se você tentar `"3" + 1`, o programa para com `TypeError`, o erro de tipo. Essa parada ajuda, porque mostra a linha culpada. O perigo está nas contas que o Python aceita fazer com texto e que dão outra coisa.',
        },
        {
          k: "texto",
          text: "Para experimentar uma linha na sua máquina, abra o terminal na pasta do projeto e digite `uv run python`. Sem o `uv`, o comando é `python` ou `python3`. Cada linha que você escreve roda na hora, e `exit()` sai. Aqui, os exercícios de código rodam na própria página. Dois sinais aparecem no próximo: `int(x)` transforma o texto em número inteiro, e `==` pergunta se dois valores são iguais e responde `True` ou `False`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-dobro-dos-tokens",
            title: "O dobro dos tokens",
            level: "aquecimento",
            prompt:
              "O número de tokens da saída veio de uma planilha, como texto. O que este programa escreve? São três linhas.",
            lang: "python",
            code: `saida = "38"
print(saida * 2)
print(int(saida) * 2)
print(saida == 38)`,
            accept: ["3838\n76\nFalse"],
            hints: [
              "Texto vezes 2 é o mesmo texto escrito duas vezes.",
              "A última linha compara um texto com um número. São tipos diferentes.",
            ],
            explain:
              'O Python repete o texto, faz a conta com o número e diz que `"38"` e `38` são diferentes. Nenhuma das três linhas deu erro. Se o seu relatório somasse tokens, 3838 entraria na conta sem aviso. Converta com `int` assim que o dado chega, e o resto do programa trabalha com número.',
          },
        },
      ],
    },
    {
      id: "uma-chamada-e-um-lote",
      title: "Uma chamada e um lote",
      covers: ["ae-python-primeiros-registros--dicionario-e-lista"],
      blocks: [
        {
          k: "texto",
          text: 'Cada chamada ao modelo tem vários dados: o motivo do fim, a demora em milissegundos, os tokens. Um dicionário junta esses pares de nome e valor entre chaves, e você pega um valor pelo nome dele: `chamada["ms"]`. Para um lote, use uma lista: valores entre colchetes, em ordem.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Quatro chamadas inventadas da loja",
          code: `lote = [
    {"motivo": "fim", "ms": 812},
    {"motivo": "corte", "ms": 2140},
    {"motivo": "fim", "ms": 640},
    {"motivo": "recusa", "ms": 390},
]
print(len(lote))
print(lote[0])
print(lote[1]["motivo"])
print(lote[-1]["ms"])`,
          notes: [
            { from: 7, text: "`len` diz quantos itens a lista tem." },
            {
              from: 9,
              text: "Leia da esquerda para a direita: no lote, a posição 1; nela, o motivo.",
            },
            { from: 10, text: "Posição negativa conta do fim: `-1` é a última." },
          ],
          output: `4
{'motivo': 'fim', 'ms': 812}
corte
390`,
        },
        {
          k: "diagrama",
          caption:
            "O lote é uma lista; cada item dela é um dicionário. Para chegar a um valor, diga primeiro a posição e depois o nome do campo.",
          diagram: {
            type: "arvore",
            root: {
              label: "lote",
              hint: "lista",
              children: [
                {
                  label: "[0]",
                  hint: "dicionário",
                  children: [
                    { label: '"motivo"', hint: "fim" },
                    { label: '"ms"', hint: "812" },
                  ],
                },
                {
                  label: "[1]",
                  hint: "dicionário",
                  accent: true,
                  children: [
                    { label: '"motivo"', hint: "corte", accent: true },
                    { label: '"ms"', hint: "2140" },
                  ],
                },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "A posição começa em zero. A primeira chamada é `lote[0]`, a segunda é `lote[1]`, e a quarta é `lote[3]`. Pedir `lote[4]` aqui dá `IndexError`, porque não existe quinta chamada. Os motivos seguem a lista usada em toda a área: `fim` quer dizer que a resposta terminou; `corte`, que bateu no limite de tamanho; `recusa`, que o modelo se negou a responder. Há ainda `ferramenta` e `outro`. Tudo que não é `fim` será contado como falha nesta aula, e todos os números são inventados.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "pegue-o-dado-certo",
            title: "Pegue o dado certo",
            level: "aquecimento",
            prompt:
              "O mesmo lote cresceu, e você não sabe quantas chamadas ele tem agora. Complete as três perguntas, uma por comentário. Linha que começa com `#` é comentário: o Python pula.",
            lang: "python",
            template: `# quantas chamadas há no lote?
print({{1}}(lote))

# qual foi a demora da terceira chamada?
print(lote[{{2}}]["ms"])

# qual foi o motivo da última chamada?
print(lote[{{3}}][{{4}}])`,
            blanks: [
              { accept: ["len"] },
              { accept: ["2"] },
              { accept: ["-1", "len(lote) - 1", "len(lote)-1"] },
              { accept: ['"motivo"', "'motivo'"] },
            ],
            hints: [
              "A contagem das posições começa em zero: a terceira não é a 3.",
              "Para a última, conte do fim com um número negativo.",
              'O nome do campo é um texto, então vai entre aspas: "motivo".',
            ],
            explain:
              "`lote[-1]` funciona com qualquer tamanho, menos um: em lista vazia não há última, e o Python avisa com `IndexError`. Sem as aspas, `lote[-1][motivo]` procuraria uma variável chamada `motivo`, e o erro seria `NameError`.",
          },
        },
      ],
    },
    {
      id: "escolher-e-repetir",
      title: "Escolher e repetir",
      covers: ["ae-python-primeiros-registros--decidir-e-repetir"],
      blocks: [
        {
          k: "texto",
          text: 'Contar falhas com os olhos funciona com quatro chamadas. Para quatro mil, escreva a regra uma vez e deixe o `for` repetir. `for c in lote:` pega uma chamada por volta e dá a ela o nome `c`. Dentro da volta, o `if` decide: `c["motivo"] != "fim"` pergunta se o motivo é diferente de `fim`.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Quantas falharam?",
          code: `lote = [
    {"motivo": "fim", "ms": 812},
    {"motivo": "corte", "ms": 2140},
    {"motivo": "fim", "ms": 640},
    {"motivo": "recusa", "ms": 390},
]
falhas = 0
for c in lote:
    if c["motivo"] != "fim":
        falhas = falhas + 1
print(falhas)`,
          notes: [
            { from: 7, text: "Começa em zero antes da primeira volta." },
            {
              from: 10,
              text: "Pega o valor atual, soma 1 e guarda de novo. `falhas += 1` faz o mesmo.",
            },
            { from: 11, text: "Sem recuo: só roda depois que o lote acabou." },
          ],
          output: "2",
        },
        {
          k: "tabela",
          caption: "O programa volta a volta",
          head: ["Volta", 'c["motivo"]', "Diferente de fim?", "falhas depois"],
          rows: [
            ["1", "fim", "False", "0"],
            ["2", "corte", "True", "1"],
            ["3", "fim", "False", "1"],
            ["4", "recusa", "True", "2"],
          ],
        },
        {
          k: "texto",
          text: "O recuo de quatro espaços é parte da linguagem. Ele diz o que está dentro do `for` e o que está dentro do `if`. Para o caso contrário existe o `else:`, no mesmo recuo do `if`: o que está dentro dele roda quando a resposta é `False`. Se a última linha fosse recuada para dentro do `for`, o programa mostraria quatro números em vez de um, sem erro nenhum. Quando o resultado parecer estranho, monte no papel uma tabela como a de cima: ela acha quase todo engano de repetição.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-contador-que-esquece",
            title: "O contador que esquece",
            level: "pratica",
            prompt:
              "O lote tem duas falhas e o programa responde 0. Ele não dá erro. Marque a linha que está no lugar errado.",
            lang: "python",
            code: `lote = [
    {"motivo": "corte", "ms": 2140},
    {"motivo": "recusa", "ms": 390},
    {"motivo": "fim", "ms": 905},
]
for c in lote:
    falhas = 0
    if c["motivo"] != "fim":
        falhas = falhas + 1
print(falhas)`,
            lines: [7],
            hints: [
              "Monte a tabela: quanto vale `falhas` no começo de cada volta?",
              "A terceira chamada terminou bem. Por que ela apaga o que as outras contaram?",
            ],
            explain:
              "`falhas = 0` está dentro do `for`, então o contador volta a zero a cada chamada e só a última decide o resultado. Com o lote em outra ordem, a resposta seria 1. O valor inicial fica antes da repetição, no mesmo recuo do `for`.",
          },
        },
      ],
    },
    {
      id: "funcao-que-devolve",
      title: "Uma função que devolve",
      covers: ["ae-python-primeiros-registros--funcao-que-devolve"],
      blocks: [
        {
          k: "texto",
          text: "Você vai contar falhas da `v1`, da `v2` e de todo lote que vier. Em vez de copiar as linhas, dê um nome a elas com `def`. A função recebe o lote entre parênteses, trabalha e devolve o resultado com `return`. O nome que você deu lá dentro, `lote`, vale só ali: cada chamada da função pode receber outra lista.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Mostrar e devolver",
          code: `def mostra_falhas(lote):
    falhas = 0
    for c in lote:
        if c["motivo"] != "fim":
            falhas += 1
    print(falhas)


def conta_falhas(lote):
    falhas = 0
    for c in lote:
        if c["motivo"] != "fim":
            falhas += 1
    return falhas


v1 = [{"motivo": "fim"}, {"motivo": "corte"}]
a = mostra_falhas(v1)
b = conta_falhas(v1)
print("a vale", a)
print("b vale", b)`,
          notes: [
            { from: 6, text: "Escreve na tela, e a função termina sem devolver nada." },
            { from: 14, text: "Entrega o número a quem chamou e encerra a função." },
          ],
          output: `1
a vale None
b vale 1`,
        },
        {
          k: "texto",
          text: "O `1` solto foi escrito por `mostra_falhas`. Mas `a` ficou com `None`, o valor que quer dizer nada. Se você tentar `a + 1`, vem um `TypeError`. A função que devolve serve para somar, comparar e conferir; quem quiser ver o número usa `print` do lado de fora.",
        },
        {
          k: "pense",
          question:
            "O que acontece se o `return falhas` ficar recuado para dentro do `for`, logo abaixo do `if`?",
          answer:
            "A função encerra na primeira volta, porque `return` sai dela na hora. Num lote de vinte chamadas, só a primeira seria olhada, e a resposta seria sempre 0 ou 1. É o mesmo engano de recuo do capítulo anterior, agora mais difícil de ver.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "quantas-foram-lentas",
            title: "Quantas foram lentas?",
            level: "pratica",
            runtime: "python",
            prompt:
              "Complete `conta_lentas(lote, limite)`. Ela devolve quantas chamadas demoraram mais que `limite` milissegundos. Quem demorou exatamente o limite não é lenta. Aqui toda chamada tem o campo `ms`, e o lote pode vir vazio.",
            starter: `def conta_lentas(lote, limite):
    # percorra o lote e conte quem passou do limite
    return 0


lote = [{"ms": 812}, {"ms": 2140}, {"ms": 640}, {"ms": 1980}]
print(conta_lentas(lote, 1500))
`,
            solution: `def conta_lentas(lote, limite):
    lentas = 0
    for c in lote:
        if c["ms"] > limite:
            lentas += 1
    return lentas


lote = [{"ms": 812}, {"ms": 2140}, {"ms": 640}, {"ms": 1980}]
print(conta_lentas(lote, 1500))
`,
            tests: [
              {
                name: "conta todas as lentas do lote",
                hint: "Se veio 1, o `return` pode estar dentro do `for`. Se veio None, falta `return`.",
                expr: `conta_lentas([{"ms": 812}, {"ms": 2140}, {"ms": 640}, {"ms": 1980}], 1500)`,
                expect: "2",
              },
              {
                name: "o limite vem de quem chama",
                hint: "Compare com `limite`, não com um número escrito dentro da função.",
                expr: `conta_lentas([{"ms": 812}, {"ms": 2140}, {"ms": 640}, {"ms": 1980}], 700)`,
                expect: "3",
              },
              {
                name: "quem demorou exatamente o limite não conta",
                hint: "Mais que o limite é `>`. O sinal `>=` inclui o empate.",
                expr: `conta_lentas([{"ms": 900}, {"ms": 901}, {"ms": 899}], 900)`,
                expect: "1",
              },
              {
                name: "lote vazio devolve 0",
                hint: "O contador precisa existir antes da repetição.",
                expr: "conta_lentas([], 900)",
                expect: "0",
              },
            ],
            hints: [
              "É a mesma forma de `conta_falhas`: um contador em zero, um `for` e um `if`.",
              'A pergunta do `if` é `c["ms"] > limite`.',
            ],
            explain:
              "O limite entrou como parâmetro, e por isso a mesma função responde a duas perguntas: quantas passaram de 1,5 segundo e quantas passaram de 5. No trabalho, um número escrito dentro da função é uma decisão que ninguém vê.",
          },
        },
      ],
    },
    {
      id: "contar-por-motivo",
      title: "Contar por motivo e filtrar",
      covers: [
        "ae-python-primeiros-registros--contar-por-grupo",
        "ae-python-primeiros-registros--compreensao-de-lista",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cinco falhas dizem pouco. Cinco cortes pedem um limite de tamanho maior; cinco recusas pedem outra conversa. Para contar por grupo, guarde os contadores num dicionário: o motivo é o nome, a contagem é o valor. Comece com ele vazio, `conta = {}`, e deixe os motivos entrarem conforme aparecem.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um contador para cada motivo",
          code: `conta = {}
for motivo in ["fim", "corte", "fim", "recusa", "corte"]:
    conta[motivo] = conta.get(motivo, 0) + 1
    print(motivo, conta)`,
          notes: [
            {
              from: 3,
              text: "`conta.get(motivo, 0)` devolve a contagem atual, ou 0 se o motivo ainda não entrou.",
            },
          ],
          output: `fim {'fim': 1}
corte {'fim': 1, 'corte': 1}
fim {'fim': 2, 'corte': 1}
recusa {'fim': 2, 'corte': 1, 'recusa': 1}
corte {'fim': 2, 'corte': 2, 'recusa': 1}`,
        },
        {
          k: "texto",
          text: "Sem o `get`, `conta[motivo] + 1` quebra na primeira volta com `KeyError`: o motivo ainda não está lá. Há quem resolva escrevendo os motivos conhecidos com zero no começo. Esse programa quebra no dia em que aparecer um motivo novo, que é justamente a notícia que você queria receber.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "falhas-por-motivo",
            title: "Falhas por motivo",
            level: "pratica",
            runtime: "python",
            prompt:
              "Complete `falhas_por_motivo(lote)`. Ela devolve um dicionário com quantas falhas houve de cada motivo:\n- `fim` não é falha e fica de fora;\n- motivo que não apareceu não entra no dicionário;\n- motivo que você nunca viu entra como qualquer outro.",
            starter: `def falhas_por_motivo(lote):
    conta = {}
    # some 1 no motivo de cada chamada que falhou
    return conta


lote = [
    {"motivo": "fim"},
    {"motivo": "corte"},
    {"motivo": "recusa"},
    {"motivo": "corte"},
]
print(falhas_por_motivo(lote))
`,
            solution: `def falhas_por_motivo(lote):
    conta = {}
    for c in lote:
        motivo = c["motivo"]
        if motivo != "fim":
            conta[motivo] = conta.get(motivo, 0) + 1
    return conta


lote = [
    {"motivo": "fim"},
    {"motivo": "corte"},
    {"motivo": "recusa"},
    {"motivo": "corte"},
]
print(falhas_por_motivo(lote))
`,
            tests: [
              {
                name: "conta cada motivo separado, sem o fim",
                hint: "Confira o `if` e a soma com `get`. O `fim` não pode aparecer.",
                expr: `sorted(dict(falhas_por_motivo([{"motivo": "fim"}, {"motivo": "corte"}, {"motivo": "recusa"}, {"motivo": "corte"}])).items())`,
                expect: "[('corte', 2), ('recusa', 1)]",
              },
              {
                name: "motivo novo entra como os outros",
                hint: "Não escreva a lista de motivos no programa: use o que vier na chamada.",
                expr: `sorted(dict(falhas_por_motivo([{"motivo": "manutencao"}, {"motivo": "fim"}, {"motivo": "manutencao"}, {"motivo": "ferramenta"}])).items())`,
                expect: "[('ferramenta', 1), ('manutencao', 2)]",
              },
              {
                name: "lote sem falha devolve dicionário vazio",
                hint: "Motivo que não apareceu não entra, nem com zero.",
                expr: `dict(falhas_por_motivo([{"motivo": "fim"}, {"motivo": "fim"}]))`,
                expect: "{}",
              },
              {
                name: "duas chamadas da função não se misturam",
                hint: "`conta = {}` precisa ficar dentro da função.",
                expr: `(falhas_por_motivo([{"motivo": "corte"}]), sorted(dict(falhas_por_motivo([{"motivo": "corte"}])).items()))[1]`,
                expect: "[('corte', 1)]",
              },
            ],
            hints: [
              "Percorra o lote e pule quem tem motivo `fim`.",
              "Para quem falhou: `conta[motivo] = conta.get(motivo, 0) + 1`.",
            ],
            explain:
              "A soma dos valores do dicionário tem de bater com o total de falhas. Essa conferência de uma linha pega quase todo erro de agrupamento. O Python traz um contador pronto, `collections.Counter`, que faz o mesmo; escrever à mão uma vez mostra o que ele faz por dentro.",
          },
        },
        {
          k: "texto",
          text: 'Outra tarefa repetida é tirar uma lista de dentro da outra: só as demoras, só as falhas. Dá para fazer com um `for` e `demoras.append(c["ms"])`, que acrescenta um item no fim da lista `demoras`. A compreensão de lista escreve o mesmo em uma linha: `[c["ms"] for c in lote if c["motivo"] == "fim"]`. Leia pelo meio: para cada `c` do lote, se o motivo for `fim`, guarde `c["ms"]`. Quando precisar de dois `if` e uma conta, volte ao `for` comum, que se lê melhor.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-a-linha-pega",
            title: "O que a linha pega?",
            level: "pratica",
            prompt:
              "Ligue cada compreensão de lista ao que ela devolve. O `lote` tem respostas completas, cortadas e recusadas.",
            pairs: [
              {
                left: '`[c["ms"] for c in lote if c["motivo"] == "fim"]`',
                right: "Quanto demoraram as respostas completas",
              },
              {
                left: '`[c for c in lote if c["motivo"] != "fim"]`',
                right: "As chamadas que falharam, inteiras",
              },
              {
                left: '`[c["motivo"] for c in lote]`',
                right: "Como cada chamada terminou, com repetição",
              },
              {
                left: '`[c["ms"] for c in lote if c["motivo"] == "corte"]`',
                right: "Quanto demoraram as respostas que bateram no limite de tamanho",
              },
            ],
            hints: [
              "O que vem antes do `for` é o que será guardado: um campo ou a chamada toda.",
              "O que vem depois do `if` é quem fica. Duas linhas guardam a mesma coisa e filtram diferente.",
            ],
            explain:
              "Antes do `for` está o que se guarda; depois do `if`, quem passa. Para contar quantos passaram, ponha a lista dentro de `len`. A lista original continua igual: a compreensão sempre cria outra.",
          },
        },
      ],
    },
    {
      id: "ler-o-erro",
      title: "Leia o erro de baixo para cima",
      covers: ["ae-python-primeiros-registros--ler-o-erro"],
      blocks: [
        {
          k: "texto",
          text: "Rode `conta_lentas` com um registro real e ela pode parar no meio. O Python imprime um relatório chamado traceback. Ele assusta pelo tamanho, mas a parte que resolve está no fim.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma chamada veio sem a demora",
          code: `def conta_lentas(lote, limite):
    lentas = 0
    for c in lote:
        if c["ms"] > limite:
            lentas = lentas + 1
    return lentas


lote = [
    {"motivo": "fim", "ms": 812},
    {"motivo": "recusa"},
    {"motivo": "fim", "ms": 640},
]
print(conta_lentas(lote, 700))`,
          output: `Traceback (most recent call last):
  File "programa.py", line 14, in <module>
    print(conta_lentas(lote, 700))
          ~~~~~~~~~~~~^^^^^^^^^^^
  File "programa.py", line 4, in conta_lentas
    if c["ms"] > limite:
       ~^^^^^^
KeyError: 'ms'`,
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "A última linha diz o tipo e o valor: `KeyError: 'ms'`. Alguém pediu a chave `ms` e ela não existia.",
            "Logo acima está onde aconteceu: linha 4, dentro de `conta_lentas`.",
            "Mais acima, o caminho até lá: quem chamou foi a linha 14.",
            "Os sinais `~` e `^` sublinham o trecho que falhou. Em versões antigas do Python eles não aparecem.",
            "Se as linhas do fim forem de um arquivo que não é seu, suba até a primeira que é e comece por ela.",
          ],
        },
        {
          k: "tabela",
          caption: "As mensagens que você mais vai ver nesta fase",
          head: ["Última linha", "O que quer dizer", "Onde olhar"],
          rows: [
            [
              "`KeyError: 'ms'`",
              "O dicionário não tem esse campo",
              "O registro que chegou sem ele",
            ],
            [
              "`TypeError: can only concatenate str…`",
              "Texto somado com outra coisa",
              "Um número que chegou entre aspas",
            ],
            [
              "`TypeError: unsupported operand type(s)…`",
              "Conta com um valor que não serve, como `None`",
              "Função sem `return`, ou campo que veio vazio",
            ],
            [
              "`IndexError: list index out of range`",
              "A posição não existe",
              "Lista vazia, ou contagem a partir de 1",
            ],
            [
              "`NameError: name 'motivo' is not defined`",
              "Nome que ninguém criou",
              "Erro de digitação ou aspas esquecidas",
            ],
          ],
        },
        {
          k: "texto",
          text: 'Falta saber qual chamada trouxe o problema, e isso o traceback não conta. Ponha um `print(c)` antes do `if` e rode de novo: a última linha impressa é a culpada. Aqui, a segunda. Existem dois jeitos de pedir um campo. `c["ms"]` exige, e o programa para se ele faltar. `c.get("ms")` devolve `None` e segue. Use o primeiro quando a falta é um defeito que você quer ver; o segundo, quando a falta é esperada e o código sabe o que fazer com ela.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "onde-o-texto-entrou",
            title: "Onde o texto entrou",
            level: "pratica",
            prompt:
              "Este programa parou na linha 4, com `TypeError: '>' not supported between instances of 'str' and 'int'`. O `if` da linha 4 está certo. Marque a linha em que o valor errado entrou no programa.",
            lang: "python",
            code: `def conta_lentas(lote, limite):
    lentas = 0
    for c in lote:
        if c["ms"] > limite:
            lentas += 1
    return lentas


lote = [
    {"motivo": "fim", "ms": 812},
    {"motivo": "corte", "ms": 2140},
    {"motivo": "fim", "ms": "640"},
    {"motivo": "recusa", "ms": 390},
]
print(conta_lentas(lote, 700))`,
            lines: [12],
            hints: [
              "A mensagem dá o tipo de cada lado do `>`: à esquerda veio `str`, um texto.",
              "Procure, entre as demoras do lote, a que está entre aspas.",
            ],
            explain:
              "A linha 4 é onde o programa parou, e a 12 é onde o defeito entrou. O traceback só aponta a primeira; o tipo e o valor do erro levam à segunda. As duas primeiras chamadas passaram sem queixa, e por isso um lote pequeno de teste pode não mostrar nada. O conserto é converter com `int` quando o dado chega, sem mexer no `if`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-chamada-sem-demora",
            title: "A chamada sem demora",
            level: "pratica",
            prompt:
              "Uma em cada vinte chamadas da loja chega sem `ms`, porque o serviço caiu antes de medir. Você vai calcular a demora típica do lote. O que fazer com essas chamadas?",
            options: [
              {
                text: 'Usar `c.get("ms", 0)`, que evita o erro e mantém as vinte chamadas na conta',
                correct: false,
                feedback:
                  "O erro some e entra um dado falso: uma chamada que levou zero. Vários zeros puxam a demora para baixo, e o lote com mais quedas parece o mais rápido.",
              },
              {
                text: "Calcular só com as que têm `ms` e mostrar quantas ficaram de fora",
                correct: true,
                feedback:
                  "A demora descreve o que foi medido, e a contagem avisa que faltou dado. Se de fora passarem a ficar cinco em vinte, a demora deixa de representar o lote, e você vai ver isso.",
              },
              {
                text: "Apagar essas chamadas do arquivo, porque registro incompleto só atrapalha",
                correct: false,
                feedback:
                  "Elas são as chamadas em que o serviço caiu. Apagar esconde a falha mais grave do lote, e o total deixa de bater com o que aconteceu.",
              },
              {
                text: "Repetir a demora da chamada anterior, que costuma ser parecida com a perdida",
                correct: false,
                feedback:
                  "É um valor inventado com cara de medido. Quem ler o relatório não tem como saber quais demoras são reais.",
              },
            ],
            hints: [
              "O que cada saída afirma sobre a chamada que caiu? Uma delas afirma que ela demorou zero.",
              "Procure a opção em que quem lê o relatório fica sabendo que faltou dado.",
            ],
            explain:
              "Dado que faltou não vira número: ele sai da conta e aparece numa contagem ao lado. O trecho logo abaixo faz as duas coisas.",
          },
        },
        {
          k: "codigo",
          lang: "python",
          title: "Só as demoras que vieram",
          code: `lote = [{"ms": 812}, {}, {"ms": None}, {"ms": 0}]
demoras = [c["ms"] for c in lote if c.get("ms") is not None]
print(demoras)
print("faltaram", len(lote) - len(demoras), "de", len(lote))`,
          notes: [
            {
              from: 1,
              text: "`{}` é uma chamada sem campo nenhum. `None` é um campo que veio sem valor.",
            },
            {
              from: 2,
              text: '`is not None` pergunta se há valor. Só `if c.get("ms")` jogaria fora também a demora 0, porque o Python trata zero como falso.',
            },
          ],
          output: `[812, 0]
faltaram 2 de 4`,
        },
      ],
    },
    {
      id: "percentil-em-tres-funcoes",
      title: "O percentil, em funções pequenas",
      covers: [
        "ae-python-primeiros-registros--percentil-a-mao",
        "ae-python-primeiros-registros--tres-funcoes-pequenas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quanto demora uma chamada? A média parece resposta, até uma única chamada travar. Em 20 chamadas, 19 de 800 milissegundos e uma de 45 segundos dão média de 3 segundos, uma espera que ninguém teve. O percentil 95 faz outra pergunta: qual demora cobre 95 de cada 100 chamadas?",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Ponha as demoras em ordem, da menor para a maior.",
            "Calcule a posição: 0,95 vezes a quantidade, arredondado para cima. Em 20 chamadas dá 19; em 21, dá 19,95 e vira 20.",
            "Pegue a demora que está nessa posição, contando a partir de 1.",
          ],
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma lenta, depois duas",
          code: `from math import ceil


def p95(demoras):
    em_ordem = sorted(demoras)
    posicao = ceil(0.95 * len(em_ordem))
    return em_ordem[posicao - 1]


uma_lenta = [800] * 19 + [45000]
duas_lentas = [800] * 18 + [45000] * 2
print(sum(uma_lenta) / 20, p95(uma_lenta))
print(sum(duas_lentas) / 20, p95(duas_lentas))`,
          notes: [
            {
              from: 1,
              text: "`ceil` arredonda para cima. Vem do módulo `math`, que já acompanha o Python.",
            },
            { from: 5, text: "`sorted` devolve outra lista, em ordem, e não mexe na original." },
            { from: 7, text: "A conta começa em 1 e a lista começa em 0. Daí o menos 1." },
            {
              from: 10,
              text: "Lista vezes 19 repete os itens 19 vezes, e `+` emenda duas listas. São 20 demoras.",
            },
            { from: 12, text: "`sum` soma os itens da lista." },
          ],
          output: `3010.0 800
5220.0 45000`,
        },
        {
          k: "texto",
          text: "Com uma chamada travada, a média quase quadruplicou e o percentil nem se mexeu. Com duas em 20, o percentil acusou. Para a espera típica, use a demora do meio, a mediana: na mesma lista em ordem, a posição `ceil(0.5 * n)`. Ela dá 800 nos dois lotes. Uma conta como foi para a maioria, e o percentil 95, como foi para quem mais esperou. Existem outras definições de percentil, que calculam um ponto entre dois valores. Esta devolve sempre uma demora que aconteceu, e dá para conferir no papel.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "percentil-no-papel",
            title: "O percentil no papel",
            level: "pratica",
            prompt:
              "Estas são as 20 demoras de uma manhã, na ordem em que chegaram: 812, 640, 905, 2140, 390, 1980, 720, 655, 3050, 880, 1010, 760, 590, 930, 845, 700, 1220, 2610, 980, 610. Qual é o percentil 95, pela regra desta aula?",
            answer: 2610,
            tolerance: 0,
            unit: "ms",
            hints: [
              "São 20 valores: qual é a posição, contando a partir de 1?",
              "É a 19ª. Você não precisa ordenar tudo: basta achar as duas maiores.",
            ],
            explain:
              "0,95 vezes 20 dá 19, e a 19ª em ordem é a segunda maior: 2610. A maior, 3050, fica de fora. Com menos de 20 demoras, a posição arredonda para a última, e o percentil 95 vira a maior de todas. Por isso ele diz pouco em lote pequeno.",
          },
        },
        {
          k: "texto",
          text: "Agora junte. A pergunta da chefe parece um programa grande, e são três perguntas pequenas: quais falharam, quantas de cada motivo, qual é o percentil das demoras. Escreva uma função para cada uma. Função boa se explica numa frase curta: separa as falhas; conta por motivo; calcula o percentil. Se a explicação pede um segundo verbo, há duas funções ali dentro.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Conferir antes de juntar",
          code: `from math import ceil


def p95(demoras):
    em_ordem = sorted(demoras)
    return em_ordem[ceil(0.95 * len(em_ordem)) - 1]


print(p95([300, 100, 200]) == 300)
print(p95([800]) == 800)
print(p95([]))`,
          notes: [
            {
              from: 9,
              text: "Três valores fora de ordem: a posição é a terceira, e a resposta se sabe de cabeça.",
            },
            { from: 11, text: "Lista vazia não tem posição nenhuma para pegar." },
          ],
          output: `True
True
Traceback (most recent call last):
  File "programa.py", line 11, in <module>
    print(p95([]))
          ~~~^^^^
  File "programa.py", line 6, in p95
    return em_ordem[ceil(0.95 * len(em_ordem)) - 1]
           ~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
IndexError: list index out of range`,
        },
        {
          k: "texto",
          text: "A terceira conferência achou um caso que ninguém pensou: um lote em que nenhuma chamada trouxe a demora. Decida a resposta antes de ligar a peça às outras. `None` serve, porque diz que não há percentil, e zero diria que tudo foi instantâneo. Quando o quadro final sair estranho, você já sabe quais peças estão certas.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "o-quadro-das-versoes",
    title: "O quadro das duas versões",
    level: "desafio",
    runtime: "python",
    prompt:
      'Responda à chefe. Escreva `quadro(lote)`, que devolve um dicionário com quatro entradas:\n- `"total"`: quantas chamadas há no lote;\n- `"falhas"`: um dicionário com a contagem por motivo, sem o `fim` e sem motivo que não apareceu;\n- `"sem_ms"`: quantas chamadas vieram sem demora, porque o campo falta ou vale `None`. Demora 0 foi medida e não entra aqui;\n- `"p95"`: o percentil 95 de todas as demoras que vieram, inclusive as das falhas, na posição `ceil(0.95 * n)` da lista em ordem, contando a partir de 1. Se não veio nenhuma, `None`.\nToda chamada traz `motivo`. O lote pode vir vazio, e as demoras chegam fora de ordem. Crie as funções menores que quiser.',
    starter: `from math import ceil


def quadro(lote):
    return {"total": len(lote), "falhas": {}, "sem_ms": 0, "p95": None}


ms_v1 = [812, 640, 905, 720, 655, 880, 1010, 760, 590, 930, 845, 700, 1220, 980, 610, 790, 670]
v1 = [{"motivo": "fim", "ms": ms} for ms in ms_v1] + [
    {"motivo": "corte", "ms": 2140},
    {"motivo": "corte", "ms": 1980},
    {"motivo": "recusa", "ms": 390},
]
ms_v2 = [702, 588, 840, 660, 615, 790, 935, 710, 540, 865, 780, 655, 905, 560]
v2 = [{"motivo": "fim", "ms": ms} for ms in ms_v2] + [
    {"motivo": "corte", "ms": 5120},
    {"motivo": "corte", "ms": 4870},
    {"motivo": "recusa", "ms": 380},
    {"motivo": "recusa", "ms": 410},
    {"motivo": "ferramenta", "ms": 720},
    {"motivo": "fim"},
]
print("v1", quadro(v1))
print("v2", quadro(v2))
`,
    solution: `from math import ceil


def conta_falhas(lote):
    conta = {}
    for c in lote:
        motivo = c["motivo"]
        if motivo != "fim":
            conta[motivo] = conta.get(motivo, 0) + 1
    return conta


def p95(demoras):
    if len(demoras) == 0:
        return None
    em_ordem = sorted(demoras)
    return em_ordem[ceil(0.95 * len(em_ordem)) - 1]


def quadro(lote):
    demoras = [c["ms"] for c in lote if c.get("ms") is not None]
    return {
        "total": len(lote),
        "falhas": conta_falhas(lote),
        "sem_ms": len(lote) - len(demoras),
        "p95": p95(demoras),
    }


ms_v1 = [812, 640, 905, 720, 655, 880, 1010, 760, 590, 930, 845, 700, 1220, 980, 610, 790, 670]
v1 = [{"motivo": "fim", "ms": ms} for ms in ms_v1] + [
    {"motivo": "corte", "ms": 2140},
    {"motivo": "corte", "ms": 1980},
    {"motivo": "recusa", "ms": 390},
]
ms_v2 = [702, 588, 840, 660, 615, 790, 935, 710, 540, 865, 780, 655, 905, 560]
v2 = [{"motivo": "fim", "ms": ms} for ms in ms_v2] + [
    {"motivo": "corte", "ms": 5120},
    {"motivo": "corte", "ms": 4870},
    {"motivo": "recusa", "ms": 380},
    {"motivo": "recusa", "ms": 410},
    {"motivo": "ferramenta", "ms": 720},
    {"motivo": "fim"},
]
print("v1", quadro(v1))
print("v2", quadro(v2))
`,
    tests: [
      {
        name: "total e falhas por motivo, com um motivo inesperado",
        hint: "As falhas vêm de um `for` com `get`, sem lista de motivos escrita no programa.",
        expr: `(lambda q: (q["total"], sorted(dict(q["falhas"]).items())))(quadro([{"motivo": "fim", "ms": 500}, {"motivo": "corte", "ms": 900}, {"motivo": "manutencao", "ms": 20}, {"motivo": "corte", "ms": 700}]))`,
        expect: "(4, [('corte', 2), ('manutencao', 1)])",
      },
      {
        name: "p95 de 20 demoras fora de ordem é a 19ª",
        hint: "Ordene antes, e lembre que a lista começa em 0.",
        expr: `quadro([{"motivo": "fim", "ms": ms} for ms in [900, 100, 2000, 300, 1700, 500, 600, 700, 800, 200, 1000, 1900, 1200, 1300, 1400, 1500, 1600, 400, 1800, 1100]])["p95"]`,
        expect: "1900",
      },
      {
        name: "p95 de 52 demoras arredonda a posição para cima e conta as das falhas",
        hint: "0,95 vezes 52 dá 49,4 e vira 50. Use `ceil`, que sobe sempre, sobre as demoras de todas as chamadas.",
        expr: `quadro([{"motivo": "corte", "ms": ms} for ms in range(5200, 2600, -100)] + [{"motivo": "fim", "ms": ms} for ms in range(2600, 0, -100)])["p95"]`,
        expect: "5000",
      },
      {
        name: "chamada sem o campo ms fica fora do p95 e aparece em sem_ms",
        hint: "Tire essas chamadas antes de calcular a posição: `n` conta só as demoras que vieram.",
        expr: `(lambda q: (q["total"], q["sem_ms"], q["p95"]))(quadro([{"motivo": "fim", "ms": ms} for ms in range(100, 2100, 100)] + [{"motivo": "recusa"}] * 20))`,
        expect: "(40, 20, 1900)",
      },
      {
        name: "ms com None conta como falta",
        hint: "Peça o campo com `get` e compare com `None`.",
        expr: `(lambda q: (q["sem_ms"], q["p95"]))(quadro([{"motivo": "fim", "ms": None}, {"motivo": "fim", "ms": 300}]))`,
        expect: "(1, 300)",
      },
      {
        name: "demora 0 é uma medida",
        hint: 'O Python trata 0 como falso. Compare com `is None` em vez de escrever só `if c.get("ms")`.',
        expr: `(lambda q: (q["sem_ms"], q["p95"]))(quadro([{"motivo": "fim", "ms": 0}]))`,
        expect: "(0, 0)",
      },
      {
        name: "lote vazio não quebra",
        hint: "Sem nenhuma demora não há posição para pegar: devolva `None`.",
        expr: `(lambda q: (q["total"], dict(q["falhas"]), q["sem_ms"], q["p95"]))(quadro([]))`,
        expect: "(0, {}, 0, None)",
      },
    ],
    hints: [
      "Comece por `demoras`, a lista só com as que vieram. Dela saem `sem_ms` e o percentil.",
      '`demoras = [c["ms"] for c in lote if c.get("ms") is not None]`, e `sem_ms` é `len(lote) - len(demoras)`.',
      "Faça uma função `p95(demoras)` que primeiro devolve `None` para lista vazia e depois ordena e pega a posição menos 1.",
    ],
    explain:
      "O quadro responde o que o painel não respondia. A `v2` responde rápido na maior parte do tempo, e por isso quem testou gostou. Mas foi de 3 para 5 falhas em 20, uma delas por `ferramenta`, um pedido estranho num sistema que não oferece ferramenta nenhuma. E o percentil 95 subiu de 1.980 para 5.120 milissegundos. Uma chamada nem trouxe a demora; com 19 medidas, o percentil 95 é a maior de todas, então olhe também o segundo corte, de 4.870. Vinte chamadas são pouco para condenar uma versão; já bastam para olhar os dois cortes lentos hoje, em vez de esperar a reclamação.",
  },
  recap: [
    'Número entre aspas é texto: `"38" * 2` dá `3838` sem avisar. Converta com `int` na chegada.',
    "Uma chamada é um dicionário e um lote é uma lista deles. A posição começa em zero.",
    "O recuo diz o que se repete. Contador começa antes do `for`, e `return` fica depois dele.",
    "`conta[m] = conta.get(m, 0) + 1` conta por grupo e aceita o motivo que ninguém previu.",
    "Leia o erro pela última linha: ela traz o tipo e o valor que faltou.",
    "Percentil 95: ordene, pegue a posição `ceil(0.95 * n)` e diga quantas chamadas ficaram fora da conta.",
  ],
};
