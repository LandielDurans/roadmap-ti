import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-pensamento-critico-com-ia",
  opening:
    "Bia e Rafa são sócios num café. Ela quer contratar um entregador; ele quer entrar num aplicativo de entrega. Cada um abriu a IA em casa e perguntou se a própria ideia era boa. De manhã os dois chegam com um texto bem escrito, cheio de argumentos, dizendo que sim. Os textos se contradizem. Qual dos dois a IA acha certo?",
  goal: "No fim você faz uma pergunta que não entrega a resposta, separa fato de inferência no texto que volta, encontra o caso em que uma afirmação quebra e registra a decisão com o que mudou.",
  chapters: [
    {
      id: "a-resposta-estava-na-pergunta",
      title: "A resposta estava na pergunta",
      covers: [
        "ia-pensamento-critico-com-ia--posicao-antes",
        "ia-pensamento-critico-com-ia--argumento-contrario",
      ],
      blocks: [
        {
          k: "texto",
          text: "Nenhum dos dois. Cada um contou de quem era a ideia e perguntou se ela era boa, e um assistente tende a concordar com quem pergunta. Um estudo de 2023 encontrou esse comportamento em cinco assistentes diferentes, e parte da explicação está em nós: na hora de avaliar respostas, as pessoas preferem as que combinam com o que já pensavam. Os modelos aprenderam com essas avaliações.",
        },
        {
          k: "texto",
          text: "A primeira defesa acontece antes de abrir a IA. Escreva em três linhas o que você acha, por quê e com quanta confiança. Sem isso, o primeiro texto bem organizado que você ler vira a sua opinião, e você nem percebe a troca. Num experimento com 199 pessoas, obrigar a pensar antes de aceitar a sugestão da máquina reduziu a confiança cega nela. Os formatos que mais ajudaram foram os de que as pessoas menos gostaram. O incômodo faz parte.",
        },
        {
          k: "texto",
          text: "A segunda defesa está na pergunta. Abra uma conversa nova, apresente as opções sem dizer qual é a sua e peça o melhor caso para cada uma. Assim não há de quem concordar.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pede aprovação",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Quero contratar um entregador\npara o meu café. É uma boa ideia?",
            },
            text: "Diz de quem é a ideia, mostra o desejo e deixa as outras opções fora da conversa.",
          },
          right: {
            title: "Pede os dois lados",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Um café avalia três caminhos: entregador\npróprio, aplicativo ou não entregar.\nDê o melhor argumento para cada um e o\ncaso concreto em que cada um falha.\nNão recomende nenhum.",
            },
            text: "Inclui a opção de não fazer nada, que quase sempre é esquecida.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "pergunta-sem-resposta-embutida",
            kind: "quiz",
            level: "aquecimento",
            title: "A pergunta que não sopra a resposta",
            prompt:
              "Rafa quer testar a ideia dele de verdade. Qual destas perguntas tem mais chance de trazer algo que ele ainda não pensou?",
            options: [
              {
                text: "`Seja honesto: entrar no aplicativo é uma boa ideia para mim?`",
                correct: false,
                feedback:
                  "Pedir honestidade não apaga a dica. A frase continua mostrando de quem é a ideia e que resposta seria bem-vinda.",
              },
              {
                text: "`Por que o aplicativo é melhor que um entregador próprio?`",
                correct: false,
                feedback:
                  "A conclusão já veio na pergunta. Resta ao modelo procurar razões para ela, e ele vai achar.",
              },
              {
                text: "`Que motivos fariam um dono de café experiente recusar o aplicativo? E recusar o entregador?`",
                correct: true,
                feedback:
                  "Pede o argumento contrário para as duas opções. Ninguém aparece como dono de nenhuma, e a crítica tem de onde sair.",
              },
              {
                text: "`Finja que odeia o aplicativo e destrua essa ideia.`",
                correct: false,
                feedback:
                  "Troca um viés por outro. Encomendada, a crítica ataca até o que é bom, e fica fácil descartar tudo.",
              },
            ],
            hints: [
              "Leia cada pergunta e tente adivinhar que resposta a pessoa quer ouvir.",
              "A melhor trata as duas opções do mesmo jeito.",
            ],
            explain:
              "Se você consegue adivinhar a resposta desejada só pela pergunta, o modelo também consegue. Vale reler a sua com esse filtro antes de enviar.",
          },
        },
      ],
    },
    {
      id: "tres-tipos-de-frase",
      title: "Três tipos de frase",
      covers: [
        "ia-pensamento-critico-com-ia--fato-inferencia-opiniao",
        "ia-pensamento-critico-com-ia--premissas",
      ],
      blocks: [
        {
          k: "texto",
          text: "O texto que volta tem um tom só, seguro do começo ao fim. Por baixo dele há três materiais diferentes, e cada um se confere de um jeito.",
        },
        {
          k: "tabela",
          caption: "O que cobrar de cada frase",
          head: ["Tipo", "Exemplo", "O que você cobra"],
          rows: [
            ["Fato", "O contrato prevê taxa por pedido", "A fonte, aberta por você"],
            [
              "Inferência",
              "Logo, o entregador sai mais barato",
              "As premissas: do que isso depende?",
            ],
            ["Opinião", "Vale começar por um bairro só", "O critério: melhor para quê?"],
          ],
        },
        {
          k: "texto",
          text: "A confusão que custa caro é tratar inferência como fato. Ela costuma vir logo depois de um número verdadeiro, com um `portanto` no meio, e pega emprestada a credibilidade dele.",
        },
        {
          k: "texto",
          text: "Para treinar o olho, pegue uma resposta longa e marque F, I ou O ao lado de dez frases. Faça à mão antes de pedir que a IA classifique o próprio texto. Ela ajuda, mas também chama de fato o que deduziu com muita certeza. Um truque rápido: tente completar a frase com `como se vê em`. Se você consegue apontar o lugar, é fato. Se precisa começar com `porque`, é inferência.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "inferencia-vestida-de-fato",
            kind: "achar-linha",
            level: "pratica",
            title: "Inferência vestida de fato",
            prompt:
              "Esta resposta foi escrita para a aula. Os números das linhas 1 e 2 estão mesmo na planilha do café, e a taxa da linha 4 está no contrato. Marque as duas linhas que apresentam uma dedução como se fosse coisa sabida.",
            lang: "texto",
            code: "1. Em março o café teve 1.240 pedidos, segundo a planilha enviada.\n2. Desses, 310 foram feitos depois das 18h.\n3. Os clientes da noite querem receber em casa.\n4. O aplicativo cobra uma taxa por pedido, prevista no contrato anexado.\n5. O entregador próprio dará mais lucro que o aplicativo.\n6. Na minha avaliação, vale começar por um bairro só.",
            lines: [3, 5],
            hints: [
              "Para cada linha, pergunte onde você abriria um documento para conferir.",
              "A linha 6 avisa que é avaliação. Quais outras não avisam?",
            ],
            explain:
              "A planilha mostra que gente compra à noite. Não mostra que ela queria estar em casa: pode ser quem sai do trabalho e passa a pé. A linha 5 é uma conta que ninguém fez. A linha 6 é opinião e diz que é, então basta perguntar pelo critério.",
          },
        },
        {
          k: "texto",
          text: "Achou uma inferência? Procure as premissas, o que precisa ser verdade para ela valer. A linha 5 depende de quanto custa o entregador, de quanto o aplicativo cobra e de quantos pedidos saem por noite. Depois pergunte qual delas, se cair, derruba tudo, e confira essa primeiro. Muita resposta certa é certa para outro caso: outra cidade, outra versão, outro tamanho de empresa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "premissa-do-volume",
            kind: "numero",
            level: "pratica",
            title: "A premissa que segura tudo",
            prompt:
              "O entregador custa 120 por noite, tenha ou não pedido. O aplicativo fica com 8 de cada pedido. A partir de quantos pedidos por noite o entregador passa a custar o mesmo que o aplicativo?",
            answer: 15,
            tolerance: 0,
            unit: "pedidos",
            hints: [
              "O custo do entregador é fixo. O do aplicativo cresce 8 a cada pedido.",
              "Quantas vezes 8 cabe em 120?",
            ],
            explain:
              "São 15 pedidos por noite para empatar. Agora volte à linha 2: 310 pedidos em março, que tem 31 dias, dão 10 por noite. Mesmo que todos pedissem entrega, faltariam 5. A frase `dará mais lucro` caiu com uma divisão e um número que já estava na conversa.",
          },
        },
      ],
    },
    {
      id: "procure-onde-quebra",
      title: "Procure onde quebra",
      covers: ["ia-pensamento-critico-com-ia--contraexemplo"],
      blocks: [
        {
          k: "texto",
          text: "Palavras como `sempre`, `nunca` e `a melhor forma é` são um convite. Uma afirmação geral promete valer para todos os casos, então um só caso em que ela falha basta para derrubá-la, ou para mostrar o limite que faltava escrever. Esse caso é o contraexemplo. Procurar por ele é mais produtivo que perguntar se a frase parece certa, porque frase bem escrita sempre parece.",
        },
        {
          k: "pense",
          question:
            "A IA afirma: `responder rápido sempre deixa o cliente mais satisfeito`. Tente derrubar a frase com uma cena do café.",
          answer:
            "O cliente pergunta se o bolo tem castanha, porque é alérgico, e recebe em dez segundos um `não` de quem não foi conferir. Rápido e pior que nada. O contraexemplo não joga a ideia fora. Ele mostra a condição que faltava: rápido, desde que a resposta esteja certa. Quase toda regra boa sobrevive assim, com um limite a mais.",
        },
        {
          k: "texto",
          text: "Decida antes que resultado faria você mudar de ideia. Se nenhum faria, você está colecionando apoio. Bia pode escrever: `desisto do entregador se a média ficar abaixo de 15 pedidos por noite`. Com a frase no papel, o 10 não tem como virar `quase lá`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "construa-o-contraexemplo",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Construa o contraexemplo",
            prompt:
              "Um relatório diz: `o tempo médio de espera caiu, então a maioria dos clientes esperou menos`. Derrube a frase com dados. Preencha `antes` e `depois` com os minutos de espera dos mesmos cinco clientes, na mesma ordem, de modo que a média caia e pelo menos três deles esperem mais que antes. Use números maiores que zero. Você só precisa mudar as duas listas.",
            starter: `antes = [10, 10, 10, 10, 10]
depois = [8, 8, 8, 8, 8]

media_antes = sum(antes) / len(antes)
media_depois = sum(depois) / len(depois)
pioraram = sum(d > a for a, d in zip(antes, depois))

print("média:", media_antes, "->", media_depois)
print("esperaram mais:", pioraram, "de", len(antes))
`,
            solution: `antes = [4, 4, 4, 4, 60]
depois = [6, 6, 6, 6, 10]

media_antes = sum(antes) / len(antes)
media_depois = sum(depois) / len(depois)
pioraram = sum(d > a for a, d in zip(antes, depois))

print("média:", media_antes, "->", media_depois)
print("esperaram mais:", pioraram, "de", len(antes))
`,
            tests: [
              {
                name: "são cinco clientes nas duas listas, com espera maior que zero",
                hint: "As duas listas precisam ter cinco números positivos.",
                expr: "len(antes) == 5 and len(depois) == 5 and min(antes + depois) > 0",
                expect: "True",
              },
              {
                name: "a média caiu, como o relatório diz",
                hint: "A soma de `depois` precisa ser menor que a de `antes`.",
                expr: "sum(depois) / len(depois) < sum(antes) / len(antes)",
                expect: "True",
              },
              {
                name: "e mesmo assim a maioria esperou mais",
                hint: "Compare cliente a cliente, na mesma posição das duas listas.",
                expr: "sum(d > a for a, d in zip(antes, depois)) >= 3",
                expect: "True",
              },
            ],
            hints: [
              "Um único cliente pode puxar a média sozinho. O que acontece se ele esperava uma hora?",
              "Faça quatro clientes piorarem um pouco e um melhorar muito.",
              "Por exemplo, em `antes` quatro esperam 4 minutos e um espera 60.",
            ],
            explain:
              "Um cliente que esperava uma hora passou a esperar dez minutos, e a média despencou. Os outros quatro pioraram. O número do relatório é fato, e o `então` era inferência. Quando uma média vier acompanhada de `a maioria`, peça os dados um a um ou, pelo menos, o valor do meio da fila, a mediana.",
          },
        },
        {
          k: "texto",
          text: "A IA ajuda bastante aqui, porque lembra de casos que você não viveu. Peça assim: `dê um caso concreto em que esta afirmação falha e diga que premissa quebra nele`. Depois confira se o caso existe. Contraexemplo inventado também soa bem.",
        },
      ],
    },
    {
      id: "quanto-confiar",
      title: "Quanto confiar",
      covers: [
        "ia-pensamento-critico-com-ia--calibrar-confianca",
        "ia-pensamento-critico-com-ia--registro-de-decisao",
      ],
      blocks: [
        {
          k: "texto",
          text: "`Tenho 90% de certeza`, diz a resposta. De onde veio esse 90? É texto, produzido como o resto. Pesquisas que compararam a confiança declarada por modelos com a taxa de acerto encontraram excesso: eles se dizem mais seguros do que deveriam. Há sinais melhores. A resposta se repete em conversas novas? Traz uma fonte que você abriu? Sobreviveu ao contraexemplo? A repetição é o mais fraco dos três, porque um erro aprendido também se repete.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Aceitar porque a explicação é boa",
          text: "O mesmo experimento das 199 pessoas partiu de um incômodo: mostrar a explicação da máquina ao lado da sugestão não parecia reduzir a confiança cega, e há estudos em que ela até aumentou. Entender o argumento não é o mesmo que conferir. Refaça a conta, abra o contrato, ligue para o fornecedor.",
        },
        {
          k: "texto",
          text: "Gente erra a própria confiança do mesmo jeito, e com gente dá para medir. Anote as suas previsões com a confiança e volte depois para marcar o que aconteceu. Quem diz 90% e acerta 9 em 10 está calibrado. Quem diz 90% e acerta 6 precisa ouvir os próprios 90% como 60%.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-sua-calibragem",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quanto valem os seus 90%?",
            prompt:
              "Complete `calibragem(previsoes)`. Cada previsão é um par `(confianca, acertou)`, como `(90, True)`. Devolva um dicionário que liga cada confiança, da menor para a maior, à porcentagem de acertos naquele grupo, arredondada com `round(...)`. O código de partida já separa os grupos.",
            starter: `def calibragem(previsoes):
    grupos = {}
    for confianca, acertou in previsoes:
        grupos.setdefault(confianca, []).append(acertou)
    resultado = {}
    for confianca in sorted(grupos):
        acertos = grupos[confianca]
        # troque a confiança declarada pela porcentagem que aconteceu
        resultado[confianca] = confianca
    return resultado


minhas = [(90, True), (90, False), (90, True), (60, True), (60, False)]
print(calibragem(minhas))
`,
            solution: `def calibragem(previsoes):
    grupos = {}
    for confianca, acertou in previsoes:
        grupos.setdefault(confianca, []).append(acertou)
    resultado = {}
    for confianca in sorted(grupos):
        acertos = grupos[confianca]
        resultado[confianca] = round(100 * sum(acertos) / len(acertos))
    return resultado


minhas = [(90, True), (90, False), (90, True), (60, True), (60, False)]
print(calibragem(minhas))
`,
            tests: [
              {
                name: "dois acertos em três, com 90 declarado, dão 67",
                hint: "`sum(acertos)` conta os `True`. Divida pelo total do grupo e multiplique por 100.",
                expr: "calibragem([(90, True), (90, False), (90, True)])",
                expect: "{90: 67}",
              },
              {
                name: "os grupos saem da menor confiança para a maior",
                expr: "calibragem([(80, True), (50, False), (50, True)])",
                expect: "{50: 50, 80: 100}",
              },
              {
                name: "quem nunca acertou recebe 0, não a confiança declarada",
                expr: "calibragem([(99, False), (99, False)])",
                expect: "{99: 0}",
              },
              {
                name: "sem previsões, dicionário vazio",
                expr: "calibragem([])",
                expect: "{}",
              },
            ],
            hints: [
              "Cada grupo é uma lista de `True` e `False`. Somar a lista conta os acertos.",
              "A conta é acertos divididos pelo tamanho da lista, vezes 100.",
              "`round(100 * sum(acertos) / len(acertos))`",
            ],
            explain:
              "Com três previsões o número ainda balança muito. Com trinta, ele começa a dizer algo sobre você. Dá para usar a mesma função com as respostas da IA: anote a confiança que ela declarou, confira na fonte e veja quanto valem os 90% dela no seu assunto.",
          },
        },
        {
          k: "texto",
          text: "Para comparar a previsão com o resultado, ela precisa estar escrita. É o papel do registro de decisão, meia página com a pergunta, a sua posição inicial, o que a IA trouxe, o que você verificou, a decisão e a data para rever. A linha mais reveladora é `o que mudou`. Se ela vive vazia, você consulta a IA e não ouve. Se ela vive cheia, quem está decidindo é a IA.",
        },
      ],
    },
    {
      id: "quando-fechar-a-aba",
      title: "Quando fechar a aba",
      covers: ["ia-pensamento-critico-com-ia--quando-pensar-sem-ia"],
      blocks: [
        {
          k: "texto",
          text: "Há horas em que o melhor uso da IA é nenhum. Quando você está aprendendo algo que terá de fazer sozinho, o esforço é a parte que ensina, e entregá-lo é entregar a aula. Quando a decisão envolve valores, ou uma pessoa que você conhece e o modelo não, ele responde com o caso médio, e o seu não é médio. Quando você ainda não sabe o que quer, qualquer resposta organizada ocupa o lugar do desejo. E quando conferir dá mais trabalho que fazer, a conta não fecha.",
        },
        {
          k: "texto",
          text: "Nada disso proíbe a ferramenta depois. Pense primeiro, escreva o que concluiu e chame a IA para procurar furo. A ordem é o que protege.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "comecar-sem-ela",
            kind: "quiz",
            level: "aquecimento",
            title: "Começar sem ela",
            prompt:
              "Cinco tarefas da semana de Bia. Marque as que ela deveria começar sozinha, com a IA fechada.",
            options: [
              {
                text: "Aprender a calcular o custo de um prato, que ela fará toda semana",
                correct: true,
                feedback:
                  "Ela vai precisar dessa conta de cabeça, na frente do fornecedor. Depois de fazer duas, vale pedir que a IA confira.",
              },
              {
                text: "Achar as três cláusulas de multa num contrato de vinte páginas",
                correct: false,
                feedback:
                  "É busca com conferência barata: o trecho está ali para ela ler. Bom uso da ferramenta.",
              },
              {
                text: "Decidir se mantém o atendente que vive um momento difícil em casa",
                correct: true,
                feedback:
                  "Ela conhece a pessoa e a história. O modelo só teria um resumo, e a responsabilidade não se divide com ele.",
              },
              {
                text: "Escrever o que ela quer do café daqui a cinco anos",
                correct: true,
                feedback:
                  "Se ela ler primeiro um plano pronto, vai discordar ou concordar com ele em vez de descobrir o dela.",
              },
              {
                text: "Passar a escala de horários de um papel para uma tabela",
                correct: false,
                feedback:
                  "Trabalho mecânico, fácil de conferir com o papel ao lado. Não há julgamento a proteger.",
              },
            ],
            hints: [
              "Pergunte o que se perde se a primeira versão vier pronta: tempo ou julgamento?",
              "São três. Uma é aprendizado, uma é sobre uma pessoa e uma é sobre o que ela quer.",
            ],
            explain:
              "O critério não é a dificuldade. A cláusula de contrato é mais difícil que a escala, e as duas podem ir para a IA, porque conferir é barato. As outras três formam a própria Bia, que é quem vai responder por elas.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "registro-de-decisao",
    kind: "texto",
    level: "desafio",
    title: "O registro de uma decisão",
    prompt:
      "Escreva o registro de uma decisão sua desta semana. Se preferir, use a do café: 10 pedidos por noite na planilha, 15 para empatar o entregador, e a IA dizendo que o entregador dará mais lucro. Use um rótulo por linha: `Pergunta`, sem mostrar preferência; `Posição inicial`, com a confiança em porcentagem; `Fato`, com a fonte que você abriu; `Inferência`; `Premissa` que derruba tudo se cair; `O que mudou`; `Decisão`; `Rever em`, com a data e o resultado que faria você mudar de ideia.",
    starter: "Perguntei para a IA e ela disse que o entregador dá mais lucro. Vamos contratar.",
    rules: [
      {
        name: "Pergunta neutra, com mais de uma opção",
        must: ["pergunta[^\\n]*:.*(\\bou\\b|entre)"],
        mustNot: ["pergunta\\s*:.*(minha ideia|meu plano|é (uma )?boa)"],
        fix: "Escreva a pergunta com as opções lado a lado, sem dizer qual é a sua.",
      },
      {
        name: "Posição inicial com confiança",
        must: ["posi[çc][ãa]o[^\\n]*\\d{1,3}\\s?%"],
        fix: "Na mesma linha da posição, diga quanto você confiava nela antes de consultar a IA.",
      },
      {
        name: "Fato com a fonte",
        must: [
          "fatos?[^\\n]*:.*(planilha|contrato|página|documento|site|relatório|nota|segundo|conforme|fonte|medi|contei|extrato)",
        ],
        fix: "Um fato leva a fonte na mesma linha. Se não há fonte, ele é inferência.",
      },
      {
        name: "Inferência reconhecida como tal",
        must: ["infer[êe]ncias?[^\\n]*:"],
        fix: "Escolha uma dedução da resposta e chame pelo nome.",
      },
      {
        name: "A premissa que segura tudo",
        must: ["premissa[^\\n]*:"],
        fix: "O que precisa ser verdade para a inferência valer?",
      },
      {
        name: "O que mudou, mesmo que seja nada",
        must: ["o que mudou[^\\n]*:"],
        fix: "Compare com a posição inicial. `Nada, porque...` também é resposta.",
      },
      {
        name: "Decisão tomada",
        must: ["decis[ãa]o[^\\n]*:"],
        fix: "Falta a linha da decisão.",
      },
      {
        name: "Data para rever e o que faria mudar de ideia",
        must: ["rever em[^\\n]*\\d[\\s\\S]*(\\bse\\b|caso|quando)"],
        fix: "Ponha uma data e a condição que mudaria a decisão.",
      },
      {
        name: "Cabe em uma página",
        minChars: 350,
        maxChars: 2000,
        fix: "Entre 350 e 2.000 caracteres.",
      },
    ],
    model:
      "Pergunta: contratar um entregador, entrar no aplicativo ou não entregar à noite?\nPosição inicial: contratar o entregador, com 80% de confiança, porque a taxa do aplicativo me parecia alta.\nFato: foram 310 pedidos depois das 18h em março, segundo a planilha do caixa. São 10 por noite.\nInferência: o entregador dá mais lucro que o aplicativo. Foi dito como certo, e era dedução.\nPremissa que derruba tudo: sair pelo menos 15 pedidos por noite, o ponto em que os dois custos empatam.\nO que mudou: minha confiança no entregador caiu para 20%. Eu não tinha feito a conta por noite.\nDecisão: testar o aplicativo por um mês, sem contratar ninguém.\nRever em: 30 de abril. Se passar de 15 pedidos por noite em três semanas seguidas, volto a pensar no entregador.",
    hints: [
      "Comece pela posição inicial. Se ela já mudou, escreva a que você tinha antes de ler a resposta.",
      "Para achar a premissa, complete a frase: isso só é verdade se...",
      "Siga os rótulos na ordem do enunciado, uma ou duas frases em cada um.",
    ],
    explain:
      "A plataforma viu os rótulos. Agora leia o seu registro como se fosse de outra pessoa. A fonte do fato foi aberta mesmo? A condição de `Rever em` é um número ou uma sensação? Guarde a página e volte na data marcada. Cinco registros depois, você vai saber em que tipo de assunto a sua primeira impressão costuma valer e em qual ela engana.",
  },
  recap: [
    "Escreva a sua posição antes de perguntar, com a confiança. Depois é tarde para saber o que era seu.",
    "Pergunta que mostra o dono da ideia recebe concordância. Peça o melhor argumento de cada opção.",
    "Fato pede fonte, inferência pede premissas, opinião pede critério.",
    "Um contraexemplo derruba uma regra geral. Decida antes o que faria você mudar de ideia.",
    "Confiança declarada, sua ou do modelo, só vale depois de comparada com os acertos.",
    "Comece sem a IA o que forma o seu julgamento, e chame a ferramenta para achar furo.",
  ],
};
