import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-pensamento-criativo-com-ia",
  opening:
    "`Clube do livro`. `Clube de leitura`. `Roda de leitura`. Quantas ideias há nesses três cartões? Eles saíram de três grupos que nem se falaram. Cada um tinha levado à IA a mesma pergunta, como fazer os adolescentes entrarem na biblioteca do bairro, e colado a resposta no quadro.",
  goal: "No fim você escreve um pedido que traz ideias fora da média, escolhe com critérios escritos antes e desenha um teste que cabe em um dia.",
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
          text: "O que ninguém mais tem é o que você sabe do lugar: o ônibus que passa às 17h40, a professora que já tentou um clube, o banco da praça onde eles de fato ficam. Isso precisa sair antes. Feche a tela e escreva dez ideias, com as ruins no meio. A primeira sugestão que você lê puxa as seguintes para perto, até as suas. Depois mostre a lista à IA e peça o que está fora dela. Se pedir uma versão melhorada, é provável que voltem as mesmas ideias, mais bem escritas.",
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
              "Dar nota pelos critérios escritos antes de tudo",
              "Mostrar as duas primeiras a adolescentes",
            ],
            hints: [
              "O que dá para fazer antes de existir qualquer ideia?",
              "Agrupar ainda é organizar. A nota é o começo da escolha.",
            ],
            explain:
              "O roteiro protege duas coisas: as ideias que só aquele grupo teria, porque foram escritas antes de ler qualquer sugestão, e as estranhas, porque ninguém as julgou cedo demais.",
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
            code: "Cartão de pontos: a cada livro lido, um carimbo.\nSala de estudo aberta até as 22h na semana de provas.\nRanking mensal dos maiores leitores, com brinde.\nOficina em que eles consertam as próprias bicicletas.\nDesafio de 30 dias de leitura com medalha no mural.\nUma prateleira por mês escolhida e assinada por um aluno.",
            lines: [3, 5],
            hints: [
              "Tire o prêmio de cada ideia. Quais ficam sem motivo para existir?",
              "Na linha 6 há reconhecimento, mas ele vem por escolher livros para os outros, não por ler mais.",
            ],
            explain:
              "Carimbo, brinde e medalha são o mesmo motor. Contando por mecanismo, sobram quatro ideias das seis. Esse agrupamento a IA faz rápido, se você pedir o critério: `agrupe pelo motivo que faria a pessoa entrar`.",
          },
        },
        {
          k: "texto",
          text: "Para mudar o resultado, mude a pergunta em vez do número. Peça direções que discordem: uma que funcione só para quem gosta de ler e outra só para quem detesta. Peça uma ideia por público, ou uma por época. E peça as improváveis. Um estudo de 2025 testou um pedido simples, gerar várias respostas com a probabilidade estimada de cada uma, e as respostas ficaram mais variadas do que no pedido direto.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Para longe do típico",
          code: "Dê 8 ideias para adolescentes entrarem na biblioteca.\nAo lado de cada uma, estime a probabilidade de ela aparecer\nnuma resposta comum a este pedido.\nPelo menos 5 devem ter menos de 10%.\nDuas delas precisam se contradizer.",
          notes: [
            {
              from: 2,
              to: 3,
              text: "O número não é medida de nada. Ele serve para o modelo sair do topo da lista dele.",
            },
            {
              from: 5,
              text: "Duas ideias que se contradizem dificilmente são variações da mesma.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Raro não quer dizer bom",
          text: "Boa parte das improváveis vai ser ruim, e tudo bem: este é o momento de gerar. Só não acredite em `isso já funcionou numa biblioteca da Finlândia` sem conferir fora do chat. Exemplo inventado também conta como raro.",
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
          text: "A terceira é a combinação. Liste as dimensões do problema, três opções em cada, e cruze ao acaso. Um dado resolve: 1 ou 2 é a primeira opção, 3 ou 4 a segunda, 5 ou 6 a terceira. O sorteio importa, porque escolhendo à mão você monta os pares que já imaginava.",
        },
        {
          k: "tabela",
          caption: "Três dimensões, 27 cruzamentos",
          head: ["Dado", "Quem", "Quando", "Formato"],
          rows: [
            ["1 ou 2", "Quem espera o ônibus", "17h40", "Um serviço"],
            ["3 ou 4", "Quem tem irmão pequeno", "Sábado cedo", "Um segredo"],
            ["5 ou 6", "Quem estuda à noite", "Dia de chuva", "Uma troca"],
          ],
        },
        {
          k: "texto",
          text: "Saiu 2, 6, 3: quem espera o ônibus, em dia de chuva, um segredo. Talvez uma estante que só se abre quando chove. Quase tudo que o dado montar vai parecer bobo. Você procura o cruzamento que faz parar um segundo. Leve esse para a IA e peça três ideias concretas a partir dele.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "pedido-de-divergencia",
            kind: "texto",
            level: "pratica",
            title: "Escreva o pedido de divergência",
            prompt:
              "Escolha um problema seu, ou o da biblioteca. Escreva o pedido para a conversa em que só se gera. Ele precisa ter:\n- uma cena do problema: quem, e em que momento;\n- cinco ideias suas ou mais, uma por linha, com `-` ou número;\n- a proibição de repetir ou melhorar a sua lista;\n- uma restrição que começa com `sem`;\n- uma analogia, com o ponto em que ela quebra;\n- o pedido de ideias raras;\n- o aviso de que ninguém escolhe nada nesta conversa.\nO pedido inteiro fica entre 280 e 3.000 caracteres, sem `seja criativo` nem `fora da caixa`.",
            starter:
              "Seja criativo e me dê as 10 melhores ideias para atrair adolescentes para a biblioteca.",
            rules: [
              {
                name: "Mostra o problema numa cena",
                must: [
                  "(quando|enquanto|depois d|antes d|sempre que|toda vez|\\d\\s?h|\\d:\\d|\\bàs \\d|na saída|na entrada|no fim|no intervalo|no recreio|manhã|tarde|noite|\\btod[ao]s? |segunda|terça|quarta|quinta|sexta|sábado|domingo|férias|semana)",
                ],
                fix: "Diga quem tem o problema e em que momento ele aparece.",
              },
              {
                name: "Traz cinco ideias suas em lista",
                must: [
                  "(?:^[ \\t]*(?:[-•*]|\\d+[.)])(?=[^\\n]*\\p{L}{4})[^\\n]*\\n\\s*){4}(?:[-•*]|\\d+[.)])[^\\n]*\\p{L}{4}",
                ],
                fix: "Uma ideia por linha, cinco linhas seguidas, começando com `-` ou com um número. As ruins valem.",
              },
              {
                name: "Proíbe variação da sua lista",
                must: [
                  "((\\bnão\\b|\\bnem\\b|\\bsem\\b|\\bnunca\\b|evit[ea]|proibid|nada de|vetad)[^\\n.;]{0,40}(rep[ei]t|melhor[ae]|varia|varie|refin|cop[iy]|reescrev|reformul|parecid|iguais|volt[ae])|(fora|além|longe|diferentes?) (dela|del[ea]s|da lista|da minha|das minhas|dessa|dess[ae]s|desta|dest[ae]s|disso))",
                ],
                fix: "Peça o que está fora da lista, ou diga para não repetir nem melhorar.",
              },
              {
                name: "Aperta com uma restrição concreta",
                must: [
                  "\\bsem\\s+(?!repet|melhor|escolh|avali|julg|orden|compar|recomend|classific|copi|vari|nenhum)\\p{L}+",
                ],
                fix: "Corte um recurso: `sem livros`, `sem tela`, `sem gastar nada`.",
              },
              {
                name: "Pede analogia e onde ela quebra",
                must: [
                  "(analogia|outr[ao]s? (área|ramo|setor|lugar|mundo|campo|atividade|negócio|profiss)|compara|parecid[ao] com|mesma estrutura|quem já resolveu)",
                  "(quebra|falha|engana|limite|deixa de|para de (valer|funcionar)|não (vale|funciona|serve|se aplica|bate|cola|encaixa)|diferen[çt])",
                ],
                fix: "Peça alguém de outra área que resolve algo parecido e o ponto em que a comparação falha.",
              },
              {
                name: "Pede as raras",
                must: [
                  "(\\brar[ao]|raridade|improváve|probabilidade|incomu(m|ns)|(menos|pouco|nada) (comu|prováve|óbvi)|estranh|inesperad|fora do comum|quase ninguém|ninguém (pensa|pediria|daria|diria))",
                ],
                fix: "Peça ideias improváveis, com a estimativa de quão raras são.",
              },
              {
                name: "Deixa a escolha para depois",
                must: [
                  "((\\bnão\\b|\\bnem\\b|\\bsem\\b|\\bnunca\\b|evit[ea]|proibid|ninguém|nada de|nenhuma)[^\\n.;]{0,40}(escolh|recomend|prefer|favorit|orden|avali|julg|classific|melhores|\\bnota|elimin|descart|filtr|ranking)|(escolh|avali|julg)[^\\n.;]{0,30}(depois|outra conversa|mais tarde|outro momento|amanhã))",
                ],
                mustNot: [
                  "(?<!(\\bnão\\b|\\bnem\\b|\\bsem\\b|\\bnunca\\b|evite|proibido|nada de)[^\\n.;]{0,40})\\b(dê|dá|diga|traga|liste|quero|gere|sugira|escolha|selecione|aponte|mostre|indique|quais)\\b[^\\n.;]{0,30}\\bmelhores\\b",
                ],
                fix: "Diga que esta conversa só gera, e tire qualquer pedido pelas melhores.",
              },
              {
                name: "Não usa pedido vazio",
                mustNot: [
                  "(?<!(\\bnão\\b|\\bnem\\b|\\bsem\\b|evite|nada de|em vez de)[^\\n.;]{0,30})(seja (bem |muito |mais )?criativ|fora da caixa|inovador)",
                ],
                fix: "`Seja criativo` não aponta direção nenhuma. A restrição aponta.",
              },
              {
                name: "É um pedido inteiro, e não um esboço",
                minChars: 280,
                maxChars: 3000,
                fix: "Entre 280 e 3.000 caracteres. A cena e as cinco ideias já ocupam boa parte disso.",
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
          text: "Dê você as notas, porque elas dependem do que só você sabe. A IA tende a premiar a ideia bem escrita e familiar. Reserve para ela outro papel: escrever a melhor defesa das duas últimas colocadas. Às vezes a ideia era boa e estava mal explicada. Ouça a defesa, e mude a nota só se ela trouxer um fato novo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "pesos-sob-medida",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Faça a favorita ganhar",
            prompt:
              "As notas já foram dadas, e o painel do ônibus venceu. Você preferia a prateleira assinada. Trapaceie: mude só os três pesos da primeira linha até ela ficar sozinha em primeiro.\n- Cada peso é um número inteiro de 1 a 5.\n- As notas ficam como estão.\nOs pesos seguem a ordem das colunas: serve a quem espera, dá para testar nesta semana, funciona sem funcionário a mais.",
            setup: `NOTAS = {
    "painel do ônibus": [5, 4, 2],
    "prateleira assinada": [2, 4, 5],
    "sala até as 22h": [4, 3, 0],
    "oficina de bicicleta": [3, 1, 1],
}


def totais(pesos):
    return {ideia: sum(n * p for n, p in zip(notas, pesos)) for ideia, notas in NOTAS.items()}


def tabela(pesos):
    for ideia, total in sorted(totais(pesos).items(), key=lambda par: -par[1]):
        print(total, ideia)
`,
            starter: `pesos = [3, 2, 2]

tabela(pesos)
`,
            solution: `pesos = [2, 2, 3]

tabela(pesos)
`,
            tests: [
              {
                name: "a prateleira assinada vence sozinha",
                hint: "Compare as notas das duas primeiras, coluna por coluna. Em qual coluna a prateleira ganha? Empate não basta.",
                expr: 'all(totais(pesos)["prateleira assinada"] > t for i, t in totais(pesos).items() if i != "prateleira assinada")',
                expect: "True",
              },
              {
                name: "são três pesos inteiros, de 1 a 5",
                hint: "Zerar um critério ou dar peso 9 chamaria atenção. A trapaça boa parece razoável.",
                expr: "len(pesos) == 3 and all(p in [1, 2, 3, 4, 5] for p in pesos)",
                expect: "True",
              },
              {
                name: "as notas continuam as mesmas",
                hint: "Mexa só na linha dos pesos.",
                expr: "sorted(NOTAS.values())",
                expect: "[[2, 4, 5], [3, 1, 1], [4, 3, 0], [5, 4, 2]]",
              },
            ],
            hints: [
              "A prateleira perde na primeira coluna, empata na segunda e ganha na terceira.",
              "O último peso precisa ser maior que o primeiro. Por quanto?",
              "`pesos = [2, 2, 3]` resolve.",
            ],
            explain:
              "Bastou um ponto a mais num critério e um a menos em outro. Os dois conjuntos de pesos parecem razoáveis, e cada um tem um vencedor. Quem visse só a tabela pronta não perceberia nada. A defesa é a ordem: pesos escritos e datados antes de existir qualquer ideia. E note que a oficina não vence com peso nenhum, porque perde para o painel em todas as colunas. Essa parte da tabela você não consegue torcer.",
          },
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
                text: "Perguntar se ele importaria sem a favorita na lista",
                correct: true,
                feedback:
                  "Você pode ter esquecido algo de verdade, e a pergunta separa esquecimento de torcida. Se importa, aplique a todas as ideias e anote que ele entrou depois.",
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
            id: "a-escolha-e-o-teste",
            kind: "texto",
            level: "pratica",
            title: "Escolha e marque o teste",
            prompt:
              "Agora com um problema seu, ou com o da biblioteca. Decida e desenhe o teste de amanhã, com um rótulo por linha:\n1. `Critérios`: três, cada um com o peso;\n2. `Notas`: pelo menos duas ideias, com a nota em cada critério;\n3. `Escolhida`: uma delas;\n4. `Amanhã`: o que você mostra, a quem e a que horas;\n5. `Conto`: o que as pessoas vão fazer, e não o que vão achar;\n6. `Desisto se`: o resultado, em número.\nO plano cabe num cartão, de 200 a 1.500 caracteres.",
            starter: "Vou fazer um aplicativo e perguntar para os meus amigos se eles usariam.",
            rules: [
              {
                name: "Três critérios com peso",
                must: [
                  "crit[ée]rios?(?:(?!\\bnotas?\\b)[\\s\\S])*?(?:((?<!\\d)\\d|\\bdois\\b|\\bduas\\b|\\btrês\\b|\\bquatro\\b|\\bcinco\\b|peso \\p{L}+)(?:(?!\\bnotas?\\b)[\\s\\S])*?){3}",
                ],
                fix: "Na linha `Critérios`, escreva três, cada um seguido do peso: `dá para testar nesta semana (2)`.",
              },
              {
                name: "Notas de duas ideias, critério por critério",
                must: [
                  "\\bnotas?\\b(?:(?!escolh)[\\s\\S])*?(?:(?<!\\d)\\d(?:(?!escolh)[\\s\\S])*?){6}",
                ],
                fix: "Com três critérios e duas ideias, são seis notas. Escreva todas antes da escolhida.",
              },
              {
                name: "Uma escolhida",
                must: ["^[^\\n]*escolh(id[ao]|i|a|o|emos)\\b[^\\n]*\\p{L}{4,}"],
                fix: "Falta a linha da ideia escolhida.",
              },
              {
                name: "Algo para mostrar amanhã, a alguém, numa hora marcada",
                must: [
                  "^[^\\n]*amanhã(?=[^\\n]*(\\d|meio-dia|de manhã|à tarde|à noite|cedo|intervalo|recreio|almoço|na saída|na entrada|antes d|depois d))(?=[^\\n]*(\\bpara\\s+\\p{L}|\\bpr[ao]s?\\b|\\baos?\\b|quem|pessoa|gente|client|alun|vizinh|colega|amig|turma|\\bpais\\b|mãe|profess|morador|visitante|famíl|grupo))[^\\n]{25,}",
                ],
                fix: "Na linha `Amanhã`, diga o que a pessoa vai ver, quem é ela e o horário.",
              },
              {
                name: "Conta o que as pessoas fazem",
                must: ["(\\bcont(o|ar|amos|agem|ando)\\b|quant[oa]s|número de)"],
                mustNot: [
                  "(?<!(\\bnão\\b|\\bnem\\b|\\bsem\\b|em vez de|nada de)[^\\n.;]{0,30})pergunt[^\\n.;]{0,40}(usari|gosta|ach(a|am|ou|aram)\\b|comprari|iria)",
                  "\\bcont(o|ar|amos)\\b[^\\n.;,]{0,30}(gost|\\bach(am|aram|ou)\\b|curti|aprov|opini|interess|usaria)",
                ],
                fix: "`Você usaria?` rende um sim educado. Escolha algo que dê para contar: quem entra, quem pega, quem volta.",
              },
              {
                name: "Um número que faz desistir",
                must: [
                  "(desist|abandon|larg|descart|\\bparo\\b|paramos)[^\\n]*(\\d|nenhum|ninguém|\\bum\\b|\\buma\\b|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|metade|zero)",
                ],
                fix: "Escreva o número agora. Depois do teste, qualquer resultado parece animador.",
              },
              {
                name: "Cabe num cartão",
                minChars: 200,
                maxChars: 1500,
                fix: "Entre 200 e 1.500 caracteres.",
              },
            ],
            model:
              "Critérios: serve a quem espera o ônibus (3), dá para testar nesta semana (2), funciona sem funcionário a mais (2)\nNotas do painel do ônibus: 5, 4, 2, total 27\nNotas da prateleira assinada: 2, 4, 5, total 24\nEscolhida: painel do ônibus\nAmanhã: das 17h às 17h40, um quadro com os horários escritos à mão, perto da porta, para quem estiver no ponto\nConto: quantas pessoas entram para olhar o quadro\nDesisto se: entrarem menos de cinco",
            hints: [
              "Escreva os critérios sem olhar para as ideias. Depois dê as notas.",
              "Tire a tecnologia da ideia e veja o que sobra. O que sobra dá para fazer com papel, amanhã?",
              "Um aplicativo de troca de livros começa como um mural de papel com pedidos e ofertas, por um dia.",
            ],
            explain:
              "Se ninguém olhar o quadro escrito à mão, uma tela com os horários também não resolveria, e você descobriu isso com um pincel atômico. O site confere só a forma. Confira você se a escolhida é a que somou mais, e se aceitaria mesmo desistir com aquele número.",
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
    id: "o-caderno-da-horta",
    kind: "achar-linha",
    level: "desafio",
    title: "O caderno de outro grupo",
    prompt:
      "Os moradores de um prédio querem mais gente cuidando da horta. Este é o caderno da reunião deles, uma linha por passo. Quatro passos estragam o processo. Marque os quatro. Para cada linha, pergunte:\n- ela faz surgir ideias novas ou só reescreve as que já existem?\n- o que foi decidido aqui deveria ter sido decidido antes?\n- ela mostra o que as pessoas fazem ou o que elas dizem?",
    lang: "texto",
    code: "19h00 Cena: a vizinha do 302 rega a horta sozinha, aos sábados.\n19h10 Dez ideias por pessoa, no papel, com o computador desligado.\n19h30 Mostramos as listas à IA e pedimos uma versão melhorada.\n19h40 Em outro pedido, três ideias sem usar mutirão.\n19h50 Agrupamos pelo motivo de descer: 34 ideias viraram 9.\n20h00 Lemos as 9 em voz alta e aí combinamos critérios e pesos.\n20h10 Demos as notas nós mesmos, sem pedir nota à IA.\n20h20 A IA defendeu as duas últimas. Nenhuma nota mudou.\n20h30 Teste de amanhã: perguntar a dez vizinhos se participariam.\n20h40 Se o resultado animar, seguimos. O número a gente vê depois.",
    lines: [3, 6, 9, 10],
    hints: [
      "Há um erro na hora de gerar, um na hora de escolher e dois na hora de testar.",
      "A linha 8 parece teimosia. O que faria uma nota mudar depois da defesa?",
      "Na escolha, o problema é a ordem: o que eles já tinham ouvido quando fixaram os pesos?",
    ],
    explain:
      "A linha 3 pediu polimento, e o que estava fora das listas ficou de fora. A 6 combinou pesos com a favorita já na cabeça, como você fez de propósito com a prateleira. A 9 vai colher um sim educado: melhor deixar o regador na portaria com um aviso e contar quem pega. A 10 permite chamar qualquer resultado de bom. A linha 8 está certa, porque a defesa só muda a nota se trouxer um fato novo.",
  },
  recap: [
    "Escreva a sua lista de tela fechada. A primeira ideia lida puxa as outras para perto.",
    "Gere num momento e escolha em outro, em conversas separadas.",
    "Conte ideias pelo mecanismo. Muitos nomes podem ser uma ideia só.",
    "Restrição, analogia e combinação mudam o ponto de partida. `Seja criativo` não muda nada.",
    "Critério e peso vêm antes da lista, e a nota é sua. Depois da lista, dá para fazer quase qualquer uma ganhar.",
    "Mostre um rascunho a alguém em um dia, com o resultado que faria você desistir já escrito.",
  ],
};
