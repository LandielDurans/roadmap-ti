import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-pensamento-criativo-com-ia",
  opening:
    "A biblioteca do bairro juntou três grupos para responder à mesma pergunta: como fazer os adolescentes entrarem? Cada grupo abriu a IA na própria mesa. Às 11h o quadro tinha três clubes do livro, três competições com pontos e três noites de jogos. Nove cartões colados e três ideias. Ninguém copiou de ninguém.",
  goal: "No fim você produz um leque de ideias que não é a média de todo mundo, escolhe com critérios escritos antes e desenha um teste que cabe em um dia.",
  chapters: [
    {
      id: "a-sua-lista-primeiro",
      title: "A sua lista primeiro",
      covers: [
        "ia-pensamento-criativo-com-ia--sua-lista-primeiro",
        "ia-pensamento-criativo-com-ia--divergir-depois-convergir",
      ],
      blocks: [
        {
          k: "texto",
          text: "Os três grupos fizeram quase a mesma pergunta a sistemas que tendem à resposta típica. Pesquisas recentes viram isso em perguntas abertas: um modelo se repete, e modelos diferentes também se parecem entre si. Outro experimento pediu histórias curtas. As escritas com ideias da IA foram mais bem avaliadas, uma a uma, e ficaram mais parecidas umas com as outras. Cada grupo saiu ganhando, e o quadro saiu perdendo.",
        },
        {
          k: "texto",
          text: "O que ninguém mais tem é o que você sabe do lugar: o ônibus que passa às 17h40, a professora que já tentou um clube, o banco da praça onde eles de fato ficam. Isso precisa sair antes. Feche a tela e escreva dez ideias, com as ruins no meio. A primeira sugestão que você lê vira âncora, e as seguintes nascem perto dela, até as suas. Depois mostre a lista à IA e peça o que está fora dela. Se pedir uma versão melhorada, você recebe a mesma lista com roupa nova.",
        },
        {
          k: "texto",
          text: "E separe dois momentos. No primeiro só se gera; no segundo só se escolhe. `Dê as cinco melhores ideias` mistura os dois: o modelo corta antes de você ver, e o primeiro a cair é o estranho, que podia ser o ponto de partida. Use uma conversa para gerar e outra para avaliar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "roteiro-da-manha",
            kind: "ordenar",
            level: "aquecimento",
            title: "Refaça a manhã da biblioteca",
            prompt:
              "Ponha em ordem o roteiro que teria enchido o quadro com ideias diferentes. Gerar vem inteiro antes de escolher, e a IA entra depois das pessoas.",
            items: [
              "Descrever uma cena: quem não entra, a que horas e por quê",
              "Escrever dez ideias por grupo, de tela fechada",
              "Mostrar as listas à IA e pedir o que ficou fora delas",
              "Juntar tudo e agrupar as que funcionam do mesmo jeito",
              "Dar nota pelos critérios combinados",
              "Mostrar as duas primeiras a adolescentes",
            ],
            hints: [
              "O que dá para fazer antes de existir qualquer ideia?",
              "Agrupar ainda é arrumar a mesa. A nota é o começo da escolha.",
            ],
            explain:
              "O roteiro protege duas coisas: as ideias que só aquele grupo teria, porque foram escritas antes da âncora, e as estranhas, porque ninguém as julgou cedo demais.",
          },
        },
      ],
    },
    {
      id: "cinquenta-que-sao-cinco",
      title: "Cinquenta que são cinco",
      covers: ["ia-pensamento-criativo-com-ia--variedade-de-verdade"],
      blocks: [
        {
          k: "texto",
          text: "Peça mais dez e chegam mais dez, com outras palavras. Para saber quantas ideias existem de verdade, olhe o mecanismo: por que isso faria alguém entrar? Por prêmio, por causa dos amigos, pelo lugar, por um serviço que resolve algo? Duas ideias com a mesma resposta são uma ideia com dois nomes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mesma-ideia-outro-nome",
            kind: "achar-linha",
            level: "pratica",
            title: "A mesma ideia com outro nome",
            prompt:
              "Seis ideias do quadro. A linha 1 atrai pela recompensa por ler. Marque as outras linhas que usam o mesmo mecanismo.",
            lang: "texto",
            code: "1. Cartão de pontos: a cada livro lido, um carimbo.\n2. Sala de estudo aberta até as 22h na semana de provas.\n3. Ranking mensal dos maiores leitores, com brinde.\n4. Oficina em que eles consertam as próprias bicicletas.\n5. Desafio de 30 dias de leitura com medalha no mural.\n6. Uma prateleira por mês escolhida e assinada por um aluno.",
            lines: [3, 5],
            hints: [
              "Tire o prêmio de cada ideia. Quais ficam sem motivo para existir?",
              "Na linha 6 há reconhecimento, mas ele vem por escolher livros para os outros, não por ler mais.",
            ],
            explain:
              "Carimbo, brinde e medalha são o mesmo motor. Contando por mecanismo, o quadro tem quatro ideias, e não seis. Esse agrupamento a IA faz rápido, se você pedir o critério: `agrupe pelo motivo que faria a pessoa entrar`.",
          },
        },
        {
          k: "texto",
          text: "Para mudar o resultado, mude a pergunta em vez do número. Peça direções que discordem: uma que funcione só para quem gosta de ler e outra só para quem detesta. Peça uma ideia por público, ou uma por época. E peça as improváveis. Um estudo de 2025 testou um pedido simples, gerar várias respostas com a probabilidade estimada de cada uma, e as respostas ficaram mais variadas do que no pedido direto.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um pedido que puxa para longe do típico",
          code: "Dê 8 ideias para adolescentes entrarem na biblioteca.\nAo lado de cada uma, estime a probabilidade de ela aparecer\nnuma resposta comum a este pedido.\nPelo menos 5 devem ter menos de 10%.\nDuas delas precisam se contradizer.",
          notes: [
            {
              from: 2,
              to: 3,
              text: "O número não é medida de nada. Ele serve para o modelo sair do topo da lista dele.",
            },
            { from: 5, text: "Contradição garante que não são variações da mesma coisa." },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Raro não quer dizer bom",
          text: "Metade das improváveis vai ser ruim, e tudo bem: este é o momento de gerar. Só não acredite em `isso já funcionou numa biblioteca da Finlândia` sem conferir fora do chat. Exemplo inventado também conta como raro.",
        },
      ],
    },
    {
      id: "aperte-compare-cruze",
      title: "Aperte, compare, cruze",
      covers: [
        "ia-pensamento-criativo-com-ia--restricao",
        "ia-pensamento-criativo-com-ia--analogia",
        "ia-pensamento-criativo-com-ia--combinacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Três ferramentas mudam o ponto de partida. A primeira é a restrição: corte um recurso que parece obrigatório. E se a biblioteca não pudesse emprestar livros? Sobram mesas, silêncio, tomadas, banheiro, um teto quando chove. Para quem espera o ônibus das 17h40, isso já é muito. `Seja criativo` não diz para onde ir. `Sem livros` fecha o caminho comum e obriga a achar outro.",
        },
        {
          k: "texto",
          text: "A segunda é a analogia. Procure quem já resolveu um problema com a mesma estrutura em outra área. Aqui a estrutura é um lugar aberto a todos que depende de a pessoa voltar por conta própria. A quadra do bairro vive cheia. Por quê? Peça o mapa ponto a ponto, e peça também onde a comparação quebra, porque é ali que ela engana.",
        },
        {
          k: "tabela",
          caption: "A quadra emprestada para a biblioteca",
          head: ["Na quadra", "Na biblioteca"],
          rows: [
            ["Sempre tem alguém conhecido", "Um horário fixo da turma, toda terça"],
            ["Dá para só assistir", "Um canto em que ninguém pergunta o que você veio fazer"],
            ["Eles mesmos fazem as regras", "Uma prateleira e um mural cuidados por eles"],
            [
              "Onde quebra: o barulho é parte da graça",
              "O barulho expulsa quem veio estudar. Precisa de outra sala ou outra hora",
            ],
          ],
        },
        {
          k: "texto",
          text: "A terceira é a combinação. Liste as dimensões do problema, três opções em cada, e cruze ao acaso. Quase tudo vai parecer bobo. Você procura o cruzamento que ninguém pediria e que faz você parar um segundo. O sorteio importa: escolhendo à mão, você monta os pares que já imaginava.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "maquina-de-cruzar",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A máquina de cruzar",
            prompt:
              "Complete `cruzar(dimensoes, quantos, semente)`. `dimensoes` é uma lista de listas de opções. Devolva `quantos` cruzamentos diferentes, sorteados entre todos os possíveis, cada um com uma opção de cada dimensão, na ordem das dimensões. A mesma semente dá sempre o mesmo sorteio. Se pedirem mais do que existe, devolva todos. `product(*dimensoes)` gera todos os cruzamentos, e `Random(semente).sample(lista, n)` sorteia `n` itens sem repetir.",
            starter: `from itertools import product
from random import Random


def cruzar(dimensoes, quantos, semente):
    # zip junta primeira com primeira, segunda com segunda...
    todos = list(zip(*dimensoes))
    return todos[:quantos]


quem = ["quem espera o ônibus", "quem tem irmão pequeno", "quem estuda à noite"]
quando = ["17h40", "sábado cedo", "dia de chuva"]
formato = ["um serviço", "um segredo", "uma troca"]
for ideia in cruzar([quem, quando, formato], 5, 7):
    print(" + ".join(ideia))
`,
            solution: `from itertools import product
from random import Random


def cruzar(dimensoes, quantos, semente):
    todos = list(product(*dimensoes))
    return Random(semente).sample(todos, min(quantos, len(todos)))


quem = ["quem espera o ônibus", "quem tem irmão pequeno", "quem estuda à noite"]
quando = ["17h40", "sábado cedo", "dia de chuva"]
formato = ["um serviço", "um segredo", "uma troca"]
for ideia in cruzar([quem, quando, formato], 5, 7):
    print(" + ".join(ideia))
`,
            tests: [
              {
                name: "três dimensões de três opções dão 27 cruzamentos",
                hint: "`zip` só faz três pares. `product` faz todos.",
                expr: 'len(set(map(tuple, cruzar([["a", "b", "c"], ["d", "e", "f"], ["g", "h", "i"]], 27, 1))))',
                expect: "27",
              },
              {
                name: "cinco pedidos, cinco diferentes",
                hint: "`sample` já sorteia sem repetir.",
                expr: 'len(set(map(tuple, cruzar([["a", "b", "c"], ["d", "e", "f"]], 5, 3))))',
                expect: "5",
              },
              {
                name: "cada cruzamento respeita a ordem das dimensões",
                expr: 'all(x in "ab" and y in "cd" for x, y in cruzar([["a", "b"], ["c", "d"]], 4, 2))',
                expect: "True",
              },
              {
                name: "pedir mais do que existe devolve todos, sem erro",
                hint: "`sample` recusa um número maior que a lista. Use `min(quantos, len(todos))`.",
                expr: 'len(cruzar([["a", "b"], ["c", "d"]], 100, 1))',
                expect: "4",
              },
              {
                name: "é sorteio: sementes diferentes trazem começos diferentes",
                hint: "Cortar os primeiros da lista não é sortear. Use `Random(semente).sample(...)`.",
                expr: "len({tuple(map(tuple, cruzar([list(range(9)), list(range(9))], 3, s))) for s in range(20)}) > 10",
                expect: "True",
              },
              {
                name: "a mesma semente repete o sorteio",
                hint: "Crie o sorteador com a semente recebida: `Random(semente)`.",
                expr: "cruzar([list(range(9)), list(range(9))], 5, 4) == cruzar([list(range(9)), list(range(9))], 5, 4)",
                expect: "True",
              },
            ],
            hints: [
              "São dois passos: montar todos os cruzamentos e sortear alguns.",
              "`list(product(*dimensoes))` monta todos.",
              "`return Random(semente).sample(todos, min(quantos, len(todos)))`",
            ],
            explain:
              "Com `zip`, quem espera o ônibus só encontrava 17h40, o par óbvio. Com `product`, ele também encontra um dia de chuva e um segredo. Leve cinco cruzamentos para a IA e peça uma ideia concreta para cada um. A matriz é dela, e o olho que para num deles é seu.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "pedido-de-divergencia",
            kind: "texto",
            level: "pratica",
            title: "Escreva o pedido de divergência",
            prompt:
              "Escolha um problema seu, ou o da biblioteca. Escreva o pedido para a conversa em que só se gera. Ele precisa ter uma cena do problema, pelo menos cinco ideias suas em lista (uma por linha, com `-` ou número), a proibição de repetir ou melhorar a sua lista, uma restrição que começa com `sem`, uma analogia com o ponto em que ela quebra, o pedido de ideias raras e a proibição de escolher.",
            starter:
              "Seja criativo e me dê as 10 melhores ideias para atrair adolescentes para a biblioteca.",
            rules: [
              {
                name: "Mostra o problema numa cena",
                must: [
                  "(quando|enquanto|depois d|antes d|\\d+\\s?h|na saída|de manhã|à tarde|à noite|todo dia)",
                ],
                fix: "Diga quem tem o problema e em que momento ele aparece.",
              },
              {
                name: "Traz cinco ideias suas em lista",
                must: ["(?:^\\s*(?:-|•|\\d+[.)])\\s*\\S.*$[\\s\\S]*?){5}"],
                fix: "Uma ideia por linha, começando com `-` ou com um número. As ruins valem.",
              },
              {
                name: "Proíbe variação da sua lista",
                must: [
                  "(não (repita|melhore|varie|refine|copie)|sem (repetir|melhorar)|fora (dela|da lista|dessa|desta|disso))",
                ],
                fix: "Peça o que está fora da lista, ou diga para não repetir nem melhorar.",
              },
              {
                name: "Aperta com uma restrição concreta",
                must: ["\\bsem\\s+(?!repetir|melhorar|escolher|avaliar|julgar|ordenar)\\S+"],
                fix: "Corte um recurso: `sem livros`, `sem tela`, `sem gastar nada`.",
              },
              {
                name: "Pede analogia e onde ela quebra",
                must: [
                  "(analogia|outra área|outras áreas|comparação)",
                  "(quebra|falha|deixa de valer)",
                ],
                fix: "Peça alguém de outra área que resolve algo parecido e o ponto em que a comparação falha.",
              },
              {
                name: "Pede as raras",
                must: ["(rar[ao]s?|improváve(l|is)|probabilidade|incomu(m|ns)|menos comuns)"],
                fix: "Peça ideias improváveis, com a estimativa de quão raras são.",
              },
              {
                name: "Deixa a escolha para depois",
                must: [
                  "(não (escolha|recomende|diga qual|ordene|avalie|julgue|classifique)|sem (escolher|avaliar|julgar|ordenar))",
                ],
                mustNot: ["(as|\\d+) melhores"],
                fix: "Diga que esta conversa só gera, e tire qualquer pedido pelas melhores.",
              },
              {
                name: "Não usa pedido vazio",
                mustNot: ["seja criativ", "fora da caixa", "inovador"],
                fix: "`Seja criativo` não aponta direção nenhuma. A restrição aponta.",
              },
            ],
            model:
              "Nesta conversa só geramos ideias. Não escolha nem diga qual prefere.\n\nProblema: entre 17h e 17h40, dezenas de adolescentes esperam o ônibus na calçada da biblioteca. Quase nenhum entra.\n\nMinhas ideias:\n- tomadas perto da janela\n- painel com o horário do ônibus\n- mesa de xadrez na porta\n- mural de desenhos deles\n- água gelada\n\nDiga que suposição essas cinco têm em comum. Depois gere, fora dela e sem repetir nenhuma:\n1. três ideias sem usar livros;\n2. três por analogia com outra área que tem gente esperando, com o ponto em que a comparação quebra;\n3. três improváveis, com a sua estimativa de quão raras são.\nPara cada uma, diga a primeira coisa que daria errado.",
            hints: [
              "Comece pela cena e pela sua lista. O resto do pedido se apoia nelas.",
              "Reaproveite as três ferramentas do capítulo: uma linha para restrição, uma para analogia, uma para as raras.",
            ],
            explain:
              "Repare na primeira tarefa do exemplo: descobrir a suposição comum. As cinco ideias da lista supõem que falta algo lá dentro. Talvez falte um convite do lado de fora. Quando a suposição aparece, você ganha uma direção inteira, e não só mais itens.",
          },
        },
      ],
    },
    {
      id: "escolher-sem-se-enganar",
      title: "Escolher sem se enganar",
      covers: ["ia-pensamento-criativo-com-ia--criterio-de-escolha"],
      blocks: [
        {
          k: "texto",
          text: "Trinta ideias na mesa, e você já tem uma favorita. A partir daqui a cabeça trabalha para ela: todo critério que surge parece feito sob medida. Por isso os critérios nascem antes da lista. De três a cinco, com peso, em outra folha. Para a biblioteca: serve a quem espera o ônibus (peso 3), dá para testar nesta semana (2), funciona sem funcionário a mais (2).",
        },
        {
          k: "texto",
          text: "Dê você as notas, porque elas dependem do que só você sabe. A IA tende a premiar a ideia bem escrita e familiar. Reserve para ela outro papel: pedir a melhor defesa das duas que ficaram em último. Às vezes a ideia era boa e estava mal explicada. Ouça a defesa, e mude a nota só se ela trouxer um fato novo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "criterio-que-chegou-tarde",
            kind: "quiz",
            level: "pratica",
            title: "O critério que chegou tarde",
            prompt:
              "A sua favorita ficou em quarto. Olhando a tabela, você percebe que `é divertido` não estava entre os critérios, e com ele a favorita subiria. O que fazer?",
            options: [
              {
                text: "Incluir `é divertido` com peso alto e refazer a conta",
                correct: false,
                feedback:
                  "O critério entrou para salvar uma ideia. Se a tabela só vale quando concorda com você, ela não está decidindo nada.",
              },
              {
                text: "Perguntar se ele importaria mesmo sem a favorita na lista. Se sim, aplicar a todas e anotar que entrou depois",
                correct: true,
                feedback:
                  "Você pode ter esquecido algo de verdade. A pergunta separa esquecimento de torcida, e a anotação mantém a escolha honesta.",
              },
              {
                text: "Pedir que a IA diga se diversão é importante",
                correct: false,
                feedback:
                  "Ela vai dizer que sim, porque a pergunta já torce por isso. E o peso é um valor seu.",
              },
              {
                text: "Ignorar: critério escrito não se muda nunca",
                correct: false,
                feedback:
                  "A regra protege contra o autoengano. Ela não obriga a manter um esquecimento real.",
              },
            ],
            hints: [
              "O problema está em mudar o critério ou no motivo da mudança?",
              "Imagine que a favorita nunca existiu. Você ainda sentiria falta desse critério?",
            ],
            explain:
              "Se `divertido` importa para adolescentes, importa para as trinta ideias, inclusive as que você achou sem graça. Aplicado a todas, ele pode até derrubar a favorita de novo.",
          },
        },
      ],
    },
    {
      id: "mostre-a-alguem-amanha",
      title: "Mostre a alguém amanhã",
      covers: [
        "ia-pensamento-criativo-com-ia--teste-barato",
        "ia-pensamento-criativo-com-ia--treino-sem-ia",
      ],
      blocks: [
        {
          k: "texto",
          text: "A tabela organiza a sua opinião, e só. Transforme as duas primeiras em algo que uma pessoa de verdade veja em um dia: um cartaz na porta, um desenho da tela, uma conversa de dez minutos. E escreva antes o resultado que faria você desistir. `Se menos de cinco entrarem na terça, abandono` não deixa espaço para ler três pessoas como um começo promissor.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-teste-de-um-dia",
            kind: "associar",
            level: "pratica",
            title: "O teste de um dia",
            prompt:
              "Ligue cada ideia ao teste mais barato que ainda mostra gente fazendo alguma coisa, em vez de só opinando.",
            pairs: [
              {
                left: "Sala de estudo aberta até as 22h na semana de provas",
                right: "Abrir uma única noite e contar quem entra",
              },
              {
                left: "Aplicativo para trocar livros entre alunos",
                right: "Um mural de papel com pedidos e ofertas, por um dia",
              },
              {
                left: "Prateleira do mês assinada por um aluno",
                right: "Montar uma com um voluntário e ver o que sai dela",
              },
              {
                left: "Painel com o horário do ônibus dentro da biblioteca",
                right: "Escrever os horários num quadro perto da porta às 17h",
              },
            ],
            hints: [
              "Tire a tecnologia da ideia e veja o que sobra. O que sobra dá para fazer com papel?",
              "Cada teste repete a parte da ideia que mais pode dar errado.",
            ],
            explain:
              "Se ninguém usa o mural de papel, o aplicativo não resolveria. Perguntar `você usaria?` rende um sim educado. Contar quem entrou rende um número.",
          },
        },
        {
          k: "texto",
          text: "Falta cuidar de quem tem as ideias. Em experimentos com 1.100 participantes, a ajuda de um modelo melhorou o resultado na hora, e o desempenho pode ter piorado depois, quando as pessoas voltaram a trabalhar sozinhas. O resultado pede cautela e sugere um hábito: rodadas sem ferramenta toda semana, nem que sejam dez minutos.",
        },
        {
          k: "pense",
          question:
            "Nos dias em que você usa a IA, que pedido exercita mais a sua cabeça: `dê dez ideias` ou `faça uma pergunta de cada vez até eu chegar a dez`?",
          answer:
            "O segundo. As ideias continuam saindo de você, e a ferramenta só abre portas: quem fica de fora? O que aconteceria sem luz? O que você já tentou? Demora mais, e o que aparece leva o que você sabe do lugar. Guarde o primeiro pedido para quando a sua lista já estiver pronta.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-mesa-de-escolha",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A mesa de escolha",
    prompt:
      "As notas são suas; a conta e a prova de firmeza ficam com o código. `notas` liga cada ideia a um dicionário de critério para nota (0 a 5). `pesos` liga cada critério ao peso. Escreva `ordem(notas, pesos)`, que devolve as ideias do maior total ponderado para o menor, com empate em ordem alfabética. Só entram na conta os critérios de `pesos`. Depois escreva `escolher(notas, pesos)`, que devolve um dicionário com `finalistas` (as duas primeiras), `defender` (as duas últimas, na ordem em que aparecem) e `depende_de`: os critérios que, retirados sozinhos, mudam a primeira colocada, na ordem de `pesos`. Haverá sempre pelo menos quatro ideias e dois critérios.",
    starter: `def ordem(notas, pesos):
    # some nota x peso de cada critério e ordene do maior total para o menor
    return sorted(notas)


def escolher(notas, pesos):
    lista = ordem(notas, pesos)
    depende_de = []
    # para cada critério: refaça a ordem sem ele e compare a primeira colocada

    return {
        "finalistas": lista[:2],
        "defender": lista[-2:],
        "depende_de": depende_de,
    }


pesos = {"serve a quem espera": 3, "testa nesta semana": 2, "sem funcionário a mais": 2}
notas = {
    "painel do ônibus": {"serve a quem espera": 5, "testa nesta semana": 5, "sem funcionário a mais": 4},
    "sala até as 22h": {"serve a quem espera": 1, "testa nesta semana": 4, "sem funcionário a mais": 0},
    "prateleira assinada": {"serve a quem espera": 2, "testa nesta semana": 4, "sem funcionário a mais": 5},
    "oficina de bicicleta": {"serve a quem espera": 3, "testa nesta semana": 1, "sem funcionário a mais": 1},
}
print(escolher(notas, pesos))
`,
    solution: `def ordem(notas, pesos):
    def total(ideia):
        return sum(notas[ideia][criterio] * peso for criterio, peso in pesos.items())

    return sorted(notas, key=lambda ideia: (-total(ideia), ideia))


def escolher(notas, pesos):
    lista = ordem(notas, pesos)
    depende_de = []
    for criterio in pesos:
        restantes = {c: p for c, p in pesos.items() if c != criterio}
        if ordem(notas, restantes)[0] != lista[0]:
            depende_de.append(criterio)
    return {
        "finalistas": lista[:2],
        "defender": lista[-2:],
        "depende_de": depende_de,
    }


pesos = {"serve a quem espera": 3, "testa nesta semana": 2, "sem funcionário a mais": 2}
notas = {
    "painel do ônibus": {"serve a quem espera": 5, "testa nesta semana": 5, "sem funcionário a mais": 4},
    "sala até as 22h": {"serve a quem espera": 1, "testa nesta semana": 4, "sem funcionário a mais": 0},
    "prateleira assinada": {"serve a quem espera": 2, "testa nesta semana": 4, "sem funcionário a mais": 5},
    "oficina de bicicleta": {"serve a quem espera": 3, "testa nesta semana": 1, "sem funcionário a mais": 1},
}
print(escolher(notas, pesos))
`,
    tests: [
      {
        name: "o peso muda a ordem",
        hint: "Multiplique cada nota pelo peso do critério antes de somar.",
        expr: 'ordem({"a": {"x": 5, "y": 0}, "b": {"x": 0, "y": 4}}, {"x": 1, "y": 2})',
        expect: "['b', 'a']",
      },
      {
        name: "empate sai em ordem alfabética",
        hint: "A chave do `sorted` pode ser um par: o total com sinal trocado e o nome.",
        expr: 'ordem({"c": {"x": 3}, "a": {"x": 3}, "b": {"x": 5}}, {"x": 1})',
        expect: "['b', 'a', 'c']",
      },
      {
        name: "critério fora dos pesos não entra na conta",
        hint: "Percorra `pesos`, não as notas da ideia.",
        expr: 'ordem({"a": {"x": 1, "extra": 5}, "b": {"x": 2, "extra": 0}}, {"x": 1})',
        expect: "['b', 'a']",
      },
      {
        name: "aponta as finalistas, as que merecem defesa e onde a escolha se apoia",
        hint: "Monte um dicionário de pesos sem um critério por vez e veja quem fica em primeiro.",
        expr: 'escolher({"a": {"x": 5, "y": 1}, "b": {"x": 2, "y": 4}, "c": {"x": 1, "y": 1}, "d": {"x": 0, "y": 0}}, {"x": 2, "y": 1})',
        expect: "{'finalistas': ['a', 'b'], 'defender': ['c', 'd'], 'depende_de': ['x']}",
      },
      {
        name: "escolha firme não depende de nenhum critério sozinho",
        expr: 'escolher({"a": {"x": 5, "y": 5}, "b": {"x": 4, "y": 4}, "c": {"x": 1, "y": 1}, "d": {"x": 0, "y": 0}}, {"x": 1, "y": 1})["depende_de"]',
        expect: "[]",
      },
      {
        name: "os pesos originais continuam inteiros depois da conta",
        hint: "Crie um dicionário novo a cada volta. Apagar de `pesos` estraga a conta seguinte.",
        expr: '(lambda p: (escolher({"a": {"x": 5, "y": 1}, "b": {"x": 2, "y": 4}, "c": {"x": 1, "y": 1}, "d": {"x": 0, "y": 0}}, p), p)[1])({"x": 2, "y": 1})',
        expect: "{'x': 2, 'y': 1}",
      },
    ],
    hints: [
      "Resolva `ordem` primeiro. O total de uma ideia é `sum(notas[ideia][c] * p for c, p in pesos.items())`.",
      "`sorted(notas, key=lambda ideia: (-total, ideia))` põe o maior na frente e desempata pelo nome.",
      "Em `escolher`, `{c: p for c, p in pesos.items() if c != criterio}` cria os pesos sem um critério. Chame `ordem` com ele e compare a primeira.",
    ],
    explain:
      "`depende_de` mostra onde a decisão se apoia. Se a primeira colocada só vence por causa de um critério, confira as notas dele com mais cuidado, ou faça o teste de um dia justamente sobre ele. Leve as duas de `defender` para uma conversa nova e peça o melhor argumento a favor de cada uma. A decisão final continua sua, agora com o ponto fraco à vista.",
  },
  recap: [
    "Escreva a sua lista de tela fechada. A primeira ideia lida puxa as outras para perto.",
    "Gere num momento e escolha em outro, em conversas separadas.",
    "Conte ideias pelo mecanismo. Muitos nomes podem ser uma ideia só.",
    "Restrição, analogia e combinação mudam o ponto de partida. `Seja criativo` não muda nada.",
    "Critério e peso vêm antes da lista, e a nota é sua.",
    "Mostre um rascunho a alguém em um dia, com o resultado que faria você desistir já escrito.",
  ],
};
