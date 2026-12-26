import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-como-llms-funcionam",
  opening:
    "Você e a sua irmã fazem o mesmo pedido ao mesmo assistente, letra por letra: um nome para a padaria da família. No celular dela aparece `Forno da Praça`. No seu, `Forno da Lua`. Ninguém mudou nada entre um envio e outro. De onde veio a lua?",
  goal: "No fim você acompanha um pedido do texto até a resposta, controla quanto ela varia, calcula se um documento cabe na janela e, diante de uma falha, diz qual parte do mecanismo consertar.",
  chapters: [
    {
      id: "o-texto-vira-pedacos",
      title: "O texto vira pedaços",
      covers: ["ia-como-llms-funcionam--tokens"],
      blocks: [
        {
          k: "texto",
          text: "LLM é a sigla em inglês de modelo de linguagem grande, o tipo de modelo por trás dos assistentes de texto. Antes de qualquer cálculo, um programa chamado tokenizador corta o seu pedido em tokens e troca cada um por um número. Token pode ser uma palavra, um pedaço dela, um espaço ou um sinal. O modelo só recebe os números.",
        },
        {
          k: "tabela",
          caption:
            "Cortes reais, medidos para esta aula em três tokenizadores públicos: dois da OpenAI e o do modelo aberto Qwen3. Nestas palavras, os três concordam.",
          head: ["Texto", "Como chega", "Tokens"],
          rows: [
            ["arara", "ar + ara", "2"],
            ["morango", "mor + ango", "2"],
            ["jabuticabeira", "jab + ut + ic + abe + ira", "5"],
            ["horas, depois de um espaço", "um pedaço só", "1"],
          ],
        },
        {
          k: "texto",
          text: "Agora uma falha famosa faz sentido. Pergunte quantas letras `a` há em `arara` e o modelo precisa responder sobre algo que não viu: chegaram dois números, e as letras ficaram para trás. Muitas vezes ele acerta, porque aprendeu coisas sobre a palavra. Pedir que ele soletre antes ajuda, porque cada letra vira um token à vista.",
        },
        {
          k: "texto",
          text: "Quem decide os cortes é a estatística. O tokenizador é montado a partir de muito texto, e os pedaços que mais se repetem ganham número próprio. Refaça essa decisão num tokenizador de brinquedo. O programa está pronto, e você só mexe na primeira linha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedaco-que-rende",
            kind: "codigo",
            runtime: "python",
            level: "aquecimento",
            title: "O pedaço que rende mais",
            prompt:
              "Sem nenhum pedaço conhecido, a frase custa 31 tokens, um por caractere. Você pode ensinar um único pedaço, com no máximo três letras. Escreva entre as aspas aquele que baixa a frase para 23 tokens ou menos. Rode quantas vezes quiser.",
            starter: `pedaco = "re"

# daqui para baixo está pronto
frase = "padeiro padaria padoca compadre"


def quebra(texto):
    tokens = []
    while texto:
        tamanho = len(pedaco) if pedaco and texto.startswith(pedaco) else 1
        tokens.append(texto[:tamanho])
        texto = texto[tamanho:]
    return tokens


print("|".join(quebra(frase)))
print(len(quebra(frase)), "tokens")
`,
            solution: `pedaco = "pad"

# daqui para baixo está pronto
frase = "padeiro padaria padoca compadre"


def quebra(texto):
    tokens = []
    while texto:
        tamanho = len(pedaco) if pedaco and texto.startswith(pedaco) else 1
        tokens.append(texto[:tamanho])
        texto = texto[tamanho:]
    return tokens


print("|".join(quebra(frase)))
print(len(quebra(frase)), "tokens")
`,
            tests: [
              {
                name: "o pedaço tem no máximo três letras",
                hint: "Um pedaço comprido só serve para uma palavra. Procure um curto.",
                expr: "0 < len(pedaco) <= 3",
                expect: "True",
              },
              {
                name: "a frase original cabe em 23 tokens ou menos",
                hint: "Conte quantas vezes o seu pedaço aparece na frase. Cada vez economiza o tamanho dele menos um.",
                expr: 'len(quebra("padeiro padaria padoca compadre")) <= 23',
                expect: "True",
              },
              {
                name: "uma palavra que não estava na frase também fica mais barata",
                hint: "Um bom pedaço serve para palavras parentes, como padrinho.",
                expr: 'len(quebra("padrinho")) < len("padrinho")',
                expect: "True",
              },
            ],
            hints: [
              "O que as quatro palavras têm em comum?",
              "Ele aparece quatro vezes, uma delas no meio de `compadre`.",
              '`pedaco = "pad"`.',
            ],
            explain:
              "Repetição quatro vezes, com duas letras de economia em cada uma: 31 menos 8. Os tokenizadores de verdade fazem isso milhares de vezes, sobre textos em que o inglês costuma pesar mais. Por isso uma palavra rara, ou uma palavra comum só em português, sai em mais pedaços.",
          },
        },
        {
          k: "texto",
          text: "Isso tem preço, porque a API cobra e limita por token. Veja o mesmo aviso de prédio em dois idiomas, medido nos três tokenizadores da tabela.",
        },
        {
          k: "comparacao",
          left: {
            title: "Em português",
            verdict: "neutro",
            text: "46 palavras. Deu 63 tokens em um dos tokenizadores, 76 em outro e 79 no terceiro.",
            code: {
              lang: "texto",
              code: "A água do prédio será desligada na quinta-feira, das nove da manhã às três da tarde, para a limpeza da caixa. Encha um balde na véspera e feche as torneiras antes de sair de casa. Se o serviço terminar mais cedo, o porteiro avisa pelo interfone.",
            },
          },
          right: {
            title: "Em inglês",
            verdict: "neutro",
            text: "49 palavras. Deu 58 tokens nos três.",
            code: {
              lang: "texto",
              code: "The building's water will be shut off on Thursday, from nine in the morning to three in the afternoon, to clean the tank. Fill a bucket the day before and close the taps before leaving home. If the work finishes early, the doorman will let you know by intercom.",
            },
          },
        },
        {
          k: "texto",
          text: "Neste aviso, o português saiu a 1,4 ou 1,7 token por palavra, conforme o tokenizador. Não leve o número para todo modelo. A documentação do Claude informa cerca de 555 mil palavras por milhão de tokens no tokenizador atual, perto de 1,8 por palavra, sem dizer em que idioma. Para uma conta séria, quem programa usa a contagem de tokens da própria API.",
        },
      ],
    },
    {
      id: "uma-palavra-por-vez",
      title: "Uma palavra por vez",
      covers: ["ia-como-llms-funcionam--proximo-token"],
      blocks: [
        {
          k: "texto",
          text: "Complete: `bom dia, tudo`. Você já completou. O modelo faz só isso, o tempo todo. Recebe os tokens, calcula uma chance para cada token que poderia vir em seguida, escolhe um, acrescenta ao texto e recomeça com o texto maior. A resposta inteira nasce dessa volta repetida.",
        },
        {
          k: "diagrama",
          caption: "A volta que gera cada token. Um texto de 300 tokens passa por aqui 300 vezes.",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Ler", text: "Todos os tokens que há até agora." },
              { label: "Calcular", text: "Uma chance para cada próximo token possível." },
              { label: "Escolher", text: "Um deles." },
              { label: "Acrescentar", text: "O escolhido vira parte do texto lido." },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-volta-na-mao",
            kind: "prever",
            level: "aquecimento",
            title: "A volta, na mão",
            prompt:
              "Este gerador conhece só um próximo para cada palavra e trata palavra como token. Ele repete a volta até o texto ter a quantidade pedida. Escreva as duas linhas que aparecem.",
            lang: "python",
            code: 'proxima = {\n    "o": "café",\n    "café": "da",\n    "da": "praça",\n    "praça": "abre",\n    "abre": "cedo",\n}\n\n\ndef gera(comeco, quantas):\n    texto = [comeco]\n    while len(texto) < quantas:\n        ultima = texto[-1]\n        texto.append(proxima[ultima])\n    return " ".join(texto)\n\n\nprint(gera("o", 4))\nprint(gera("praça", 3))',
            accept: ["o café da praça\npraça abre cedo"],
            hints: [
              "Comece com `o`. Procure o que vem depois dele, escreva, e procure o que vem depois do que você escreveu.",
              "O número conta as palavras do texto inteiro, com a primeira incluída.",
            ],
            explain:
              "Repare no que não está no código: nenhuma lista de cafés, de praças ou de horários. Num LLM também não há um banco de fatos sendo consultado. O que ele sabe está misturado nos pesos, na forma de `depois disto costuma vir aquilo`. Fato e invenção saem pela mesma porta.",
          },
        },
        {
          k: "texto",
          text: "É por causa dessa volta que a resposta aparece aos poucos na tela: você está vendo o texto ser escrito. Também é por causa dela que uma resposta longa demora mais e gasta mais. O tamanho da pergunta pesa menos na espera do que o tamanho do que você pediu para escrever.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Cada palavra escrita vira leitura",
          text: "O modelo não volta para apagar. Se a terceira frase traz um nome errado, a quarta é escrita com esse nome à vista, e tende a combinar com ele. Por isso um erro no começo de uma resposta longa contamina o resto, e recomeçar costuma sair melhor que remendar.",
        },
      ],
    },
    {
      id: "de-onde-veio-a-lua",
      title: "De onde veio a lua",
      covers: ["ia-como-llms-funcionam--amostragem-e-temperatura"],
      blocks: [
        {
          k: "texto",
          text: "Faltou dizer como ele escolhe. Depois de `Forno da`, o modelo tem uma lista de candidatas com chances diferentes. Se pegasse sempre a maior, você e a sua irmã leriam o mesmo nome para sempre. O que ele faz é sortear, dando mais bilhetes a quem tem mais chance. `Praça` sai quase sempre. De vez em quando, sai `Lua`.",
        },
        {
          k: "texto",
          text: "Três controles mexem nesse sorteio. A temperatura baixa concentra os bilhetes na favorita, e a alta os espalha. O `top-k` deixa no sorteio só as k candidatas mais prováveis. O `top-p` fica com o menor grupo de candidatas, da mais provável para a menos, cujas chances somadas alcançam p. Veja a temperatura agir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-termostato-do-sorteio",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O termostato do sorteio",
            prompt:
              "Os pontos das quatro candidatas foram inventados. O programa transforma pontos em chances. Ache duas temperaturas, maiores que zero e escritas com ponto, como 0.5, uma para cada trabalho:\n- `fria`, para tirar um dado de uma nota: `Praça` passa de 95%;\n- `quente`, para ideias de nome: `Lua` passa de 10%.",
            starter: `fria = 1.0
quente = 1.0

# daqui para baixo está pronto
from math import exp

pontos = {"Praça": 4, "Vila": 3, "Vovó": 2, "Lua": 1}


def chances(temperatura):
    bilhetes = {p: exp((n - 4) / temperatura) for p, n in pontos.items()}
    total = sum(bilhetes.values())
    return {p: 100 * b / total for p, b in bilhetes.items()}


for nome, t in [("fria", fria), ("quente", quente)]:
    print(nome, t)
    for palavra, chance in chances(t).items():
        print("  Forno da", palavra, round(chance, 1), "%")
`,
            solution: `fria = 0.3
quente = 2.0

# daqui para baixo está pronto
from math import exp

pontos = {"Praça": 4, "Vila": 3, "Vovó": 2, "Lua": 1}


def chances(temperatura):
    bilhetes = {p: exp((n - 4) / temperatura) for p, n in pontos.items()}
    total = sum(bilhetes.values())
    return {p: 100 * b / total for p, b in bilhetes.items()}


for nome, t in [("fria", fria), ("quente", quente)]:
    print(nome, t)
    for palavra, chance in chances(t).items():
        print("  Forno da", palavra, round(chance, 1), "%")
`,
            tests: [
              {
                name: "com a fria, Praça passa de 95%",
                hint: "Em 1.0 ela tem 64.4%. Para concentrar os bilhetes, a temperatura sobe ou desce?",
                expr: 'fria > 0 and chances(fria)["Praça"] > 95',
                expect: "True",
              },
              {
                name: "com a quente, Lua passa de 10%",
                hint: "Em 1.0 ela tem 3.2%. Para espalhar os bilhetes, vá para o outro lado.",
                expr: 'quente > 0 and chances(quente)["Lua"] > 10',
                expect: "True",
              },
              {
                name: "os pontos das candidatas não mudaram",
                hint: "Mexa só nas duas primeiras linhas. No modelo de verdade, você não edita os pontos.",
                expr: 'pontos == {"Praça": 4, "Vila": 3, "Vovó": 2, "Lua": 1}',
                expect: "True",
              },
            ],
            hints: [
              "Teste 0.5 e 2.0 e veja para que lado cada chance anda.",
              "Com 0.5, a `Praça` chega a 86.5%. Falta esfriar mais um pouco.",
              "`fria = 0.3` e `quente = 2.0` passam. Outros valores também.",
            ],
            explain:
              "Com 0.3, a `Praça` fica com 96.4% e as respostas quase não variam. Com 2.0, a `Lua` sai uma vez em dez. A ordem das candidatas é a mesma nas duas: a temperatura não ensina nada novo ao modelo, só decide quanto risco o sorteio aceita.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-fica-no-sorteio",
            kind: "numero",
            level: "pratica",
            title: "Quem fica no sorteio?",
            prompt:
              "Depois de `quero um`, as chances são: pão 50%, bolo 25%, café 15%, sonho 7% e parafuso 3%. Com `top-p` de 0,8, ou 80%, quantas candidatas continuam no sorteio?",
            answer: 3,
            tolerance: 0,
            unit: "candidatas",
            hints: [
              "Some da maior para a menor e pare assim que a soma alcançar 80%.",
              "Pão e bolo somam 75%. Ainda falta.",
            ],
            explain:
              "Pão, bolo e café somam 90%, a primeira soma que alcança 80. O parafuso sai do sorteio, e era essa a intenção: cortar o absurdo raro sem proibir a variação. Com `top-k` de 3, o resultado aqui seria igual, mas ele deixaria três candidatas mesmo quando a primeira tivesse 99%.",
          },
        },
        {
          k: "texto",
          text: "No aplicativo de chat você quase nunca vê esses botões, e ainda assim controla boa parte da variação pelo pedido. `Sugira um nome` deixa a escolha aberta, e o sorteio decide. `Copie o CNPJ que está na segunda linha da nota` quase não deixa: uma candidata fica com quase todos os bilhetes. Diga o formato, dê a fonte e mostre um exemplo, e as respostas se aproximam. Se você quer ideias, faça o contrário e peça dez de uma vez.",
        },
        {
          k: "texto",
          text: "Você encontra esses controles em modelos abertos e em vários fornecedores. Na versão `2026-10-21` da API do Claude, um pedido com temperatura, `top-p` ou `top-k` volta com erro em qualquer modelo. O ajuste que ficou nela é o esforço, que muda quanto o modelo trabalha na resposta e não mexe no sorteio. Mesmo onde a temperatura existe, zero não garante resposta idêntica, avisa a documentação da Anthropic. Se você precisa do mesmo resultado sempre, use uma regra ou um programa.",
        },
      ],
    },
    {
      id: "que-palavra-importa",
      title: "Que palavra importa agora?",
      covers: [
        "ia-como-llms-funcionam--embeddings-de-tokens",
        "ia-como-llms-funcionam--atencao-e-transformer",
      ],
      blocks: [
        {
          k: "texto",
          text: "Falta a parte mais difícil: de onde saem as chances. Uma ideia ingênua é olhar as últimas palavras e contar o que veio depois delas nos textos conhecidos. Vale a pena ver essa ideia falhar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ate-onde-olhar",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Até onde olhar para trás",
            prompt:
              "O modelo de brinquedo olha as últimas palavras do começo da frase e responde com o que mais veio depois delas. Olhando uma só, ele acha que tudo abre às 8. Aumente `olha` até as quatro respostas baterem com as frases e pare no menor valor que resolve.",
            starter: `olha = 1  # quantas palavras ele enxerga para trás

# daqui para baixo está pronto
frases = [
    "a padaria abre às 7",
    "a farmácia abre às 8",
    "o mercado abre às 8",
    "a feira abre às 5",
]


def completa(comeco):
    fim = comeco.split()[-olha:]
    votos = {}
    for frase in frases:
        palavras = frase.split()
        for i in range(len(palavras) - len(fim)):
            if palavras[i : i + len(fim)] == fim:
                seguinte = palavras[i + len(fim)]
                votos[seguinte] = votos.get(seguinte, 0) + 1
    return max(votos, key=votos.get)


for frase in frases:
    comeco = frase.rsplit(" ", 1)[0]
    print(comeco, "->", completa(comeco))
`,
            solution: `olha = 3  # quantas palavras ele enxerga para trás

# daqui para baixo está pronto
frases = [
    "a padaria abre às 7",
    "a farmácia abre às 8",
    "o mercado abre às 8",
    "a feira abre às 5",
]


def completa(comeco):
    fim = comeco.split()[-olha:]
    votos = {}
    for frase in frases:
        palavras = frase.split()
        for i in range(len(palavras) - len(fim)):
            if palavras[i : i + len(fim)] == fim:
                seguinte = palavras[i + len(fim)]
                votos[seguinte] = votos.get(seguinte, 0) + 1
    return max(votos, key=votos.get)


for frase in frases:
    comeco = frase.rsplit(" ", 1)[0]
    print(comeco, "->", completa(comeco))
`,
            tests: [
              {
                name: "a padaria abre às 7",
                hint: "Quantas palavras para trás está `padaria`, contando a partir do fim de `a padaria abre às`?",
                expr: 'completa("a padaria abre às")',
                expect: "'7'",
              },
              {
                name: "a feira abre às 5",
                hint: "Enquanto ele não enxerga o nome do lugar, responde o horário mais comum.",
                expr: 'completa("a feira abre às")',
                expect: "'5'",
              },
              {
                name: "e ele olha só o necessário",
                hint: "Volte um passo. Se ainda acerta as quatro, o valor menor basta.",
                expr: "olha",
                expect: "3",
              },
            ],
            hints: [
              "Teste 2 e leia as quatro linhas da saída.",
              "Em `a padaria abre às`, a palavra que decide é a terceira a partir do fim.",
            ],
            explain:
              "Com `olha = 1`, a resposta mais comum ganha da verdadeira: a padaria e a feira perdem o horário delas para o 8. Aqui três palavras bastaram. Num contrato, a palavra que decide pode estar três mil palavras antes, e nenhuma quantidade fixa serve.",
          },
        },
        {
          k: "texto",
          text: "A saída usada pelos LLMs tem duas partes. Primeiro, cada token vira uma lista de números, um vetor, que representa como ele costuma ser usado. Depois vem a atenção: para cada token, o modelo calcula quanto cada um dos anteriores importa e mistura os números deles nessa proporção. Ninguém fixa a distância. O peso vai para quem interessa, perto ou longe.",
        },
        {
          k: "texto",
          text: "`Banco` é o exemplo clássico. Sozinho, serve para sentar e para guardar dinheiro. Imagine que a segunda posição do vetor meça o quanto a palavra fala de dinheiro, de 0 a 100 pontos. Na vida real são centenas ou milhares de posições, e nenhuma tem nome. Faça a mistura uma vez, com números inventados.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-banco-muda-de-assunto",
            kind: "numero",
            level: "pratica",
            title: "O banco muda de assunto",
            prompt:
              "Em `abri conta no banco`, a atenção de `banco` se divide assim: 60% em `conta`, 30% nele mesmo, 10% em `abri` e nada em `no`. Os pontos de dinheiro de cada palavra são: `conta` 90, `banco` 50, `abri` 50. Multiplique os pontos pelo peso e some. Quantos pontos de dinheiro o `banco` tem depois da mistura?",
            answer: 74,
            tolerance: 0,
            unit: "pontos",
            hints: ["Para `conta`, a parcela é 0,6 vezes 90.", "As três parcelas são 54, 15 e 5."],
            explain:
              "De 50 para 74: `conta` puxou `banco` para o lado do dinheiro. Em `sentei no banco`, o verbo puxaria para o outro. O modelo repete essa mistura em muitas camadas, e aprendeu sozinho, no treino, a calcular os pesos que você recebeu prontos.",
          },
        },
        {
          k: "texto",
          text: "A posição também entra nos números, porque a ordem muda tudo: `o cachorro mordeu o carteiro` e `o carteiro mordeu o cachorro` têm os mesmos tokens. E a atenção tem um custo. Cada token novo precisa ser comparado com todos os que vieram antes, então um texto muito maior dá muito mais trabalho para ler. Guarde isso para quando pensar em anexar tudo por garantia.",
        },
        {
          k: "texto",
          text: "Essa arquitetura se chama Transformer e saiu num artigo de 2017 de título provocador: Attention Is All You Need, algo como `atenção é tudo de que você precisa`. A ideia de dar mais ou menos peso a cada palavra continua na base dos LLMs de hoje.",
        },
      ],
    },
    {
      id: "o-que-cabe",
      title: "O que cabe na janela",
      covers: ["ia-como-llms-funcionam--janela-de-contexto"],
      blocks: [
        {
          k: "texto",
          text: "A atenção só alcança o que está na janela de contexto. Entram nela as instruções do aplicativo, a conversa até aqui, os arquivos, o resultado de cada busca e a própria resposta, enquanto é escrita. O que ficou fora não existe para o modelo. Ele não se lembra vagamente: não recebeu.",
        },
        {
          k: "texto",
          text: "O tamanho se mede em tokens, e página engana. Em dezembro de 2026, a documentação do Claude informa 1 milhão de tokens para a maioria dos modelos e 200 mil para outros. Muda com frequência, então confira a página do seu. A conta é que não muda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-paginas-cabem",
            kind: "numero",
            level: "pratica",
            title: "O processo de 380 páginas",
            prompt:
              "Você quer anexar um processo de 380 páginas a um modelo com janela de 200.000 tokens. Cada página tem 500 palavras, e o português dele sai a 1,6 token por palavra. Reserve 8.000 tokens para o pedido e a resposta. Quantas páginas inteiras cabem?",
            answer: 240,
            tolerance: 0,
            unit: "páginas",
            hints: [
              "Descubra primeiro quantos tokens tem uma página.",
              "São 800 tokens por página e 192.000 livres.",
            ],
            explain:
              "Cabem 240, e faltam 140. O processo inteiro pediria 304.000 tokens. Dependendo do aplicativo, o resto volta como erro ou some sem aviso, e aí a resposta sai de um processo pela metade. E caber não é o mesmo que ser bem lido: conforme o texto cresce, cai a precisão para achar um detalhe. A fase 1 trata de escolher o que entra.",
          },
        },
        {
          k: "pense",
          question:
            "Você passou a tarde numa conversa só. Às 18h o assistente esquece uma regra que você deu às 14h e seguiu direitinho até as 17h. O que pode ter acontecido?",
          answer:
            "A janela encheu. A API recusa um pedido que não cabe, mas um aplicativo de chat costuma dar um jeito sozinho: descarta as mensagens mais antigas ou troca o começo por um resumo. A sua regra das 14h pode ter saído inteira ou virado meia frase. Repita a regra, ou abra uma conversa nova com ela no topo.",
        },
      ],
    },
    {
      id: "duas-escolas",
      title: "Duas escolas e uma formatura",
      covers: [
        "ia-como-llms-funcionam--pre-treino-e-pos-treino",
        "ia-como-llms-funcionam--corte-de-conhecimento",
      ],
      blocks: [
        {
          k: "texto",
          text: "No pré-treino, o modelo passa por uma quantidade enorme de texto tentando prever o próximo token. Sai de lá sabendo muito e conversando mal. Pergunte `qual é a capital do Peru?` e ele pode continuar com `qual é a capital do Chile?`, porque listas de perguntas também existem nos textos. No pós-treino ele vê exemplos de pedidos bem atendidos. Depois recebe comparações: entre duas respostas, qual pessoas, ou outro modelo, preferiram. Ali ele aprende a ajudar, a seguir formato e a recusar o que é perigoso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-texto-ao-assistente",
            kind: "ordenar",
            level: "pratica",
            title: "Do texto cru ao assistente",
            prompt: "Ponha em ordem a formação de um assistente, do material bruto ao aplicativo.",
            items: [
              "Montar o tokenizador e cortar os textos em tokens",
              "Ajustar os pesos até prever bem o próximo token",
              "Mostrar pedidos acompanhados de boas respostas",
              "Pedir várias respostas ao modelo e reforçar as preferidas",
              "Congelar os pesos e publicar essa versão",
              "Ligar busca e memória em volta, no aplicativo",
            ],
            hints: [
              "O modelo só lê tokens, então eles vêm antes de tudo.",
              "Para comparar respostas, ele já precisa saber responder. Para usar no aplicativo, já precisa estar publicado.",
            ],
            explain:
              "Os preferidos do quarto passo explicam um defeito que você verá na próxima aula: gente prefere resposta agradável, e o modelo aprende a agradar. O congelamento explica o resto deste capítulo.",
          },
        },
        {
          k: "texto",
          text: "Pesos congelados têm data. É o corte de conhecimento: o que aconteceu depois dele o modelo só conhece se chegar pela janela, por busca, documento ou ferramenta. Perto do corte a memória é rala, porque pouca gente tinha escrito sobre aqueles meses. E o pior é que ele nem sempre percebe que está desatualizado: responde sobre o preço de hoje com o preço de quando estudou.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Onde descobrir a data de corte",
          text: "Na página do modelo, no site do fornecedor. A do Claude traz duas datas: até quando o conhecimento é confiável e até quando havia algum dado de treino. Perguntar ao próprio modelo não resolve, porque ele responde sobre si com o mesmo mecanismo com que responde sobre o resto, e os textos que leu falavam de modelos anteriores.",
        },
        {
          k: "pense",
          question:
            "Você pergunta por um prazo que o governo mudou na semana passada. A IA responde o prazo antigo, com segurança. Você escreve `tem certeza?` e ela confirma. Que parte do mecanismo você ainda não tocou?",
          answer:
            "A janela. A pergunta repetida não trouxe nenhum token novo sobre a mudança, então as chances continuaram apontando para o prazo antigo. Cole o texto oficial, ou ligue a busca, e pergunte de novo. A resposta muda porque agora a informação está ao alcance da atenção.",
        },
      ],
    },
    {
      id: "pensar-antes",
      title: "Quando pensar mais resolve",
      covers: ["ia-como-llms-funcionam--modelos-que-raciocinam"],
      blocks: [
        {
          k: "texto",
          text: "Se cada token escrito entra na leitura do seguinte, um rascunho ajuda. É o que fazem os modelos que raciocinam: antes da resposta, geram um texto de trabalho, em inglês chamado thinking, em que quebram o problema, testam um caminho e voltam atrás. Esse rascunho gasta tokens, tempo e espaço na janela, mesmo quando a tela não o mostra.",
        },
        {
          k: "texto",
          text: "Ajuda em conta de vários passos, lógica, código e planejamento. Não ajuda quando o que falta é informação. Pensar mais sobre um prazo que ele nunca viu só produz um palpite mais bem defendido. Antes de insistir, pergunte: ele tinha o dado e errou o caminho, ou nem tinha o dado?",
        },
        {
          k: "texto",
          text: "Alguns aplicativos deixam escolher o nível. Suba quando a tarefa tem muitas condições que dependem umas das outras e você já viu a resposta sair rasa. Para passar um texto a limpo ou achar um telefone numa lista, o rascunho longo só faz você esperar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-peca-consertar",
            kind: "associar",
            level: "pratica",
            title: "Que peça consertar?",
            prompt: "Cinco falhas da mesma semana. Ligue cada uma ao conserto que ataca a causa.",
            pairs: [
              {
                left: "Informou o preço que valia antes do reajuste de ontem",
                right: "Colar a tabela nova: ele não tinha o dado",
              },
              {
                left: "Montou uma escala que viola uma das oito regras que você listou",
                right: "Aumentar o esforço de raciocínio: estava tudo ali",
              },
              {
                left: "Disse que `jabuticabeira` tem doze letras",
                right: "Pedir que soletre, ou contar com um programa",
              },
              {
                left: "Ignorou o combinado que você fez centenas de mensagens atrás",
                right: "Repetir a informação: ela pode ter saído da janela",
              },
              {
                left: "Sugeriu outro nome para a padaria na segunda tentativa",
                right: "Nada: o sorteio fez o seu trabalho",
              },
            ],
            hints: [
              "Separe as que têm falta de informação das que têm a informação e erram.",
              "Preço e combinado antigo são falta de dado, por motivos diferentes: um nunca entrou, o outro pode ter saído.",
            ],
            explain:
              "Quem não conhece o mecanismo responde às cinco do mesmo jeito: reclama e pede de novo. A palavra `jabuticabeira` tem treze letras, e nos tokenizadores do começo da aula ela chega em cinco pedaços. A escala é o único caso em que pensar mais resolve.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "acerte-sem-retreinar",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Acerte sem retreinar",
    prompt:
      "O modelo de brinquedo foi treinado quando a padaria abria às 7. O horário mudou, e este aviso chegou: `Prezados clientes, o verão chegou e trouxe novidades. A partir de segunda a padaria abre às 8. Aos domingos nada muda. Esperamos vocês com pão quente e café passado na hora.` Faça-o responder 8 com mais de 95% de chance, mexendo só nas duas primeiras linhas:\n- em `contexto`, cole o que importa do aviso;\n- a pergunta já ocupa 4 das 14 palavras da janela, então o contexto tem de caber em 10. Se passar, o começo dele cai fora;\n- em `temperatura`, ache um valor maior que zero que deixe o sorteio firme. Escreva com ponto: 0.5, e não 0,5.",
    starter: `contexto = ""
temperatura = 1.0

# daqui para baixo está pronto
import random

treino = "a padaria abre às 7 " * 6 + "a farmácia abre às 9 " * 6
pergunta = "a padaria abre às"
JANELA = 14


def limpa(texto):
    return texto.lower().replace(".", " ").replace(",", " ").split()


def votos(palavras, valor, fim):
    achados = {}
    for i in range(len(palavras) - len(fim)):
        if palavras[i : i + len(fim)] == fim:
            seguinte = palavras[i + len(fim)]
            achados[seguinte] = achados.get(seguinte, 0) + valor
    return achados


def chances():
    janela = (limpa(contexto) + pergunta.split())[-JANELA:]
    fim = janela[-3:]
    soma = votos(treino.split(), 1, fim)
    # o que está na janela pesa mais que a lembrança do treino
    for palavra, v in votos(janela, 12, fim).items():
        soma[palavra] = soma.get(palavra, 0) + v
    maior = max(soma.values())
    bilhetes = {p: (v / maior) ** (1 / temperatura) for p, v in soma.items()}
    total = sum(bilhetes.values())
    return {p: 100 * b / total for p, b in bilhetes.items()}


print("palavras na janela:", len(limpa(contexto)) + 4, "de", JANELA)
sorteio = random.Random(1)
for palavra, chance in chances().items():
    print(palavra, round(chance, 1), "%")
print("dez respostas:", *sorteio.choices(list(chances()), list(chances().values()), k=10))
`,
    solution: `contexto = "A partir de segunda a padaria abre às 8."
temperatura = 0.2

# daqui para baixo está pronto
import random

treino = "a padaria abre às 7 " * 6 + "a farmácia abre às 9 " * 6
pergunta = "a padaria abre às"
JANELA = 14


def limpa(texto):
    return texto.lower().replace(".", " ").replace(",", " ").split()


def votos(palavras, valor, fim):
    achados = {}
    for i in range(len(palavras) - len(fim)):
        if palavras[i : i + len(fim)] == fim:
            seguinte = palavras[i + len(fim)]
            achados[seguinte] = achados.get(seguinte, 0) + valor
    return achados


def chances():
    janela = (limpa(contexto) + pergunta.split())[-JANELA:]
    fim = janela[-3:]
    soma = votos(treino.split(), 1, fim)
    # o que está na janela pesa mais que a lembrança do treino
    for palavra, v in votos(janela, 12, fim).items():
        soma[palavra] = soma.get(palavra, 0) + v
    maior = max(soma.values())
    bilhetes = {p: (v / maior) ** (1 / temperatura) for p, v in soma.items()}
    total = sum(bilhetes.values())
    return {p: 100 * b / total for p, b in bilhetes.items()}


print("palavras na janela:", len(limpa(contexto)) + 4, "de", JANELA)
sorteio = random.Random(1)
for palavra, chance in chances().items():
    print(palavra, round(chance, 1), "%")
print("dez respostas:", *sorteio.choices(list(chances()), list(chances().values()), k=10))
`,
    tests: [
      {
        name: "o horário novo chegou à janela",
        hint: "Se o 8 nem aparece na saída, o trecho não foi colado ou caiu fora da janela.",
        expr: '"8" in chances()',
        expect: "True",
      },
      {
        name: "o contexto cabe em 10 palavras",
        hint: "A saída mostra quantas palavras há na janela. Que frase do aviso responde à pergunta, sozinha?",
        expr: "len(limpa(contexto)) + 4 <= 14",
        expect: "True",
      },
      {
        name: "a resposta 8 tem mais de 95% de chance",
        hint: "Com o trecho certo e temperatura 1.0, ela tem 66.7%. O resto do trabalho é do sorteio.",
        expr: 'temperatura > 0 and chances().get("8", 0) > 95',
        expect: "True",
      },
      {
        name: "o treino continua o mesmo",
        hint: "Quem usa um assistente não edita os pesos. Desfaça a mudança no `treino`.",
        expr: 'treino == "a padaria abre às 7 " * 6 + "a farmácia abre às 9 " * 6 and pergunta == "a padaria abre às" and JANELA == 14',
        expect: "True",
      },
    ],
    hints: [
      "Rode sem mudar nada: 7 com 100%. Baixar a temperatura não ajuda quem nunca viu o 8.",
      "Cole só `A partir de segunda a padaria abre às 8.` e rode. Depois mexa na temperatura.",
      "Com esse trecho, `temperatura = 0.2` leva a resposta certa a 97%.",
    ],
    explain:
      "Duas peças, duas causas. Sem o trecho na janela, nenhuma temperatura acha o 8. Com o trecho e o sorteio aberto, uma em cada três respostas ainda sai com o horário velho. O brinquedo exagera: um LLM não tem um peso fixo para `o que está na janela`, ele aprendeu a dar atenção ao que serve. E o aviso colado inteiro empurraria a frase certa para fora. Escolher o trecho fez parte do acerto.",
  },
  recap: [
    "O texto chega cortado em tokens. Limite e cobrança são em tokens, e o português costuma gastar mais.",
    "A resposta sai um token por vez: calcular chances, escolher um, acrescentar, repetir. Fato e invenção usam o mesmo caminho.",
    "Há sorteio na escolha. Por isso o mesmo pedido dá respostas diferentes.",
    "A atenção pesa os tokens anteriores da janela. O que está fora dela não existe para o modelo.",
    "Os pesos têm data de corte. O que é recente entra por documento, busca ou ferramenta.",
    "Faltou dado? Leve a fonte. Tinha o dado e errou o caminho? Aumente o esforço.",
  ],
};
