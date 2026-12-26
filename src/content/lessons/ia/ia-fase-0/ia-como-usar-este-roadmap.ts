import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-como-usar-este-roadmap",
  opening:
    "Você salvou quarenta vídeos sobre IA: os prompts secretos, a ferramenta que aposentou a anterior, o curso de um fim de semana. Na segunda-feira pedem a lista de prazos da reunião do condomínio. A IA lê a ata e devolve quatro prazos em oito segundos, num texto limpo. Você encaminha. Um deles vai custar uma multa. Qual dos quarenta vídeos ensinava a perceber?",
  goal: "No fim você escolhe até onde ir nesta trilha, lê um anúncio de IA separando medição de propaganda, registra as suas provas num caderno e decide com elas em que tipo de tarefa a IA já merece a sua confiança.",
  chapters: [
    {
      id: "quatro-prazos",
      title: "Quatro prazos, uma multa",
      covers: ["ia-como-usar-este-roadmap--pratica-com-tarefas-reais"],
      blocks: [
        {
          k: "texto",
          text: "A resposta tinha a cara de uma resposta certa: datas em ordem, frases curtas, nenhum erro de português. A IA escreve assim quando acerta e quando erra. O texto não avisa. Quem percebe é quem já sabe o que devia estar ali.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-prazo-que-custa-multa",
            kind: "achar-linha",
            level: "aquecimento",
            title: "O prazo que custa a multa",
            prompt:
              "Na ata estava escrito:\n- Jô traz o orçamento da pintura até 12 de maio.\n- Vistoria do elevador em 20 de maio, às 9h.\n- O contrato da faxina acaba em 31 de maio. Quem quiser sair avisa um mês antes, ou paga multa.\n- Festa junina em 14 de junho, se o salão for liberado.\nEsta é a lista que a IA devolveu, escrita para a aula. Marque a linha que faz o condomínio pagar a multa se alguém a seguir.",
            lang: "texto",
            code: "12 de maio: Jô entrega o orçamento da pintura.\n20 de maio, 9h: vistoria do elevador.\n31 de maio: avisar a empresa se quiser encerrar a faxina.\n14 de junho: festa junina, se o salão for liberado.",
            lines: [3],
            hints: [
              "Compare cada linha com a ata. Três delas dizem a mesma coisa com outras palavras.",
              "Se o contrato acaba no fim de maio, em que mês vence o prazo para avisar?",
            ],
            explain:
              "O aviso precisava sair até o fim de abril. A IA juntou duas datas numa só: a do fim do contrato e a do aviso. Você achou o erro porque tinha a ata na mão e sabe o que significa avisar um mês antes. Num assunto desconhecido, a mesma linha passaria.",
          },
        },
        {
          k: "texto",
          text: "Daí sai a primeira regra desta trilha: treine com tarefas que você já sabe corrigir. Escolha de cinco a dez, tiradas da sua semana. Uma tarefa serve quando cumpre três condições. Você já a faz sem ajuda. A resposta certa existe e está ao seu alcance. Conferir leva poucos minutos.",
        },
        {
          k: "texto",
          text: "Com elas você descobre três coisas que nenhum vídeo conta: em que tipo de pedido o modelo acerta quase sempre, em qual tropeça e que informação você esqueceu de dar. Depois disso, levar a ferramenta para um assunto novo deixa de ser um salto no escuro. Você já sabe onde ela costuma escorregar e confere ali primeiro.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Tarefa sua, dados dos outros",
          text: "Antes de colar uma ata, uma planilha ou um e-mail, troque nome, telefone e documento de outras pessoas por letras. O teste funciona igual, e ninguém foi parar num servidor sem saber. O tópico de privacidade, ainda nesta fase, mostra como fazer isso direito.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tarefas-que-ensinam",
            kind: "quiz",
            level: "aquecimento",
            title: "Quais entram na sua lista?",
            prompt:
              "Você está montando a lista de tarefas para testar a IA. Marque as que servem, pelas três condições acima.",
            options: [
              {
                text: "Tirar os prazos de uma ata que você mesmo escreveu",
                correct: true,
                feedback:
                  "Você sabe quantos prazos há e o que cada um quer dizer. A conferência leva um minuto.",
              },
              {
                text: "Explicar uma lei que ninguém da sua casa leu",
                correct: false,
                feedback:
                  "Pode ser útil um dia, com a lei aberta ao lado. Para treinar agora, não: você não teria como dizer se a explicação está certa.",
              },
              {
                text: "Somar os gastos de um mês que já está fechado na planilha",
                correct: true,
                feedback:
                  "O total certo já existe. E é um bom teste, porque conta feita de cabeça é um ponto fraco desses modelos.",
              },
              {
                text: "Dizer se a loja vai vender mais em julho",
                correct: false,
                feedback:
                  "Hoje ninguém tem a resposta. Você só julgaria se o texto parece convincente, que é justamente o que não prova nada.",
              },
              {
                text: "Reescrever um aviso que já foi aprovado e publicado",
                correct: true,
                feedback:
                  "A versão aprovada é a sua régua. Compare as duas e veja o que se perdeu.",
              },
            ],
            hints: [
              "Para cada uma, pergunte: onde está a resposta certa neste momento?",
              "São três. Nas outras duas, você só teria a palavra da própria IA.",
            ],
            explain:
              "O critério não é a dificuldade nem a importância. É existir uma resposta certa fora do chat. Guarde as tarefas escolhidas, porque as mesmas voltam no fim da fase 1, quando você vai comparar os seus pedidos de hoje com os de lá.",
          },
        },
      ],
    },
    {
      id: "o-que-dura",
      title: "O que dura e o que vence",
      covers: ["ia-como-usar-este-roadmap--fundamento-antes-de-ferramenta"],
      blocks: [
        {
          k: "texto",
          text: "Em outubro de 2026, a API do Claude, a porta que liga um programa ao modelo, ganhou uma versão nova. Nela, o pedido que traz o parâmetro `temperature` volta com erro. Quem tinha decorado o valor ideal para aquele campo perdeu a anotação. Quem tinha entendido o que ele fazia, abrir ou fechar o sorteio da próxima palavra, continua sabendo por que duas respostas saem diferentes.",
        },
        {
          k: "texto",
          text: "É essa a diferença entre fundamento e ferramenta. O modelo lê o texto em pedaços chamados tokens. Ele só enxerga o que está no contexto, ou seja, no texto que recebeu. Ele pode afirmar algo falso com calma. Você precisa medir para saber se melhorou. Tudo isso vale em qualquer marca. Nome de botão, limite do plano e modelo da vez mudam sem aviso, e a memória da própria IA sobre eles envelhece junto.",
        },
        {
          k: "tabela",
          caption: "Onde gastar o seu tempo de estudo",
          head: ["Dura anos", "Vence em meses"],
          rows: [
            ["Como o modelo gera uma resposta", "Qual modelo está na frente"],
            ["Como dizer o que você quer", "Onde fica o botão de anexar"],
            ["Como conferir o que voltou", "Quantas mensagens o plano permite"],
            ["Como comparar duas versões", "Que recurso chegou esta semana"],
          ],
        },
        {
          k: "texto",
          text: "Estude a coluna da esquerda. A da direita, consulte na página oficial do produto na hora em que precisar. Se anotar algo dela, ponha a data ao lado: anotação sem data parece verdade para sempre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-buscar-a-resposta",
            kind: "associar",
            level: "pratica",
            title: "Onde está a resposta?",
            prompt: "Quatro dúvidas da mesma semana. Ligue cada uma ao lugar que a resolve.",
            pairs: [
              {
                left: "Quantos arquivos cabem por mensagem na minha conta?",
                right: "A página oficial do produto, aberta hoje",
              },
              {
                left: "Por que duas pessoas recebem textos diferentes para o mesmo pedido?",
                right: "O funcionamento do modelo, que você estuda uma vez",
              },
              {
                left: "O prazo que ele tirou do contrato está certo?",
                right: "O documento de origem, na cláusula citada",
              },
              {
                left: "O meu pedido novo é melhor que o antigo?",
                right: "As suas tarefas conhecidas, rodadas com os dois",
              },
            ],
            hints: [
              "Separe primeiro: o que muda de um mês para outro e o que vale em qualquer marca?",
              "Nenhuma das quatro se resolve perguntando à própria IA se ela tem certeza.",
            ],
            explain:
              "Repare que só uma das quatro pedia conhecimento sobre um produto. As outras três dependem de mecanismo, de fonte e de medição. É por isso que a fase 0 quase não fala de botões.",
          },
        },
      ],
    },
    {
      id: "ate-onde-ir",
      title: "Até onde ir",
      covers: ["ia-como-usar-este-roadmap--tres-caminhos"],
      blocks: [
        {
          k: "texto",
          text: "Esta trilha é comprida, e você não precisa dela inteira. As fases 0, 1 e 2 são a base de todos. A partir dali o caminho depende do que você vai entregar.",
        },
        {
          k: "diagrama",
          caption: "Cada caminho contém o anterior. Ninguém pula a base.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              {
                label: "Fases 0 a 2: usar",
                text: "Textos, resumos, planilhas e pesquisa no trabalho. Não pede programação.",
              },
              {
                label: "Até a 4: programar com ela",
                text: "O Claude Code, que edita o seu projeto, e a API, que põe o modelo dentro do seu programa.",
              },
              {
                label: "Até a 10: construir sistemas",
                text: "RAG, GraphRAG, agentes e produção.",
              },
            ],
          },
        },
        {
          k: "texto",
          text: "Três nomes desse último caminho aparecem em todo anúncio. RAG é o modelo responder com base nos seus documentos: um programa busca os trechos certos e os entrega junto com a pergunta. GraphRAG faz o mesmo com um mapa de relações, do tipo quem é sócio de quem. Agente é o modelo usando ferramentas e decidindo o próximo passo. Produção é manter isso no ar, com segurança e medição, para gente que depende do sistema. As fases 11 a 13 vão mais fundo, para quem quer construir os próprios modelos.",
        },
        {
          k: "texto",
          text: "Decida pelo que você vai entregar nos próximos três meses. Escolher o caminho mais longo porque ele soa avançado é a receita mais comum de abandono. Subir depois custa pouco, porque a base é a mesma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-pessoas-tres-paradas",
            kind: "lacunas",
            level: "pratica",
            title: "Três pessoas, três paradas",
            prompt:
              "Todos começam na fase 0. Escreva em cada lacuna o número da última fase que a pessoa precisa fazer agora.",
            lang: "texto",
            template:
              "Renata escreve relatórios e não programa.\nVai até a fase {{1}}.\n\nLia vai manter no ar um sistema que responde\nà empresa toda com base em 2 mil manuais.\nVai até a fase {{2}}.\n\nDavi programa e quer um botão de resumo\nno aplicativo dele, sem documentos nem agentes.\nVai até a fase {{3}}.",
            blanks: [
              { accept: ["2", "dois", "fase 2"], ignoreCase: true },
              { accept: ["10", "dez", "fase 10"], ignoreCase: true },
              { accept: ["4", "quatro", "fase 4"], ignoreCase: true },
            ],
            hints: [
              "Olhe o verbo de cada caminho no diagrama: usar, programar, construir sistemas.",
              "O botão do Davi chama o modelo pela API. O sistema da Lia usa documentos e precisa ficar no ar.",
            ],
            explain:
              "Renata pode ignorar a palavra RAG sem culpa. Davi não precisa montar um agente para resumir um texto. Lia precisa de quase tudo, inclusive da parte menos vistosa, que é manter o sistema medido e seguro. Agora escreva a sua linha: o que você vai entregar em três meses e em que fase isso para.",
          },
        },
      ],
    },
    {
      id: "o-anuncio",
      title: "O anúncio, linha por linha",
      covers: ["ia-como-usar-este-roadmap--ler-anuncio-com-criterio"],
      blocks: [
        {
          k: "texto",
          text: "Um vídeo de lançamento mostra a ferramenta acertando. Isso prova que ela acertou uma vez, no caso que a empresa escolheu mostrar. Chama-se demonstração. Medição é outra coisa: muitos casos, um critério escrito antes, um número no fim e algo com que comparar. Quatro perguntas separam as duas.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Medido em que tarefa? Acertar questão de prova não garante acertar ata de condomínio.",
            "Medido por quem? A empresa pode medir direito, mas ela escolhe o que publica.",
            "Comparado a quê? Melhor que a versão do ano passado não é melhor que a sua planilha.",
            "Já existe para mim? Muito recurso chega antes a um plano, a um país ou a uma lista de espera.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "parece-prova",
            kind: "achar-linha",
            level: "pratica",
            title: "Parece prova e não é",
            prompt:
              "O produto e o anúncio foram inventados para a aula. Duas linhas parecem prova e não medem nada: uma mostra um caso só, a outra repassa a opinião de quem gostou. Marque as duas.",
            lang: "texto",
            code: "Ata Veloz: a IA que lê a ata por você.\nNo vídeo, uma ata de 40 páginas vira resumo em 9 segundos.\nEm 200 atas de condomínio, errou 2 prazos em cada 100.\nA versão anterior errava 4 em cada 100, nas mesmas atas.\nQuem testou diz que não volta atrás.\nO teste foi feito pela nossa equipe.\nA lista de prazos já está em todos os planos.\nA leitura de áudio chega em breve para contas selecionadas.",
            lines: [2, 5],
            hints: [
              "Procure o número de casos. Quais linhas não têm nenhum, ou têm um só?",
              "A linha 6 responde a uma das quatro perguntas. As linhas 7 e 8 respondem a outra.",
            ],
            explain:
              "A linha 2 é uma demonstração, e rapidez não diz se o resumo prestava. A 5 é depoimento. As linhas 3, 4 e 6, juntas, formam uma medição que dá para discutir: tarefa, quantidade, comparação e autor. A 6 pede cautela, porque a empresa corrigiu a própria prova. A 8 avisa que aquele recurso ainda não é seu.",
          },
        },
        {
          k: "texto",
          text: "Quando a nota vem de uma prova pública, um benchmark, há mais uma dúvida. As questões circulam na internet e podem ter entrado no material de treino. Aí o modelo está lembrando, e você não sabe como ele se sai no que nunca viu. As suas tarefas não têm esse problema: ninguém publicou a ata do seu prédio.",
        },
        {
          k: "texto",
          text: "Do anúncio do Ata Veloz sobrou um número: errava 4 em cada 100 e passou a errar 2. O folheto vai dizer que os erros caíram pela metade. É verdade, e ainda falta a sua quantidade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "metade-de-quanto",
            kind: "numero",
            level: "pratica",
            title: "Metade de quanto?",
            prompt:
              "Você tira 25 prazos de atas por mês. A versão anterior errava 4 prazos em cada 100, e a nova erra 2 em cada 100. Em média, quantos erros por mês a troca evita no seu caso?",
            answer: 0.5,
            tolerance: 0,
            unit: "erros",
            hints: [
              "Calcule quantos erros você teria por mês com cada versão.",
              "Com a anterior, 4 em cada 100 dá 1 erro em 25 prazos.",
            ],
            explain:
              "De 1 erro por mês para meio erro: um a menos a cada dois meses. Se um prazo perdido custa uma multa, pode valer. Se a troca obriga a refazer todo o seu processo, talvez não. A metade do anúncio só vira decisão depois de multiplicada pelo seu volume e pelo custo do erro.",
          },
        },
        {
          k: "texto",
          text: "A média esconde mais uma armadilha. Um modelo pode subir na nota geral e piorar justamente no que você faz todo dia. No próximo exercício o programa já está pronto. Você não precisa saber programar: troque os números indicados, rode e leia o resultado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-vencedor-da-media",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O vencedor da média não é o seu",
            prompt:
              "As notas são acertos em cada 100, inventadas para o exercício. Com uma tarefa de cada tipo, o modelo novo ganha. Ponha o seu mês no lugar:\n- em `por_mes`, 4 resumos, 1 tradução e 25 listas de prazos;\n- em `trocar`, escreva `sim` ou `não` depois de rodar e ver quem ganha com esses números.",
            starter: `# mude só estas linhas
por_mes = {"resumo": 1, "tradução": 1, "prazos": 1}
trocar = "sim"

# daqui para baixo está pronto
notas = {
    "novo": {"resumo": 96, "tradução": 95, "prazos": 78},
    "atual": {"resumo": 80, "tradução": 82, "prazos": 90},
}


def nota(modelo):
    pontos = sum(notas[modelo][t] * por_mes[t] for t in por_mes)
    return pontos / sum(por_mes.values())


for modelo in notas:
    print(modelo, round(nota(modelo), 1))
print("trocar?", trocar)
`,
            solution: `# mude só estas linhas
por_mes = {"resumo": 4, "tradução": 1, "prazos": 25}
trocar = "não"

# daqui para baixo está pronto
notas = {
    "novo": {"resumo": 96, "tradução": 95, "prazos": 78},
    "atual": {"resumo": 80, "tradução": 82, "prazos": 90},
}


def nota(modelo):
    pontos = sum(notas[modelo][t] * por_mes[t] for t in por_mes)
    return pontos / sum(por_mes.values())


for modelo in notas:
    print(modelo, round(nota(modelo), 1))
print("trocar?", trocar)
`,
            tests: [
              {
                name: "as quantidades são as do seu mês",
                hint: "São 4 resumos, 1 tradução e 25 listas de prazos.",
                expr: '[por_mes["resumo"], por_mes["tradução"], por_mes["prazos"]]',
                expect: "[4, 1, 25]",
              },
              {
                name: "a decisão segue o resultado do seu mês",
                hint: "Rode de novo com as suas quantidades e compare as duas notas antes de responder.",
                expr: 'trocar.strip().lower() in ("não", "nao")',
                expect: "True",
              },
              {
                name: "as notas dos dois modelos ficaram como estavam",
                hint: "Só as duas primeiras linhas mudam. As notas são o resultado da medição.",
                expr: '[notas["novo"], notas["atual"]] == [{"resumo": 96, "tradução": 95, "prazos": 78}, {"resumo": 80, "tradução": 82, "prazos": 90}]',
                expect: "True",
              },
            ],
            hints: [
              "Cada número de `por_mes` fica depois dos dois-pontos, ao lado do nome da tarefa.",
              "Com o seu mês, o novo cai para 81.0 e o atual vai a 88.4.",
              '`por_mes = {"resumo": 4, "tradução": 1, "prazos": 25}` e `trocar = "não"`.',
            ],
            explain:
              "Com uma tarefa de cada, o novo ganha por 89.7 a 84.0. Com o seu mês, perde por 81.0 a 88.4, porque 25 das suas 30 tarefas são listas de prazos, onde ele piorou. O ranking não mentiu. Ele respondeu à pergunta de outra pessoa.",
          },
        },
      ],
    },
    {
      id: "caderno-de-provas",
      title: "Um caderno que lembra por você",
      covers: ["ia-como-usar-este-roadmap--caderno-de-provas"],
      blocks: [
        {
          k: "texto",
          text: "Depois de vinte testes, a memória guarda o acerto espantoso e o erro ridículo. O resto some, e é no resto que está a informação. Um caderno de provas resolve. Pode ser planilha, arquivo de texto ou papel, desde que toda entrada tenha os mesmos campos.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma entrada",
          code: "Tarefa: tirar os prazos da ata de abril\nPedido: liste os prazos desta ata\nModelo e data: o do meu plano, 4 de maio\nResposta: 4 prazos\nVeredito: parcial. Faltou o prazo para avisar a faxina\nMudar: pedir também os prazos escondidos em condições",
          notes: [
            {
              from: 2,
              text: "Copiado inteiro, do jeito que foi enviado. Pedido resumido não se repete.",
            },
            {
              from: 3,
              text: "O modelo muda por trás do mesmo aplicativo. Sem a data, o resultado não se compara com nada.",
            },
            {
              from: 5,
              text: "Uma palavra entre três, certo, parcial ou errado, e o motivo em uma linha.",
            },
            {
              from: 6,
              text: "A única linha que olha para a frente. É ela que melhora o próximo pedido.",
            },
          ],
        },
        {
          k: "texto",
          text: "O campo mais pulado é o veredito, porque obriga você a abrir a fonte. O segundo é o do modelo. Em um mês, com umas trinta entradas, o caderno responde perguntas que lista nenhuma de prompts prontos responde: em que tarefa posso confiar, o que eu sempre esqueço de dizer, a versão nova melhorou ou piorou para mim.",
        },
        {
          k: "pense",
          question:
            "O caderno mostra dez provas de resumo, todas certas. Na décima primeira, o resumo inventa um valor. O que você escreve em `Mudar:`?",
          answer:
            "Primeiro procure o que a décima primeira tinha de diferente. O texto era mais longo? Faltava o valor na origem, e o pedido exigia um? Se você acha a diferença, ela vira a mudança: dizer no pedido o que fazer quando o dado não existe, por exemplo. Se não acha, anote isso também. Dez acertos não prometem o próximo, e é por essa razão que a conferência diminui e não acaba.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-sua-primeira-entrada",
            kind: "texto",
            level: "pratica",
            title: "A sua primeira entrada",
            prompt:
              "Abra o assistente que você usa, rode agora uma das suas tarefas conhecidas e registre o que aconteceu. Se não puder abrir, registre a história da multa da faxina. Escreva uma linha para cada campo, começando pelo nome dele:\n- `Tarefa:` e `Pedido:`, com o texto que foi enviado;\n- `Modelo e data:`, com o dia;\n- `Veredito:`, com certo, parcial ou errado e o motivo;\n- `Mudar:`, o que você faria diferente no próximo pedido.",
            starter: "Pedi os prazos e ficou bom.",
            rules: [
              {
                name: "Tarefa e Pedido preenchidos",
                must: [
                  "^\\W{0,6}tarefa[^\\n:]{0,20}:[^\\n]{6,}",
                  "^\\W{0,6}pedido[^\\n:]{0,20}:[^\\n]{6,}",
                ],
                fix: "Uma linha com `Tarefa:` e outra com `Pedido:`, as duas com o que você fez de verdade.",
              },
              {
                name: "Modelo e dia do teste",
                must: [
                  "^\\W{0,6}modelo[^\\n:]{0,20}:[^\\n]*(\\d|hoje|ontem|segunda|terça|quarta|quinta|sexta|sábado|domingo|primeiro|janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)",
                ],
                fix: "Na linha de `Modelo e data:`, diga o modelo ou o aplicativo e o dia em que rodou.",
              },
              {
                name: "Veredito com motivo",
                must: [
                  "^\\W{0,6}veredito[^\\n:]{0,20}:[^\\n]*(cert[oa]|parcial|errad[oa]|acert|err(ou|o))[^\\n]{8,}",
                ],
                fix: "Escolha certo, parcial ou errado e diga por quê na mesma linha.",
              },
              {
                name: "O que mudar no próximo pedido",
                must: ["^\\W{0,6}muda[^\\n:]{0,25}:[^\\n]{8,}"],
                fix: "Falta a linha de `Mudar:`. Se saiu perfeito, diga o que você manteria e com que caso mais difícil vai testar.",
              },
            ],
            model:
              "Tarefa: tirar os prazos da ata de abril\nPedido: liste os prazos desta ata\nModelo e data: o do plano gratuito, 4 de maio\nVeredito: errado, porque mandou avisar a empresa da faxina no dia em que o contrato acaba\nMudar: pedir que separe a data do evento da data limite para agir",
            hints: [
              "Comece copiando o pedido inteiro da tela do assistente. Os outros campos saem dele.",
              "No veredito, compare com a resposta que você já conhecia e escreva a primeira diferença que achou.",
            ],
            explain:
              "Seis meses depois, essa entrada ainda dá para repetir: o pedido está inteiro e a resposta certa está na ata. É isso que a transforma em prova. `Pedi os prazos e ficou bom` só registra um humor.",
          },
        },
      ],
    },
    {
      id: "tutora",
      title: "Tutora, sem gabarito",
      covers: ["ia-como-usar-este-roadmap--ia-como-tutora"],
      blocks: [
        {
          k: "texto",
          text: "Falta decidir como usar a IA para aprender o resto da trilha. Há uma medida boa sobre isso. Pesquisadores acompanharam quase mil alunos do ensino médio na Turquia, que estudaram matemática com IA ou sem ela, e publicaram o resultado em 2025, na revista científica PNAS. Na prova feita sem a ferramenta, quem tinha estudado com um chat comum foi 17% pior que quem nunca usou IA. Com uma versão preparada para dar pistas em vez da resposta, quase todo o prejuízo sumiu.",
        },
        {
          k: "texto",
          text: "O chat era parecido nos dois grupos. Mudava quem fazia o esforço. A versão com pistas também recebia, preparados pelos professores, a solução e os erros comuns de cada exercício, o que o seu chat não tem. A ideia dá para copiar com um pedido e com uma ordem: a sua tentativa vem primeiro. O resultado, ninguém mediu no seu caso.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pede o gabarito",
            verdict: "evite",
            code: { lang: "texto", code: "Resolve o exercício 4\ne explica." },
            text: "Você lê a explicação, concorda com tudo e fecha a aba achando que aprendeu.",
          },
          right: {
            title: "Pede uma pista",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Exercício 4. Tentei assim: [...]\nCheguei a 12 e o livro diz 15.\nNão resolva. Faça uma pergunta que\nme leve ao passo em que errei.",
            },
            text: "A IA recebe o seu raciocínio, e quem acha o erro é você.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-sessao-de-estudo",
            kind: "ordenar",
            level: "pratica",
            title: "Uma sessão de estudo",
            prompt:
              "Ponha em ordem uma sessão em que a IA ajuda sem tirar o esforço de você. O tema é qualquer tópico desta trilha.",
            items: [
              "Resolver sozinho até travar, com o chat fechado",
              "Escrever onde travou e o que já tentou",
              "Mandar essa anotação à IA e pedir só uma pista",
              "Terminar o exercício usando a pista",
              "Explicar a solução pronta com as suas palavras",
              "Pedir à IA que aponte o erro nessa explicação",
              "Refazer outro parecido uma semana depois, sem ajuda",
            ],
            hints: [
              "Cada passo usa o que o anterior produziu. A pista pede uma anotação, e a anotação pede uma tentativa.",
              "Você só consegue explicar a solução depois de ter uma.",
            ],
            explain:
              "O último passo é o que conta. No estudo da Turquia, quem usou o chat comum também ia bem enquanto tinha o chat. A diferença apareceu quando ele saiu da mesa.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "em-que-confiar",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Em que ela já merece confiança?",
    prompt:
      "Um mês de caderno, com doze provas. Quatro ainda estão com `?`. Dê o veredito de cada uma, `certo`, `parcial` ou `errado`, e escreva `fora` na que não serve de prova:\n- prova 3: a soma certa é 1.284, e a IA respondeu 1.248;\n- prova 6: a ata tem cinco prazos, e a IA trouxe quatro, todos corretos;\n- prova 9: os três pontos que você esperava estão no resumo, sem nada inventado;\n- prova 10: a IA explicou uma lei, e ninguém aí conhece a resposta certa.\nDepois deixe em `liberados` só os tipos que passam na sua regra: pelo menos três provas, todas com `certo`.",
    starter: `provas = [
    ("conta", "certo"),    # 1
    ("conta", "certo"),    # 2
    ("conta", "?"),        # 3
    ("prazos", "certo"),   # 4
    ("prazos", "certo"),   # 5
    ("prazos", "?"),       # 6
    ("resumo", "certo"),   # 7
    ("resumo", "certo"),   # 8
    ("resumo", "?"),       # 9
    ("lei", "?"),          # 10
    ("carta", "certo"),    # 11
    ("carta", "certo"),    # 12
]
liberados = ["conta", "prazos", "resumo", "lei", "carta"]

# daqui para baixo está pronto
for tipo in ["conta", "prazos", "resumo", "lei", "carta"]:
    print(tipo, [v for t, v in provas if t == tipo])
print("uso com conferência rápida:", liberados)
`,
    solution: `provas = [
    ("conta", "certo"),    # 1
    ("conta", "certo"),    # 2
    ("conta", "errado"),   # 3
    ("prazos", "certo"),   # 4
    ("prazos", "certo"),   # 5
    ("prazos", "parcial"), # 6
    ("resumo", "certo"),   # 7
    ("resumo", "certo"),   # 8
    ("resumo", "certo"),   # 9
    ("lei", "fora"),       # 10
    ("carta", "certo"),    # 11
    ("carta", "certo"),    # 12
]
liberados = ["resumo"]

# daqui para baixo está pronto
for tipo in ["conta", "prazos", "resumo", "lei", "carta"]:
    print(tipo, [v for t, v in provas if t == tipo])
print("uso com conferência rápida:", liberados)
`,
    tests: [
      {
        name: "prova 3: o total trocado tem o veredito certo",
        hint: "Os algarismos são os mesmos, em outra ordem. Numa soma, isso é quase certo?",
        expr: "provas[2][1].strip().lower()",
        expect: "'errado'",
      },
      {
        name: "prova 6: o que veio está correto, e falta um",
        hint: "Existe uma palavra para o que ficou no meio do caminho.",
        expr: "provas[5][1].strip().lower()",
        expect: "'parcial'",
      },
      {
        name: "prova 9: tudo o que você esperava estava lá",
        hint: "Compare com o que você esperava encontrar no resumo.",
        expr: "provas[8][1].strip().lower()",
        expect: "'certo'",
      },
      {
        name: "prova 10: sem resposta conhecida, não há veredito",
        hint: "Quem poderia dizer se a explicação da lei está certa?",
        expr: "provas[9][1].strip().lower()",
        expect: "'fora'",
      },
      {
        name: "só fica liberado o tipo com três provas, todas certas",
        hint: "Rode e leia a lista de cada tipo. Conte quantas provas há e se alguma não diz certo.",
        expr: "sorted(t.strip().lower() for t in liberados)",
        expect: "['resumo']",
      },
      {
        name: "as outras oito provas continuam no caderno",
        hint: "Complete as quatro que faltam sem apagar nem mudar as demais.",
        expr: '[provas[i] for i in (0, 1, 3, 4, 6, 7, 10, 11)] == [("conta", "certo")] * 2 + [("prazos", "certo")] * 2 + [("resumo", "certo")] * 2 + [("carta", "certo")] * 2 and len(provas) == 12',
        expect: "True",
      },
    ],
    hints: [
      "Resolva os quatro vereditos primeiro e rode. O programa mostra a lista de cada tipo.",
      "A carta tem só acertos. Quantas provas ela tem?",
      "Os vereditos são errado, parcial, certo e fora, nessa ordem. Em `liberados` sobra um tipo.",
    ],
    explain:
      "A carta ficou de fora sem ter errado nada: duas provas ainda são sorte. Os prazos ficaram de fora por um item que faltou, e você já viu quanto custa um prazo que falta. Liberado, aqui, quer dizer conferir mais rápido, e nunca deixar de conferir. No mês que vem a lista muda, e quem muda é o caderno.",
  },
  recap: [
    "Treine com tarefas suas, cuja resposta certa você já conhece. A IA usa o mesmo tom quando acerta e quando erra.",
    "Estude o que dura: como o modelo funciona, como pedir, como conferir, como medir. O resto se consulta na página oficial, no dia.",
    "Usar no trabalho pede as fases 0 a 2. Programar com ela vai até a 4. Construir sistemas vai até a 10.",
    "Num anúncio, pergunte: em que tarefa, por quem, comparado a quê e se já existe para você. Depois multiplique pelo seu volume.",
    "Caderno de provas: tarefa, pedido inteiro, modelo e data, veredito com motivo, o que mudar.",
    "Para aprender, tente antes, peça pista e refaça sem ajuda dias depois.",
  ],
};
