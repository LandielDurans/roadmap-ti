import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-panorama-da-ia",
  opening:
    "Um vendedor entra na sua sorveteria com uma proposta de uma página. Tem IA que aplica o desconto do combo, IA que calcula quantos litros produzir amanhã e IA que responde os clientes. A mesma palavra três vezes, uma mensalidade só. Uma dessas três coisas você resolve hoje à noite, de graça, numa linha de planilha. Qual?",
  goal: "No fim você separa o que é regra, o que é modelo treinado com exemplos e o que é IA generativa, treina um modelo minúsculo, descobre se ele aprendeu ou decorou e refaz a proposta do vendedor com o nome certo em cada linha.",
  chapters: [
    {
      id: "uma-palavra-tres-coisas",
      title: "Uma palavra, três coisas",
      covers: ["ia-panorama-da-ia--ia-ml-dl-e-generativa"],
      blocks: [
        {
          k: "texto",
          text: "O desconto é uma conta: acima de 60 reais, tira 10%. A previsão de litros é um padrão escondido em anos de vendas, que ninguém escreveu. A resposta ao cliente é um texto que ainda não existe. São três problemas de natureza diferente, e `inteligência artificial` cobre os três porque é a palavra mais larga do assunto: qualquer sistema que faz tarefas que associamos à inteligência, inclusive um programa de xadrez cheio de regras escritas por gente.",
        },
        {
          k: "texto",
          text: "Dentro dela há círculos menores. Em machine learning, aprendizado de máquina, ninguém escreve a regra: o programa a extrai de dados. Em deep learning, esse aprendizado acontece numa rede neural com muitas camadas, em que cada uma trabalha sobre o que a anterior produziu. É o que funciona bem com foto, som e texto. A IA generativa usa redes assim para produzir algo novo: uma frase, uma imagem, um trecho de código.",
        },
        {
          k: "diagrama",
          caption:
            "Cada linha cabe dentro da de cima. A IA generativa que você usa hoje é feita com redes profundas.",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Inteligência artificial", text: "Inclui regra escrita à mão." },
              { label: "Machine learning", text: "O padrão sai dos dados." },
              { label: "Deep learning", text: "Redes neurais com muitas camadas." },
              {
                label: "IA generativa",
                text: "Produz texto, imagem, som ou código.",
                accent: true,
              },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-largo-ao-estreito",
            kind: "ordenar",
            level: "aquecimento",
            title: "Do círculo maior ao menor",
            prompt:
              "Quatro sistemas, cada um num círculo mais estreito que o anterior. Ordene do que só cabe no nome mais largo até o que cabe no mais estreito.",
            items: [
              "Alarme do freezer que segue uma regra escrita pelo técnico",
              "Reta ajustada às vendas passadas para estimar os litros",
              "Rede de muitas camadas que diz o sabor pela foto do pote",
              "Rede de muitas camadas que escreve a descrição do sabor novo",
            ],
            hints: [
              "Comece pelo que não aprendeu nada com dados.",
              "Os dois últimos são redes profundas. Um escolhe entre sabores que já existem, o outro cria um texto.",
            ],
            explain:
              "O alarme só merece o nome de IA no sentido mais largo. A reta já é aprendizado de máquina, sem rede nenhuma. A rede da foto é deep learning e não gera nada: ela classifica. Quando alguém disser `tem IA`, a pergunta útil é em qual desses círculos.",
          },
        },
        {
          k: "texto",
          text: "O círculo muda o que você precisa ter e o que pode dar errado. Regra pede que alguém saiba a regra, e falha quando o mundo muda sem avisar. Aprendizado pede exemplos bons, e falha em casos que os exemplos não mostravam. IA generativa pede um bom pedido e uma boa conferência, e falha afirmando com calma algo que não existe. Pagar o preço da terceira por um problema da primeira é o erro mais caro desta página.",
        },
      ],
    },
    {
      id: "regra-ou-exemplo",
      title: "Quando uma linha ganha do modelo",
      covers: ["ia-panorama-da-ia--regras-vs-aprendizado"],
      blocks: [
        {
          k: "codigo",
          lang: "python",
          title: "O desconto do combo, inteiro",
          code: "total = 80\nif total > 60:\n    total = total * 0.9\nprint(total)",
          output: "72.0",
          notes: [
            {
              from: 2,
              to: 3,
              text: "`if` quer dizer se. Acima de 60, o total fica com 90% do valor. Na planilha, a mesma regra cabe em uma célula.",
            },
          ],
        },
        {
          k: "texto",
          text: "Essa regra acerta sempre, custa nada, responde igual mil vezes, e você explica o desconto para o cliente em uma frase. Pôr um modelo no lugar acrescentaria mensalidade e chance de erro. Se a lógica é conhecida e não muda toda hora, escreva a regra.",
        },
        {
          k: "texto",
          text: "Agora tente escrever a regra para `esta mensagem é uma reclamação?`. Você procura a palavra `derreteu`. Chega `derreteu no caminho, virou sopa` e a regra acerta. Chega `derreteu na boca, que delícia` e ela erra. Você acrescenta uma exceção, depois outra. Quando a regra não cabe no papel e existem exemplos já respondidos, vale aprender com eles.",
        },
        {
          k: "lista",
          items: [
            "A regra é conhecida e estável? Escreva a regra.",
            "Ela é difícil de escrever, mas há muitos casos resolvidos? Um modelo pode aprender.",
            "Um erro sai caro, ou alguém vai exigir o motivo da decisão? Isso pesa a favor da regra, mesmo que ela seja comprida.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "bastava-uma-regra",
            kind: "quiz",
            level: "pratica",
            title: "Onde bastava uma regra",
            prompt:
              "O vendedor ofereceu mais cinco módulos de IA. Marque os que você resolve com uma regra fixa ou uma fórmula.",
            options: [
              {
                text: "Cobrar taxa de entrega conforme o bairro do pedido",
                correct: true,
                feedback:
                  "Uma tabela com bairro e taxa resolve, e o cliente pode conferir. Só muda quando você decide mudar.",
              },
              {
                text: "Separar elogio de reclamação nos comentários",
                correct: false,
                feedback:
                  "É o caso do `derreteu na boca`. O sentido depende da frase inteira, e a lista de exceções não acaba.",
              },
              {
                text: "Avisar quando faltarem menos de dez casquinhas",
                correct: true,
                feedback: "Comparar um número com dez. Um modelo aqui só atrapalha.",
              },
              {
                text: "Reconhecer pela foto se o morango está bom",
                correct: false,
                feedback:
                  "Você sabe olhar e não sabe escrever a regra em pontos coloridos. É o terreno do aprendizado por exemplos.",
              },
              {
                text: "Calcular o troco",
                correct: true,
                feedback:
                  "Subtração. Aqui um modelo que acerta quase sempre é pior que uma calculadora.",
              },
            ],
            hints: [
              "Tente escrever a regra em uma frase. Se ela sai completa, está resolvido.",
              "São três. As outras duas dependem de interpretar uma frase ou uma imagem.",
            ],
            explain:
              "Quase todo negócio tem mais problemas do primeiro tipo do que parece. A regra some do anúncio porque não dá para cobrar mensalidade por ela.",
          },
        },
        {
          k: "pense",
          question:
            "Um cliente escreve: `oi, vê aí 3 potes de morango e 2 de coco, tem desconto?`. Você precisa ler o pedido e calcular o preço. Regra ou modelo?",
          answer:
            "Os dois, cada um na sua parte. O modelo lê a frase torta e devolve `morango: 3, coco: 2`. A regra pega esses números, soma e aplica os 10%. Se o preço sair errado, você sabe onde olhar: ou a leitura trocou uma quantidade, ou a conta está errada. Pedir tudo ao modelo de uma vez mistura as duas falhas numa resposta só.",
        },
      ],
    },
    {
      id: "quem-da-a-resposta",
      title: "Quem conta a resposta à máquina?",
      covers: ["ia-panorama-da-ia--tipos-de-aprendizado"],
      blocks: [
        {
          k: "texto",
          text: "Para aprender, o programa precisa de algum sinal de que está melhorando. O que muda entre os tipos de aprendizado é a origem desse sinal.",
        },
        {
          k: "tabela",
          caption: "Quatro origens para o mesmo sinal",
          head: ["Tipo", "De onde vem o acerto", "Serve para"],
          rows: [
            ["Supervisionado", "Alguém respondeu cada exemplo", "Prever um valor, classificar"],
            ["Não supervisionado", "Não há resposta, só dados", "Achar grupos e casos estranhos"],
            ["Por reforço", "Recompensa depois de cada tentativa", "Aprender a agir"],
            ["Autossupervisionado", "Uma parte escondida do próprio dado", "Modelos de linguagem"],
          ],
        },
        {
          k: "texto",
          text: "O último explica por que os chats apareceram quando apareceram. Pagar gente para responder bilhões de exemplos é inviável. Mas em `quero duas bolas de` já existe uma resposta: a palavra que vinha depois no texto original. Esconda a palavra, peça que o modelo adivinhe, mostre a certa. Qualquer página já escrita vira exercício com gabarito.",
        },
        {
          k: "texto",
          text: "Os outros três continuam trabalhando, longe dos anúncios. O supervisionado separa e-mail indesejado e estima o preço de um imóvel. O não supervisionado aponta a compra que não se parece com nenhuma outra do seu cartão. O por reforço ensina um robô a andar, e também dá o acabamento dos chats, como você verá na próxima aula.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-onde-vem-o-acerto",
            kind: "associar",
            level: "pratica",
            title: "De onde vem o acerto?",
            prompt: "Ligue cada projeto da sorveteria ao tipo de aprendizado que ele usa.",
            pairs: [
              {
                left: "Mil fotos de potes, com o sabor anotado por um funcionário",
                right: "Supervisionado: cada exemplo já traz o certo",
              },
              {
                left: "Dois anos de pedidos, para descobrir perfis de clientes parecidos",
                right: "Não supervisionado: ninguém disse que grupos existem",
              },
              {
                left: "Braço mecânico que ganha um ponto a cada casquinha inteira",
                right: "Por reforço: tentativa seguida de recompensa",
              },
              {
                left: "Milhões de receitas em que o programa tapa um ingrediente e tenta adivinhar",
                right: "Autossupervisionado: o gabarito estava no próprio material",
              },
            ],
            hints: [
              "Para cada um, pergunte quem diz ao programa que ele acertou.",
              "Nas fotos, um funcionário escreveu a resposta. Nas receitas, ninguém precisou escrever nada.",
            ],
            explain:
              "Saber o tipo diz o que você precisa providenciar. O das fotos custa horas de alguém etiquetando, e etiqueta errada ensina errado. O dos perfis não pede etiqueta, mas devolve grupos sem nome, e quem descobre o que eles significam é você.",
          },
        },
      ],
    },
    {
      id: "treinar-e-usar",
      title: "Treinar é uma coisa, usar é outra",
      covers: ["ia-panorama-da-ia--treino-e-inferencia"],
      blocks: [
        {
          k: "texto",
          text: "Um modelo é uma conta com números ajustáveis, os parâmetros ou pesos. Treinar é procurar os valores que erram menos nos exemplos. O menor modelo possível tem um peso só: litros vendidos = peso vezes temperatura. O programa abaixo o treina de verdade, testando trezentos pesos e ficando com o melhor.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-dia-que-estragou-o-treino",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O dia que estragou o treino",
            prompt:
              "Cada par é um dia: temperatura e litros vendidos. Rode como está. O modelo prevê mais de 240 litros para um dia de 32 graus, e a loja nunca passou de 80. Um dos cinco dias foi digitado com um zero a mais. Conserte esse dia, sem apagar nenhum, e rode de novo.",
            starter: `dias = [
    (20, 40),
    (25, 50),
    (28, 56),
    (30, 60),
    (35, 700),
]


# daqui para baixo está pronto
def erro(peso):
    return sum((litros - peso * temp) ** 2 for temp, litros in dias)


# treino: experimenta 0.0, 0.1, 0.2... e fica com o que erra menos
peso = min((n / 10 for n in range(300)), key=erro)


# uso: o peso já está pronto, é só multiplicar
def prever(temp):
    return peso * temp


print("peso aprendido:", peso)
print("previsão para 32 graus:", round(prever(32), 1))
`,
            solution: `dias = [
    (20, 40),
    (25, 50),
    (28, 56),
    (30, 60),
    (35, 70),
]


# daqui para baixo está pronto
def erro(peso):
    return sum((litros - peso * temp) ** 2 for temp, litros in dias)


# treino: experimenta 0.0, 0.1, 0.2... e fica com o que erra menos
peso = min((n / 10 for n in range(300)), key=erro)


# uso: o peso já está pronto, é só multiplicar
def prever(temp):
    return peso * temp


print("peso aprendido:", peso)
print("previsão para 32 graus:", round(prever(32), 1))
`,
            tests: [
              {
                name: "os cinco dias continuam na lista",
                hint: "Conserte o número errado em vez de apagar a linha.",
                expr: "sorted(temp for temp, litros in dias)",
                expect: "[20, 25, 28, 30, 35]",
              },
              {
                name: "o dia errado foi consertado, e os outros não mudaram",
                hint: "Compare cada dia com o vizinho. Qual deles dá um salto que nenhum outro dá?",
                expr: "sorted(dias)[:4] == [(20, 40), (25, 50), (28, 56), (30, 60)] and sorted(dias)[4][1] == 70",
                expect: "True",
              },
              {
                name: "o treino encontra outro peso",
                hint: "Se o peso ainda passa de 7, o dia com o zero a mais continua lá.",
                expr: "peso",
                expect: "2.0",
              },
            ],
            hints: [
              "Divida os litros pela temperatura em cada linha. Quatro dão o mesmo resultado.",
              "O dia de 35 graus vendeu 70 litros.",
            ],
            explain:
              "Você não tocou no programa, só nos dados, e o peso foi de 7.6 para 2.0. O modelo não tinha como saber que 700 era engano: ele fez o melhor ajuste possível a um conjunto com erro. Num modelo de linguagem acontece igual, com bilhões de pesos no lugar de um.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Confiar fora do que os dados mostraram",
          text: "O modelo prevê 90 litros para 45 graus sem hesitar, e nenhum dia passou de 35. Também prevê 40 litros para um dia de 20 graus com temporal, porque ninguém lhe contou que existe chuva. Um modelo só conhece o que virou número no treino. Antes de usar uma previsão, pergunte se o seu caso se parece com os exemplos.",
        },
        {
          k: "texto",
          text: "A última função é a outra fase, a inferência: os pesos estão prontos e só se usam. O treino de um modelo grande ocupa muitas máquinas por muito tempo e acontece antes de você chegar. Cada resposta custa uma fração minúscula disso. E daí sai uma consequência que surpreende: conversar não mexe nos pesos. Preveja o que este programa mostra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ele-aprendeu-com-voce",
            kind: "prever",
            level: "pratica",
            title: "Ele aprendeu com você?",
            prompt:
              "`conversa` faz o papel do chat aberto na tela. O `append` acrescenta algo a ela, e o `clear` começa uma conversa nova. Escreva as três linhas que aparecem.",
            lang: "python",
            code: 'peso = 2.0  # veio do treino\nconversa = []\n\n\ndef responder(temp):\n    return peso * temp + sum(conversa)\n\n\nprint(responder(30))\nconversa.append(5)  # "hoje tem festa na praça, some 5"\nprint(responder(30))\nconversa.clear()  # conversa nova\nprint(responder(30))',
            accept: ["60.0\n65.0\n60.0", "60\n65\n60", "60,0\n65,0\n60,0"],
            hints: [
              "Na primeira chamada, `conversa` está vazia: 2.0 vezes 30, mais zero.",
              "O que muda entre a segunda e a terceira é o conteúdo de `conversa`. O peso é o mesmo nas três.",
            ],
            explain:
              "A sua correção funcionou enquanto estava na conversa e sumiu com ela. O modelo não aprendeu para os outros clientes, nem para você amanhã. Se o fornecedor usa conversas para treinar versões futuras é outra questão, e a resposta está na política de dados dele.",
          },
        },
      ],
    },
    {
      id: "aprendeu-ou-decorou",
      title: "Aprendeu ou decorou?",
      covers: ["ia-panorama-da-ia--generalizacao-e-overfitting"],
      blocks: [
        {
          k: "texto",
          text: "O vendedor garante que o sistema dele acertou todos os dias do ano passado. Pergunte se ele tinha visto esses dias. Um caderno com as vendas do ano passado também acerta todas, e não sabe nada sobre amanhã. Decorar os exemplos em vez de pegar o padrão se chama overfitting, ou sobreajuste. Acertar no que nunca viu se chama generalizar, e só isso interessa.",
        },
        {
          k: "texto",
          text: "A defesa é esconder uma parte dos dados. O conjunto de treino ensina. O de validação ajuda a escolher entre versões. O de teste fica guardado e só se abre no fim, uma vez. Quem confere com os dias do treino está corrigindo a prova com o gabarito na mão.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "O sinal que denuncia",
          text: "Compare os dois erros. Se o do treino é quase zero e o do teste é grande, o modelo decorou. Se os dois são grandes, ele nem aprendeu: faltou dado, ou o modelo é simples demais para o problema. E se o do teste veio bom demais, desconfie de vazamento, que é quando um exemplo do teste estava também no treino, às vezes repetido com outro nome.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-prova-com-gabarito",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A prova com o gabarito na mão",
            prompt:
              "Dois modelos disputam. O `decoreba` guarda os dias que viu e chuta a média para os outros. O `linha` aprende um peso. A prova está usando os mesmos seis dias do treino, e o `decoreba` tira erro zero. Corrija a prova:\n- em `prova`, ponha os dias que ficaram fora do treino. `dias[:6]` são os seis primeiros, e `dias[6:]` são os do sétimo em diante;\n- rode e escreva em `escolhido` o nome do modelo que você poria na loja.",
            starter: `dias = [(20, 41), (22, 43), (25, 52), (28, 55),
        (30, 61), (33, 64), (24, 47), (35, 71)]
treino = dias[:6]
prova = dias[:6]
escolhido = "decoreba"

# daqui para baixo está pronto
vistos = dict(treino)
media = sum(vistos.values()) / len(vistos)
peso = sum(t * l for t, l in treino) / sum(t * t for t, l in treino)

modelos = {
    "decoreba": lambda temp: vistos.get(temp, media),
    "linha": lambda temp: peso * temp,
}


def erro_medio(nome):
    return sum(abs(l - modelos[nome](t)) for t, l in prova) / len(prova)


for nome in modelos:
    print(nome, "erra em média", round(erro_medio(nome), 1), "litros")
`,
            solution: `dias = [(20, 41), (22, 43), (25, 52), (28, 55),
        (30, 61), (33, 64), (24, 47), (35, 71)]
treino = dias[:6]
prova = dias[6:]
escolhido = "linha"

# daqui para baixo está pronto
vistos = dict(treino)
media = sum(vistos.values()) / len(vistos)
peso = sum(t * l for t, l in treino) / sum(t * t for t, l in treino)

modelos = {
    "decoreba": lambda temp: vistos.get(temp, media),
    "linha": lambda temp: peso * temp,
}


def erro_medio(nome):
    return sum(abs(l - modelos[nome](t)) for t, l in prova) / len(prova)


for nome in modelos:
    print(nome, "erra em média", round(erro_medio(nome), 1), "litros")
`,
            tests: [
              {
                name: "nenhum dia da prova apareceu no treino",
                hint: "Troque o trecho de `prova` pelos dias que o treino não usa.",
                expr: "len(prova) > 0 and not set(prova) & set(treino)",
                expect: "True",
              },
              {
                name: "treino e prova usam os oito dias da loja",
                hint: "Os dias não mudam. Muda só quem vai para cada lado.",
                expr: "sorted(set(treino) | set(prova)) == [(20, 41), (22, 43), (24, 47), (25, 52), (28, 55), (30, 61), (33, 64), (35, 71)]",
                expect: "True",
              },
              {
                name: "o modelo escolhido é o que erra menos em dia novo",
                hint: "Rode com a prova corrigida e compare os dois erros.",
                expr: "escolhido.strip().lower()",
                expect: "'linha'",
              },
            ],
            hints: [
              "A lista tem oito dias, e o treino usa os seis primeiros.",
              "`prova = dias[6:]`. Rode antes de decidir o `escolhido`.",
            ],
            explain:
              "Na prova com gabarito, o `decoreba` tinha erro 0.0. Em dias novos, erra 12.0 litros em média, e o `linha` erra 1.0. Quem olhasse só o primeiro número levaria o pior dos dois. A mesma armadilha espera por você na fase 1: um pedido ajustado em cima de três exemplos pode falhar no quarto.",
          },
        },
      ],
    },
    {
      id: "um-modelo-muitas-tarefas",
      title: "Treinado uma vez, usado em tudo",
      covers: ["ia-panorama-da-ia--modelos-de-fundacao", "ia-panorama-da-ia--modalidades"],
      blocks: [
        {
          k: "texto",
          text: "O seu modelo de um peso só prevê litros. Para reconhecer sabor, você treinaria outro. Os modelos de fundação mudaram essa conta: alguém treina um modelo enorme, uma vez, com dados muito variados, e todo mundo o reaproveita. O mesmo modelo que traduz o cardápio escreve o post e resume a ata. Você o adapta de três jeitos, do mais barato ao mais trabalhoso.",
        },
        {
          k: "tabela",
          caption: "Três formas de adaptar um modelo pronto",
          head: ["Forma", "O que você faz", "Combina com"],
          rows: [
            ["Instrução", "Diz o que quer, no prompt", "Tarefa comum, bem descrita"],
            ["Contexto", "Entrega documentos junto", "Informação sua, ou que muda sempre"],
            [
              "Ajuste (fine-tuning)",
              "Continua o treino com exemplos seus",
              "Um jeito de responder que precisa se repetir muito",
            ],
          ],
        },
        {
          k: "texto",
          text: "Comece sempre pela primeira linha e só desça quando ela não bastar. O reaproveitamento tem um preço: você herda tudo o que veio no treino alheio, inclusive a data em que ele parou, os assuntos mal cobertos e os preconceitos dos textos. Como todo mundo usa os mesmos poucos modelos, uma falha deles aparece em muitos produtos ao mesmo tempo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-cardapio-da-semana",
            kind: "quiz",
            level: "pratica",
            title: "O cardápio muda toda sexta",
            prompt:
              "Você quer que o atendimento automático responda que sabores existem hoje. Os sabores mudam toda sexta-feira. Que adaptação resolve?",
            options: [
              {
                text: "Um ajuste do modelo toda sexta, treinando com o cardápio da semana",
                correct: false,
                feedback:
                  "Caro, demorado e pouco confiável para guardar fatos. O modelo pode misturar o cardápio novo com os antigos.",
              },
              {
                text: "Uma instrução que diz: você conhece todos os nossos sabores",
                correct: false,
                feedback:
                  "A frase não traz nenhum sabor. O modelo vai listar os que toda sorveteria costuma ter.",
              },
              {
                text: "O cardápio de hoje enviado junto com a pergunta do cliente",
                correct: true,
                feedback:
                  "A informação chega na hora, e trocar o arquivo na sexta basta. Se um sabor não está ali, dá para instruir o modelo a dizer isso.",
              },
              {
                text: "Um modelo maior, que já deve ter visto mais cardápios de sorveteria",
                correct: false,
                feedback: "Nenhum tamanho de modelo adivinha o que você decidiu fazer na sexta.",
              },
            ],
            hints: [
              "O que falta ao modelo é uma habilidade ou uma informação?",
              "Procure a opção em que trocar o cardápio dá menos trabalho.",
            ],
            explain:
              "Fato que muda vai no contexto. É a ideia por trás de RAG, que você verá na fase 6: um programa busca o documento certo e o entrega com a pergunta. O ajuste fica para forma e estilo, e só quando instrução e exemplos não bastaram.",
          },
        },
        {
          k: "texto",
          text: "Modalidade é o tipo de dado que entra e que sai: texto, imagem, áudio, vídeo. Um modelo multimodal lida com mais de um. Cuidado com `trabalha com imagens`, que esconde duas capacidades. Entender uma foto é visão. Criar uma foto é geração, feita com outras técnicas, como a difusão, que parte de ruído e o limpa até surgir a figura. Um modelo pode ter uma e não ter a outra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "entra-e-sai",
            kind: "lacunas",
            level: "aquecimento",
            title: "O que entra, o que sai",
            prompt:
              "Antes de contratar, escreva o que cada tarefa recebe e o que devolve. Preencha com `texto`, `imagem` ou `áudio`.",
            lang: "texto",
            template:
              "Ler a foto da nota e dizer o total\nentra {{1}}, sai {{2}}\n\nCriar a arte do cartaz a partir de uma descrição\nentra {{3}}, sai {{4}}\n\nTranscrever o recado de voz da cliente\nentra {{5}}, sai {{6}}",
            blanks: [
              { accept: ["imagem", "foto", "figura"], ignoreCase: true },
              { accept: ["texto"], ignoreCase: true },
              { accept: ["texto"], ignoreCase: true },
              { accept: ["imagem", "figura", "arte"], ignoreCase: true },
              { accept: ["áudio", "audio", "voz", "som"], ignoreCase: true },
              { accept: ["texto"], ignoreCase: true },
            ],
            hints: [
              "Pense no arquivo que você envia e no que volta para a tela.",
              "O total da nota volta escrito. A descrição do cartaz também vai escrita.",
            ],
            explain:
              "As duas primeiras tarefas são o espelho uma da outra, e o anúncio chama as duas de `IA para imagens`. Escrever o que entra e o que sai desfaz a confusão em dez segundos.",
          },
        },
      ],
    },
    {
      id: "modelo-produto-api",
      title: "O motor, o carro e a peça avulsa",
      covers: ["ia-panorama-da-ia--modelo-produto-e-api"],
      blocks: [
        {
          k: "texto",
          text: "O modelo é o que transforma o seu texto numa resposta. O produto é o aplicativo em volta: a tela, o histórico, a busca na web, a leitura de arquivos, a memória entre conversas, as regras da empresa. A API entrega o modelo para um programa seu. Ela não traz o aplicativo junto: busca, memória e documentos, você liga ou constrói.",
        },
        {
          k: "tabela",
          caption: "Três compras diferentes",
          head: ["Você contrata", "Recebe", "Fica por sua conta"],
          rows: [
            [
              "O produto",
              "Tela, histórico, busca e arquivos prontos",
              "Aceitar as regras e os limites dele",
            ],
            [
              "A API",
              "A resposta do modelo dentro do seu programa",
              "Tela, dados, segurança e testes",
            ],
            [
              "Um modelo aberto",
              "O arquivo com os pesos, para rodar onde quiser",
              "Tudo o que está acima, mais as máquinas",
            ],
          ],
        },
        {
          k: "texto",
          text: "Essa separação explica muita decepção. O teste no aplicativo sai ótimo, o programa feito com o mesmo modelo sai pior, e a culpa cai no modelo. Faltava o que o aplicativo fazia calado, como pesquisar o preço de hoje antes de responder. Também explica a memória. Quando o aplicativo lembra o seu nome, ele guardou uma anotação e a pôs de novo no contexto. Os pesos continuam iguais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "so-com-a-api",
            kind: "achar-linha",
            level: "pratica",
            title: "Sem o aplicativo em volta",
            prompt:
              "Um programador ligou o atendimento direto na API, do jeito mais simples: só a mensagem do cliente chega ao modelo. Marque as duas tarefas que ele não consegue cumprir enquanto alguém não acrescentar uma peça.",
            lang: "texto",
            code: "Agradecer um elogio com simpatia.\nLembrar o que a mesma cliente pediu na semana passada.\nTraduzir para o inglês a mensagem que chegou.\nDizer quais sabores estão no balcão agora.\nResumir numa frase o texto que o cliente colou.",
            lines: [2, 4],
            hints: [
              "Para cada linha, pergunte se a informação necessária está na própria mensagem do cliente.",
              "Uma depende de uma conversa antiga. A outra depende do estoque.",
            ],
            explain:
              "As linhas 1, 3 e 5 só pedem o que chegou e o que o modelo aprendeu no treino. A 2 pede um histórico guardado por você, e a 4 pede ligação com o estoque. Ao comparar ferramentas, pergunte sempre: isto é do modelo ou do produto? O que é do produto some quando você muda de produto.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-proposta-refeita",
    kind: "lacunas",
    level: "desafio",
    title: "A proposta refeita",
    prompt:
      "O vendedor voltou, e agora quem escreve a proposta é você. Ponha uma letra em cada lacuna:\n- `R`: regra fixa ou fórmula;\n- `M`: modelo treinado com exemplos da própria loja;\n- `G`: IA generativa pronta, com instrução e contexto;\n- `N`: nenhuma, a decisão é de gente.",
    lang: "texto",
    template:
      "Desconto de 10% acima de 60 reais: {{1}}\n\nLitros para sábado, com 3 anos de vendas\ne temperaturas anotadas: {{2}}\n\nPrimeira versão do post do sabor novo: {{3}}\n\nAlerta se o freezer esquentar\nalém de 15 graus negativos: {{4}}\n\nResposta a perguntas escritas dos clientes,\ncom o cardápio do dia anexado: {{5}}\n\nSabor do pote pela foto, com 4 mil fotos\nda loja já etiquetadas: {{6}}\n\nDemitir ou não o atendente\nque chegou atrasado: {{7}}",
    blanks: [
      { accept: ["R", "regra"], ignoreCase: true },
      { accept: ["M", "modelo"], ignoreCase: true },
      { accept: ["G", "generativa"], ignoreCase: true },
      { accept: ["R", "regra"], ignoreCase: true },
      { accept: ["G", "generativa"], ignoreCase: true },
      { accept: ["M", "modelo"], ignoreCase: true },
      { accept: ["N", "nenhuma"], ignoreCase: true },
    ],
    hints: [
      "Comece pelas que cabem numa frase com `se`. São duas.",
      "Onde há anos de dados com a resposta anotada, pense em `M`. Onde a saída é um texto novo, pense em `G`.",
      "Quem perde o emprego vai querer falar com uma pessoa, e com razão.",
    ],
    explain:
      "Duas linhas saem da mensalidade hoje: o desconto e o alerta. As duas `M` só valem se o modelo for medido em dias e fotos que não viu no treino. As duas `G` precisam de alguém que leia antes de publicar, ou de um limite claro do que podem responder. E a última não é problema de tecnologia. Faça a mesma lista com dez problemas seus e escreva ao lado o custo de um erro em cada um.",
  },
  recap: [
    "IA é o nome largo. Dentro dele há machine learning, dentro deste há deep learning, e a IA generativa usa redes profundas para criar.",
    "Regra conhecida e estável se escreve. Modelo compensa quando a regra não cabe no papel e há exemplos.",
    "Treinar ajusta os pesos. Usar não mexe neles: a sua correção vale na conversa e some com ela.",
    "Só conta o acerto em dado que o modelo nunca viu. No resto, ele pode ter decorado.",
    "Informação que muda vai no contexto. Ajuste é para forma e estilo que se repetem.",
    "Pergunte se a função é do modelo ou do produto. Pela API, você recebe só o primeiro.",
  ],
};
