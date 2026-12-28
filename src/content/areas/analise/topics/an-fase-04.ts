import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_04: Topic[] = [
  defineTopic("an-valor-tipico", {
    summary:
      "Escolher entre média, mediana e moda conforme o que se vai decidir, sabendo o quanto um caso extremo puxa a primeira e o quanto o peso de cada grupo muda o total.",
    why: "Dez empréstimos de furadeira duraram 2, 3, 3, 4, 5, 5, 5, 6, 7 e 90 dias. A média é 13 dias e a mediana, 5. Quem propõe mudar o prazo com base na média pensaria que quase duas semanas é o normal, quando nove dos dez voltaram em até uma. Um número só para resumir é sempre uma escolha, e a escolha precisa ser dita.",
    subtopics: [
      {
        id: "an-valor-tipico--media-como-divisao",
        text: "A média é o total dividido igualmente: some os dias e divida pela quantidade. Serve quando o total importa, como o total de dias que a furadeira ficou fora no ano, porque média vezes quantidade devolve o total. No exemplo, 130 dias em 10 empréstimos dão 13. Nenhum empréstimo durou 13: a média é um ponto de equilíbrio, e não um caso",
      },
      {
        id: "an-valor-tipico--mediana",
        text: "A mediana é o valor do meio: ponha em ordem e pegue a pessoa do centro; com quantidade par, a média das duas do meio. Em 2, 3, 3, 4, 5, 5, 5, 6, 7, 90, as do meio são 5 e 5: mediana 5. Metade ficou até isso, metade ficou pelo menos isso. Trocar o 90 por 900 não mexe na mediana. Na planilha é `MED`, e no Python, `statistics.median`",
      },
      {
        id: "an-valor-tipico--o-que-puxa",
        text: "Um caso puxa a média: sem o de 90 dias, ela cai de 13 para cerca de 4,4, enquanto a mediana continua em 5. Quando média e mediana ficam longe, há valores extremos ou assimetria, e isso já é uma informação para o leitor. Não apague o caso para “limpar” a média; olhe o que aconteceu com ele e diga as duas medidas quando a diferença muda a conversa",
      },
      {
        id: "an-valor-tipico--moda",
        text: "Moda é o valor mais frequente. Para categorias é a única que faz sentido: a ferramenta mais pedida, o dia da semana com mais devoluções. Em números, no exemplo é 5 dias. Não confunda com “a maioria”: a moda pode ser um valor que aparece em só um quinto dos casos. Se há dois valores quase empatados, diga os dois em vez de escolher um",
      },
      {
        id: "an-valor-tipico--media-de-medias",
        text: "Média de médias engana. No Centro, 100 empréstimos duraram em média 4 dias; no Mirante, 5 duraram em média 10. A média das duas médias é 7; a da rede, somando tudo, é cerca de 4,3, porque o Centro tem vinte vezes mais casos. Para juntar grupos, some totais e quantidades, ou pondere pelo tamanho: `(4×100 + 10×5) / 105`. Só use a média simples se a pergunta for sobre a casa típica",
      },
      {
        id: "an-valor-tipico--ponderada",
        text: "Média ponderada dá a cada valor um peso proporcional ao que representa. Na planilha, `=SOMARPRODUTO(A2:A6;B2:B6)/SOMA(B2:B6)`, com as médias em A e as quantidades em B. O peso pode ser número de casos, de sócios ou de dias abertos, e cada um responde a outra pergunta. Escreva qual peso usou: sem isso o número não se refaz e quem lê não sabe o que ele representa",
      },
      {
        id: "an-valor-tipico--duas-corcovas",
        text: "Se há dois grupos, como empréstimos de um dia (uso rápido) e de nove (obra), a média pode cair em cinco dias, justamente onde quase ninguém está no conjunto. Desenhe a distribuição antes de resumir. Quando há duas corcovas, o certo é descrever os dois grupos, descobrir o que os separa (ferramenta, tipo de sócio) e dar um número para cada um. Um resumo único esconde a decisão diferente que cada um pede",
      },
      {
        id: "an-valor-tipico--qual-serve",
        text: "Escolha pela decisão. Para definir o prazo que cabe à maioria dos casos, interessa a mediana ou um percentil; para calcular quantas unidades precisam existir por mês, ou o custo total, interessa a média, porque dias fora somam ocupação. Uma regra: se a conta vai ser multiplicada pela quantidade, use média; se vai descrever a experiência de um caso, mediana. E diga qual usou",
      },
    ],
    tools: ["Planilha, com `MÉDIA`, `MED` e `SOMARPRODUTO`", "O módulo `statistics` do Python"],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: medidas de posição",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: módulo `statistics`",
        url: "https://docs.python.org/pt-br/3/library/statistics.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: resumir dados numéricos",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente uma lista curta com um extremo e peça o resumo para duas decisões diferentes. Compare os números com a sua própria conta antes de aceitar a justificativa.",
      prompt:
        "Estes são valores inventados de dias de empréstimo: [cole]. A primeira decisão é o prazo de devolução e a segunda, quantas unidades da ferramenta comprar. Para cada uma, diga qual medida (média, mediana, moda ou percentil) responderia e por quê, calculando cada número passo a passo. Depois mude um único valor da lista e mostre quais medidas mudam e quais não, sem arredondar antes do fim. Diga também o que cada número esconderia de quem só o lesse, numa frase para cada decisão.",
    },
    challenge:
      "Reúna ou invente duas listas de durações, uma com um caso extremo e outra com dois grupos. Calcule média, mediana e moda de cada, faça à mão um histograma simples e escreva, para uma decisão de prazo, qual número você levaria e o que diria sobre o que ele esconde. Refaça a conta da rede com média de médias e com peso, e explique a diferença.",
    mastery: [
      "Calcula média, mediana e moda e diz o que cada uma responde",
      "Percebe extremo e dois grupos antes de resumir",
      "Junta grupos ponderando pelo tamanho",
      "Escolhe a medida pela decisão e a declara",
    ],
    selfCheck: [
      {
        question: "A média de atraso é 8 dias e a mediana é 1. O que isso sugere sobre os atrasos?",
        answer:
          "Que há poucos atrasos muito longos puxando a média, e a maior parte é curta. Vale listar os casos longos à parte, porque pedem providência diferente da que se toma para o comum.",
      },
      {
        question: "Quando a média é a escolha certa, mesmo com extremos?",
        answer:
          "Quando o que importa é o total ou a ocupação: custo somado, dias de ferramenta fora. A média multiplicada pela quantidade devolve o total, o que a mediana não faz.",
      },
    ],
  }),

  defineTopic("an-espalhamento", {
    summary:
      "Descrever o quanto os valores variam, com quartis, percentil, histograma e desvio-padrão, para prometer um prazo que a maioria dos casos cumpra.",
    why: "Duas casas inventadas emprestam escadas por sete dias em média. Numa, quase tudo volta entre cinco e nove dias; na outra, há quem devolva no dia seguinte e quem fique quase duas semanas. Quem planeja a fila com a média erra nas duas, de jeitos diferentes. O espalhamento é o que diz quanto confiar no número do meio.",
    subtopics: [
      {
        id: "an-espalhamento--menor-maior-meio",
        text: "Comece pelo menor, o maior e o meio. Na casa A os dias são 5, 6, 6, 7, 7, 7, 8, 8, 9; na B, 1, 1, 2, 3, 7, 11, 12, 13, 13. Média e mediana são 7 nas duas. A distância entre o menor e o maior (amplitude) é 4 na primeira e 12 na segunda. A amplitude depende só de dois casos: um único erro de digitação a infla, então ela é um começo, e não um resumo",
      },
      {
        id: "an-espalhamento--quartis-percentil",
        text: "Quartis cortam os dados ordenados em quatro partes; o percentil 90 é o valor abaixo do qual estão nove em cada dez. Na casa A, os quartis são 6, 7 e 8; na B, 2, 7 e 12. A distância entre o primeiro e o terceiro (intervalo interquartil) é 2 e 10. Na planilha: `QUARTIL` e `PERCENTIL`. Ferramentas diferentes interpolam de modos diferentes, e os valores podem não bater: diga qual usou",
      },
      {
        id: "an-espalhamento--histograma",
        text: "O histograma agrupa os valores em faixas e desenha quantos há em cada. A largura da faixa muda a figura: com faixas de 10 dias, uma série de 20 devoluções cai quase toda na primeira e parece um bloco só; com faixas de 3, aparecem o pico e a cauda longa. Teste duas ou três larguras. Comece a primeira faixa num número redondo e diga se os limites entram na faixa de baixo ou na de cima",
      },
      {
        id: "an-espalhamento--caixa",
        text: "O gráfico de caixa resume em um desenho: a caixa vai do primeiro ao terceiro quartil, a linha dentro é a mediana, os braços vão até os valores mais distantes dentro da cerca e os pontos fora são marcados. É ótimo para comparar casas lado a lado, e esconde a forma: dois picos viram uma caixa comum. Use-o com o histograma, e explique ao leitor o que cada parte significa antes de mostrá-lo",
      },
      {
        id: "an-espalhamento--desvio-padrao",
        text: "Desvio-padrão é uma distância típica dos valores até a média, na mesma unidade dos dados. Na casa A é cerca de 1,2 dia (usando `DESVPAD`, a versão para amostra); na B, cerca de 5,3. Ele sofre com extremos, porque as distâncias entram ao quadrado. Para dados assimétricos, quartis contam melhor a história. Não diga que dois terços ficam a um desvio da média sem saber que os dados têm forma de sino",
      },
      {
        id: "an-espalhamento--nove-em-cada-dez",
        text: "“Nove em cada dez voltam até o dia tal” é a frase que serve para prometer prazo. Numa série inventada de 20 devoluções (1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 9, 12, 15, 30), 18 voltaram até o dia 12, enquanto a média é de cerca de 7 e a mediana, 5. Quem promete disponibilidade pela média frustra muita gente. Conte na própria lista: o número de casos até o valor, dividido pelo total",
      },
      {
        id: "an-espalhamento--mesma-media-rotinas-opostas",
        text: "Mesma média, rotinas diferentes. Na casa A, dá para planejar: a escada volta perto de uma semana. Na B, metade volta antes de sete e metade depois, e a fila não sabe em que semana contar com ela. A providência também difere: em A basta o prazo; em B, vale entender o que separa os rápidos dos longos, talvez dois tipos de uso. Mostre sempre pelo menos uma medida de variação junto da média",
      },
      {
        id: "an-espalhamento--em-uma-frase",
        text: "Numa frase: “metade dos empréstimos volta em até 7 dias, e a metade do meio fica entre 6 e 8”. Para quem não lê quartil, evite o termo: diga “a parte central”. Acrescente o extremo que importa: “o mais demorado levou 9”. Informe o número de casos e o período. Se a frase pedir mais números que esses, o que falta é um desenho",
      },
    ],
    tools: [
      "Planilha, com `QUARTIL`, `PERCENTIL` e gráfico de histograma",
      "Papel quadriculado, para o primeiro rascunho das faixas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: histograma",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/histogra.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: medidas de variação",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: gráfico de caixa",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Online Statistics Education: livro da Universidade Rice",
        url: "https://onlinestatbook.com/2/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente duas listas com a mesma média e espalhamentos opostos, desenhe você o histograma de cada e só então peça a comparação dele. Compare o seu desenho com o dele.",
      prompt:
        "Invente duas listas de vinte durações em dias com média igual e formas muito diferentes, sem dizer como são. Depois que eu desenhar o histograma de cada uma e disser o que notei, mostre os quartis, o percentil 90 e o desvio-padrão com o método usado em cada um, e proponha, para cada lista, a frase que eu diria a quem vai prometer um prazo. Corrija o que li errado nos meus desenhos. Se o método de quartil mudar algum valor, diga qual usou e o que a planilha daria.",
    },
    challenge:
      "Com pelo menos 40 durações inventadas de duas casas, produza para cada uma: quartis, percentil 90, desvio-padrão, um histograma em duas larguras de faixa e a frase para prometer prazo. Explique por que a largura mudou a leitura e que prazo você prometeria em cada casa, com a parte dos casos que ainda ficaria fora.",
    mastery: [
      "Calcula quartis, percentil e desvio-padrão e diz o método",
      "Desenha histograma com largura testada e reconhece forma assimétrica",
      "Promete prazo pelo percentil e informa a parte que fica fora",
      "Comunica o espalhamento numa frase sem jargão",
    ],
    selfCheck: [
      {
        question: "Duas casas têm a mesma média de dias. Por que isso não basta para planejar?",
        answer:
          "Porque a variação pode ser muito diferente: numa a devolução é previsível, na outra pode levar um dia ou duas semanas. A promessa de prazo depende de quantos casos passam de cada valor.",
      },
      {
        question: "O percentil 90 de dias é 12. O que isso diz e o que não diz?",
        answer:
          "Que cerca de nove em cada dez casos duraram até 12 dias no conjunto observado. Não diz o que acontece com o décimo restante nem promete que os próximos meses se repetirão igual.",
      },
    ],
  }),

  defineTopic("an-comparar-tamanhos-diferentes", {
    summary:
      "Comparar casas de tamanhos diferentes escolhendo o divisor certo, sabendo que os pequenos dominam o topo e o fundo de um ranking de taxas.",
    why: "O Centro teve 40 atrasos e a Ilha, 3. Parece que o Centro é o problema. Mas o Centro fez 800 empréstimos e a Ilha, 20: são 5 atrasos em cada 100 contra 15. Total favorece o grande e taxa favorece quem tem pouco, para o bem e para o mal. Escolher o divisor é escolher o que se está perguntando.",
    subtopics: [
      {
        id: "an-comparar-tamanhos-diferentes--total-favorece-o-grande",
        text: "O total mede volume, e volume cresce com o tamanho. A casa com mais empréstimos terá mais atrasos mesmo sendo a mais pontual. Use o total quando a pergunta é sobre esforço ou custo (quantos casos a equipe precisa tratar) e a taxa quando é sobre comportamento (onde o atraso é mais comum). Diga qual das duas está respondendo antes de mostrar o número",
      },
      {
        id: "an-comparar-tamanhos-diferentes--por-que-divisor",
        text: "O divisor muda a pergunta. Atrasos por empréstimo: a cada devolução, quantas atrasam. Atrasos por sócio: quanto cada pessoa atrasa, o que sobe se poucos pegam muito. Atrasos por mil dias de ferramenta fora: exposição. Atrasos por dia aberto: carga na casa. Escreva a frase “de cada … , quantos …” para escolher; se a frase soa estranha, o divisor é o errado",
      },
      {
        id: "an-comparar-tamanhos-diferentes--por-mil-por-socio",
        text: "Escolha a escala que se lê: por 100 ou por 1.000 quando a taxa é pequena. O Centro tem 40 em 800, ou 50 por mil; a Ilha, 150 por mil. “Por mil” não torna o dado mais preciso, só mais legível. Com poucos casos, prefira “3 em 20”. Se comparar por sócio, decida quem é sócio: cadastrado, ativo no período ou com empréstimo aberto. Cada definição gera outro número",
      },
      {
        id: "an-comparar-tamanhos-diferentes--divisor-que-muda",
        text: "O divisor muda no meio do período. Se a Barra tinha 40 sócios em janeiro e 80 em dezembro, atrasos do ano divididos por 80 parecem metade do que seriam divididos por 40. Use a média do período (sócios ativos mês a mês), ou calcule mês a mês e não junte. O mesmo vale para casa que abriu em junho: compará-la com as outras pelo ano inteiro é falso",
      },
      {
        id: "an-comparar-tamanhos-diferentes--pequenas-nas-pontas",
        text: "Casas pequenas vão para o topo e para o fundo. A Serra, com 8 empréstimos e nenhum atraso, seria a melhor da rede; a Ilha, com 3 em 20, a pior. Um único caso a mais muda tudo, e no mês seguinte elas trocam de lugar. Isso não é comportamento, é o efeito de dividir por um número pequeno. Antes de premiar ou cobrar uma casa pequena, junte mais meses",
      },
      {
        id: "an-comparar-tamanhos-diferentes--contagem-e-taxa",
        text: "Mostre contagem e taxa juntas, na mesma linha: casa, atrasos, devoluções, taxa. Quem lê vê que 15 em cada 100 são 3 de 20. Ordene a tabela pelo que decide a pergunta, e não por hábito: para saber onde a equipe gasta mais tempo, pela contagem; para onde a regra é menos cumprida, pela taxa. Se as duas ordens dão listas muito diferentes, isso vale uma linha no texto",
      },
      {
        id: "an-comparar-tamanhos-diferentes--corte-e-regra",
        text: "Se precisar de um corte, como não ordenar casas com menos de 30 devoluções, escreva o corte, por que aquele número e quais casas saíram. Não há um mínimo oficial que valha para tudo; é decisão de quem analisa, e a lista dos fora vai junto, com a contagem de cada uma. Melhor ainda que o corte é juntar períodos até a base ficar maior, quando a pergunta permite",
      },
      {
        id: "an-comparar-tamanhos-diferentes--ranking-que-nao-deve-existir",
        text: "Há ranking que não deve existir. Ordenar casas por um número que depende mais do tamanho e do acaso que da gestão leva a cobrar quem teve azar e a premiar quem teve sorte. Se as diferenças cabem dentro do que o acaso produz, mostre as casas em ordem alfabética, com as contagens, e diga que não dá para ordená-las. A folga de uma taxa se estuda mais adiante, na fase de incerteza",
      },
    ],
    tools: [
      "Planilha ou SQL, com contagem e taxa lado a lado",
      "Uma frase “de cada … , quantos …” para cada divisor",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: proporções e tamanho do grupo",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Analysis Function: escrever sobre dados",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/writing-about-data/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONS: porcentagens e pontos percentuais",
        url: "https://service-manual.ons.gov.uk/content/numbers/percentages",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a tabela de contagens e peça três rankings com divisores diferentes. Peça então que argumente contra o ranking que parece mais convincente. Guarde a resposta ao ataque dele.",
      prompt:
        "Tabela inventada por casa: empréstimos, atrasos, sócios ativos e dias aberta: [cole]. Calcule atrasos por 100 empréstimos, por sócio e por dia aberto, mostrando as contagens. Ordene as casas por cada um e explique por que as ordens mudam. Depois diga quais casas têm base pequena demais para serem ordenadas, qual seria o seu corte e o que mudaria se ele fosse o dobro. Não arredonde antes do fim e mostre cada uma das divisões, para eu refazer na planilha.",
    },
    challenge:
      "Invente cinco casas com tamanhos muito diferentes e um ano de atrasos. Entregue o ranking por total, o ranking por taxa e a lista que você de fato mostraria, com o corte declarado. Depois mude um único atraso numa casa pequena e uma única devolução numa grande, e mostre o que acontece com as posições.",
    mastery: [
      "Escolhe o divisor escrevendo a pergunta que ele responde",
      "Trata divisor que muda durante o período",
      "Mostra contagem e taxa e não ordena bases minúsculas",
      "Explica por que casas pequenas ocupam os extremos",
    ],
    selfCheck: [
      {
        question: "Uma casa lidera em atrasos totais e está no meio em taxa. Qual lista mostrar?",
        answer:
          "Depende da pergunta: total diz onde há mais trabalho; taxa, onde o atraso é mais comum. Mostre as duas colunas e diga qual responde à pergunta feita.",
      },
      {
        question: "Por que um atraso a mais muda tanto a posição de uma casa de 8 empréstimos?",
        answer:
          "Porque cada caso vale 12,5 pontos percentuais da taxa. Com base pequena, o acaso domina, e a posição muda de um mês para outro sem que o comportamento tenha mudado.",
      },
    ],
  }),

  defineTopic("an-media-que-inverte", {
    summary:
      "Entender o caso em que todas as partes melhoram e o total piora porque a mistura mudou, e contar isso sem parecer truque.",
    why: "No Centro, os atrasos caíram de 5 para 4 em cada 100; no Mirante, de 30 para 29. As duas casas melhoraram. A rede, porém, passou de 13,3 para 20,7 em cada 100. Não há erro de conta: o Mirante, que atrasa mais, passou a fazer a maior parte dos empréstimos. Quem só olha o total conclui o oposto do que aconteceu dentro de cada casa.",
    subtopics: [
      {
        id: "an-media-que-inverte--o-caso",
        text: "Os números inventados: fevereiro, Centro com 10 atrasos em 200 devoluções e Mirante com 30 em 100; março, Centro 4 em 100 e Mirante 58 em 200. Por casa: Centro de 5,0 para 4,0; Mirante de 30,0 para 29,0. No total, 40 em 300 (13,3) para 62 em 300 (20,7). Refaça na planilha antes de acreditar. Esse é o paradoxo de Simpson, nome que vem depois do fato",
      },
      {
        id: "an-media-que-inverte--a-mistura-mudou",
        text: "O total é uma média das casas ponderada pelo movimento de cada uma. Em fevereiro, o Centro fez dois terços dos empréstimos e o Mirante, um terço. Em março, ao contrário. Como o Mirante atrasa muito mais, o total subiu só por ele pesar mais. Sempre que a composição muda (mais sócios novos, mais ferramentas grandes, mais de uma casa), o total pode andar sem que nada dentro dele mude",
      },
      {
        id: "an-media-que-inverte--separar-o-efeito",
        text: "Separe quanto veio de cada coisa. Calcule março com o movimento de fevereiro (200 no Centro e 100 no Mirante): o total seria 12,3, menor que os 13,3 de fevereiro. Então o desempenho melhorou um ponto, e a mistura, sozinha, empurrou de 12,3 para 20,7. As duas parcelas somam a diferença observada. É uma conta que se refaz numa planilha, sem técnica avançada",
      },
      {
        id: "an-media-que-inverte--pesos-iguais",
        text: "Padronizar é comparar com os mesmos pesos. Dando metade a cada casa, fevereiro dá 17,5 e março, 16,5: melhora de um ponto. Os pesos são uma escolha (iguais, os de fevereiro, os do ano todo), e cada escolha responde a outra pergunta. Escreva a que usou. O número padronizado não é o que aconteceu; é o que teria acontecido com aquela mistura, e é assim que se apresenta",
      },
      {
        id: "an-media-que-inverte--total-ou-partes",
        text: "Quando olhar o total e quando as partes? Se a pergunta é quantos atrasos a rede precisa tratar, o total responde: são 62 em março, contra 40. Se é se as casas estão piorando, as partes respondem: não. Se é por que a mistura mudou, é outra investigação (o Mirante abriu aos sábados? O Centro fechou para reforma?). Não escolha a visão que dá a notícia boa; mostre a que responde",
      },
      {
        id: "an-media-que-inverte--o-grupo-escondido",
        text: "O grupo que causa a inversão pode não estar na tabela: tipo de ferramenta, sócio novo ou antigo, obra ou uso doméstico. Quando um total se comporta estranhamente, quebre-o pelas variáveis que você conhece e veja se a tendência se mantém em cada pedaço. Mas pare antes de fatiar até achar o que quer: com grupos demais, algum vai inverter por acaso",
      },
      {
        id: "an-media-que-inverte--nao-e-erro",
        text: "Nenhum número está errado, e isso confunde quem ouve. A inversão é uma propriedade das médias ponderadas. Também não prova qual é a causa: diz que a composição importa. Se a composição mudou por causa de algo que a casa fez, a melhora por casa pode não ser o que interessa; se mudou por acaso ou por fora, a melhora por casa é o sinal. Essa leitura é sua, com conhecimento do contexto",
      },
      {
        id: "an-media-que-inverte--contar-sem-parecer-truque",
        text: "Comece pelas partes, depois o total e a razão: “Nas duas casas o atraso diminuiu. A rede, no entanto, teve mais atrasos por empréstimo porque em março a maior parte dos empréstimos foi no Mirante, onde o atraso é mais comum.” Mostre a tabela com quantidades e pesos. Não esconda o total nem anuncie vitória. A pessoa precisa conseguir refazer a conta para não desconfiar",
      },
    ],
    tools: [
      "Planilha, com uma coluna de peso",
      "O módulo `statistics` ou SQL, para recalcular com pesos fixos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Stanford Encyclopedia of Philosophy: paradoxo de Simpson",
        url: "https://plato.stanford.edu/entries/paradox-simpson/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: confusão entre grupos",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare: análise de dados para cientistas sociais",
        url: "https://ocw.mit.edu/courses/14-310x-data-analysis-for-social-scientists-spring-2023/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente um caso de inversão diferente do seu e resolva a decomposição antes de ver a resposta. Depois peça que ataque a sua explicação. Explique com as suas palavras antes de ler as dele.",
      prompt:
        "Invente um exemplo, de um assunto que não seja saúde nem universidade, em que dois grupos melhoram e o total piora, com as contagens. Não explique. Depois que eu calcular as taxas, o total e separar o quanto veio da mudança de mistura, confira a minha conta, proponha outra escolha de pesos e diga o que ela mudaria. Por fim, critique a frase que eu escrever para uma direção que não sabe o que é média ponderada. Use números pequenos o bastante para eu refazer à mão.",
    },
    challenge:
      "Construa, com números inventados e três casas, um caso em que o total e as partes discordam. Apresente a tabela com contagens, o total dos dois períodos, o total padronizado com pesos iguais e com os pesos do primeiro período, a decomposição entre desempenho e mistura e o parágrafo para a direção. Entregue a alguém e peça que explique de volta.",
    mastery: [
      "Calcula o total como média ponderada das partes",
      "Separa o efeito da mistura do efeito de desempenho",
      "Padroniza com pesos declarados e sabe o que isso significa",
      "Explica a inversão sem esconder nenhum dos dois números",
    ],
    selfCheck: [
      {
        question: "Cada casa melhorou e o total piorou. Há erro na conta?",
        answer:
          "Não necessariamente. O total pondera as casas pelo movimento; se a de taxa alta passou a pesar mais, o total sobe mesmo com todas melhorando. Confira os pesos de cada período.",
      },
      {
        question: "Que número responde “as casas estão piorando?”",
        answer:
          "As taxas por casa (ou um total padronizado com pesos fixos), não o total cru, que mistura mudança de comportamento com mudança de composição. Compare as duas antes de concluir.",
      },
    ],
  }),

  defineTopic("an-duas-medidas-juntas", {
    summary:
      "Olhar duas quantidades ao mesmo tempo, com o gráfico de pontos antes do coeficiente, e dizer que andam juntas sem dizer que uma causa a outra.",
    why: "A direção nota que as casas com mais sócios também têm mais atrasos e conclui que crescer piora a pontualidade. Pode ser. Pode ser também que casas grandes emprestem mais, ou que o número venha de um único ponto distante. O gráfico de pontos mostra o que o coeficiente resume e perde, e a frase certa vem de saber o que ele não diz.",
    subtopics: [
      {
        id: "an-duas-medidas-juntas--grafico-primeiro",
        text: "Desenhe os pontos antes de calcular. Cada ponto é um caso (uma casa, um sócio, um mês), com uma medida no eixo horizontal e outra no vertical. O gráfico mostra curva, grupos separados, um ponto solto e faixas que o coeficiente não mostra. Nomeie o que cada ponto é e ponha as unidades nos eixos. Se há menos de umas dez casas, diga que o desenho é frágil",
      },
      {
        id: "an-duas-medidas-juntas--direcao-forma-forca",
        text: "Descreva três coisas. Direção: quando um sobe, o outro tende a subir ou a descer? Forma: em reta, em curva, em degraus? Força: os pontos ficam perto de um padrão ou espalhados como nuvem? Acrescente os pontos que fogem. Essa descrição em palavras vale mais que um número, e vem antes dele. “Sobem juntos em geral, com muita dispersão e uma casa muito acima” já diz bastante",
      },
      {
        id: "an-duas-medidas-juntas--correlacao",
        text: "O coeficiente de correlação de Pearson vai de −1 a 1: perto de 1, os pontos se alinham subindo; perto de −1, descendo; perto de 0, não há reta que os resuma. Na planilha é `CORREL`; no Python, `statistics.correlation`. Não é uma porcentagem, não diz a inclinação e não tem limiar universal de “forte”. Informe o número de casos ao lado: com cinco pontos, um r alto aparece por acaso",
      },
      {
        id: "an-duas-medidas-juntas--curva-com-zero",
        text: "Relação em curva pode ter correlação zero. Com x de −3 a 3 e y igual a x ao quadrado, o r dá 0, e mesmo assim y depende inteiramente de x. Correlação mede só quanto os pontos seguem uma reta. Sempre que o desenho mostrar U, degrau ou teto, o coeficiente não serve como resumo; descreva a forma ou divida em trechos",
      },
      {
        id: "an-duas-medidas-juntas--um-ponto-puxa",
        text: "Um ponto pode puxar tudo. Os casos (1;1), (2;1), (3;6), (4;1) e (5;2), escritos como (x;y), têm r de cerca de 0,15; com mais um ponto, (24;24), distante nas duas medidas, o r vai a 0,97. Antes de aceitar uma correlação alta, tire o ponto mais afastado e calcule de novo; se muda muito, a relação é uma história sobre aquele caso. Investigue o ponto: pode ser erro, um caso diferente ou a notícia",
      },
      {
        id: "an-duas-medidas-juntas--dois-grupos",
        text: "Dois grupos misturados criam ou invertem relação. Os casos (1;3), (2;2) e (3;1), em que uma sobe e a outra desce, mais (6;8), (7;7) e (8;6), dão r de −1 dentro de cada trio e 0,81 no conjunto. Pinte os pontos por casa ou por tipo. Se a relação desaparece ou muda de sinal dentro dos grupos, o que você via era a diferença entre eles",
      },
      {
        id: "an-duas-medidas-juntas--quatro-nuvens",
        text: "Existe um conjunto famoso de quatro nuvens de pontos, o quarteto de Anscombe, com o mesmo coeficiente, perto de 0,82: uma reta com ruído, uma curva, uma reta com um único ponto fora e um ponto distante que faz a relação sozinho. Só a primeira é descrita pelo número. Digite um deles numa planilha e veja. A lição: o coeficiente resume, e resumos diferentes das mesmas quantias escondem formas diferentes",
      },
      {
        id: "an-duas-medidas-juntas--andar-junto",
        text: "Andar junto não é causar. Três explicações a testar antes de dizer “causa”: a causa é a contrária; uma terceira coisa move as duas (casas maiores têm mais sócios e mais atrasos); ou foi acaso, escolhido entre muitas comparações. Diga “estão associadas” e proponha o que perguntar: comparar casas do mesmo tamanho, olhar antes e depois, sortear. A causa pede outro tipo de estudo",
      },
    ],
    tools: ["Planilha com gráfico de dispersão e `CORREL`", "O módulo `statistics` do Python"],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: gráfico de dispersão",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/scatterp.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: `statistics.correlation`",
        url: "https://docs.python.org/pt-br/3/library/statistics.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: relação entre duas variáveis",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de o assistente calcular, peça que descreva o que faria a correlação mentir naquele tipo de dado. Depois faça cada teste que ele propôs e veja quais se sustentam.",
      prompt:
        "Tenho dois números por [o que é cada linha]: [cole pares inventados]. Antes do coeficiente, descreva o gráfico de pontos (direção, forma, força, pontos soltos). Calcule r e repita sem o ponto mais afastado. Depois liste três explicações para as duas medidas andarem juntas que não sejam uma causar a outra, cada uma com o dado que eu precisaria para testá-la. Não use a palavra causa como conclusão. Se os pares forem poucos, diga o quanto isso enfraquece o resultado.",
    },
    challenge:
      "Monte dados inventados de pelo menos 12 casas com duas medidas em que a correlação é alta por causa de uma terceira (o tamanho, por exemplo). Faça o gráfico, calcule r no total e dentro de dois grupos de tamanho parecido, e escreva o parágrafo que diz o que se pode e o que não se pode afirmar.",
    mastery: [
      "Desenha os pontos e descreve direção, forma e força antes do número",
      "Reconhece curva, ponto que puxa e grupos misturados",
      "Calcula r e informa o número de casos",
      "Fala de associação e propõe o que testaria a causa",
    ],
    selfCheck: [
      {
        question: "r = 0 quer dizer que as duas medidas não têm relação?",
        answer:
          "Não. Quer dizer que nenhuma reta as resume. Uma relação em U ou em degraus pode dar r zero, mesmo que uma medida dependa inteiramente da outra; olhe o gráfico.",
      },
      {
        question: "Casas maiores têm mais atrasos. Crescer causa atrasos?",
        answer:
          "Não se sabe só por isso: mais empréstimos já produzem mais atrasos em quantidade. Compare taxas entre casas de tamanho diferente e procure outras explicações antes de falar em causa. Sem controlar o tamanho, o que se vê é só que casas com mais movimento têm mais de tudo, o que não diz nada sobre a causa do atraso em si.",
      },
    ],
  }),

  defineTopic("an-tendencia-e-estacao", {
    summary:
      "Separar numa série no tempo a tendência, a repetição de cada ano, o efeito de feriados e a quebra de série, antes de dizer que algo mudou.",
    why: "Os empréstimos caem de 178 em janeiro para 150 em fevereiro e alguém pede reunião urgente. Nos dois anos anteriores a queda foi igual: de 154 para 126 e de 130 para 102. Quem compara mês com mês enxerga a estação como notícia; quem olha a série inteira vê o que sobra depois dela, que é onde a mudança de verdade aparece.",
    subtopics: [
      {
        id: "an-tendencia-e-estacao--quatro-partes",
        text: "Pense em quatro partes. Nível: o patamar atual. Tendência: a direção ao longo de meses ou anos. Estação: o que se repete no mesmo período de cada ano. Sobra: o resto, onde moram o acaso e as novidades. Numa rede inventada de 36 meses, a base é 100 e cresce 2 por mês; dezembro e janeiro ganham 30 a mais. Ver as partes separadas é o que permite dizer “subiu” sem confundir com o calendário",
      },
      {
        id: "an-tendencia-e-estacao--media-movel",
        text: "Média móvel de doze meses: cada ponto é a média dos últimos doze. Como inclui um de cada mês do ano, a estação se cancela e sobra a tendência. No exemplo, ela sobe exatamente 2 por mês, sem os saltos de dezembro. Ela só existe a partir do 12º mês, e chega atrasada: uma mudança recente aparece devagar. Diga se a janela usa os doze anteriores ou é centrada no mês",
      },
      {
        id: "an-tendencia-e-estacao--mesmo-mes",
        text: "Compare cada mês com o mesmo mês do ano anterior: dezembro contra dezembro. No exemplo, o segundo dezembro dá 176 contra 152 do primeiro, 24 a mais, que é o crescimento de um ano. A estação sai da conta. O cuidado é que um mês atípico no ano anterior (uma greve, uma casa fechada) distorce a comparação deste ano, e vale olhar dois anos",
      },
      {
        id: "an-tendencia-e-estacao--feriado-que-anda",
        text: "Feriados móveis mudam de mês. O Carnaval caiu em março em 2025 e em fevereiro em 2026; a Páscoa também anda. Um fevereiro “fraco” pode ser só o feriado que veio para ele. Anote os feriados de cada mês na própria série e compare meses com o mesmo calendário, ou por dia aberto. Festas locais e férias escolares fazem o mesmo efeito sem aparecer em calendário nacional",
      },
      {
        id: "an-tendencia-e-estacao--quebra-de-serie",
        text: "Quebra de série é quando o que se mede muda: uma casa fechou, outra abriu, o sistema de registro trocou, o prazo passou a ser de dez dias. A linha dá um degrau que não é comportamento. Marque a data no gráfico, compare antes e depois só com o que ficou igual e, se não der, comece a série de novo ali. Nunca junte duas séries incomparáveis para ter uma linha mais longa",
      },
      {
        id: "an-tendencia-e-estacao--serie-curta",
        text: "Com menos de dois anos, não se separa estação de tendência: um único dezembro alto pode ser costume ou novidade. Diga isso em vez de ajustar uma linha em seis pontos. Métodos prontos de ajuste sazonal, como o usado pelo censo dos Estados Unidos, pedem séries longas e cuidado; entender a ideia com média móvel e mesmo mês já resolve muita reunião",
      },
      {
        id: "an-tendencia-e-estacao--dias-do-mes",
        text: "Meses têm 28 a 31 dias e quatro ou cinco sábados. Se o movimento se concentra no sábado, um mês com cinco sobe sozinho. Divida por dia aberto quando isso importa, e compare meses com o mesmo número de sábados quando houver dúvida. Anote na série o número de sábados e feriados: duas colunas explicam muitos picos",
      },
      {
        id: "an-tendencia-e-estacao--o-que-mudou-sem-dezembro",
        text: "Escreva o que mudou depois de tirar o que se repete: “a rede cresce cerca de 2 empréstimos por mês há três anos; o fevereiro menor é o de sempre, depois das férias”. Se a sobra mostrar algo novo, como um mês fora do padrão, investigue a causa antes de chamar de tendência. Um ponto é um ponto; vários seguidos no mesmo lado começam a ser conversa",
      },
    ],
    tools: [
      "Planilha, com gráfico de linha e média móvel",
      "Um calendário de feriados e de dias abertos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: médias móveis e suavização",
        url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc42.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: modelos de série no tempo",
        url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc44.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "US Census: programa de ajuste sazonal X-13ARIMA-SEATS",
        url: "https://www.census.gov/data/software/x13as.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: séries no tempo",
        url: "https://pandas.pydata.org/docs/user_guide/timeseries.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que invente uma série com uma mudança escondida e procure-a você, com média móvel e mesmo mês. Só depois peça a explicação dele. Anote o mês que você apontou antes de pedir a resposta.",
      prompt:
        "Gere uma série mensal inventada de três anos com tendência, repetição em dezembro e janeiro, um feriado móvel e uma quebra num mês que você não vai me dizer. Dê só os números e o calendário. Depois que eu calcular a média móvel de doze meses e a comparação com o mesmo mês e apontar a quebra, confirme ou corrija, mostrando o método, e diga o que mais poderia produzir o mesmo desenho. Diga também o que três anos de dados não bastam para afirmar, e o que eu pediria a quem guarda o registro.",
    },
    challenge:
      "Monte 30 meses inventados de uma casa com estação forte, um fechamento temporário e um feriado móvel. Entregue o gráfico, a média móvel, a comparação com o mesmo mês, a marca da quebra e um parágrafo dizendo o que mudou e o que só parece ter mudado, com o que você ainda não consegue afirmar.",
    mastery: [
      "Separa tendência, estação, sobra e quebra numa série",
      "Usa média móvel e mesmo mês sabendo o que cada um esconde",
      "Considera feriado móvel, sábados e casa fechada",
      "Diz quando a série é curta demais para concluir",
    ],
    selfCheck: [
      {
        question: "Por que a média móvel de doze meses apaga a estação?",
        answer:
          "Porque cada janela tem exatamente um janeiro, um fevereiro e assim por diante; o que se repete todo ano entra igual em todas as janelas e não provoca subida nem descida.",
      },
      {
        question: "Uma casa fechou em maio e o total da rede caiu. Houve queda de interesse?",
        answer:
          "Não dá para dizer: é quebra de série. Compare só as casas abertas nos dois períodos e marque o fechamento no gráfico. Sem o ajuste, o fechamento vira uma queda que não descreve o comportamento de ninguém, e a decisão tomada em cima dela sai errada.",
      },
    ],
  }),

  defineTopic("an-dinheiro-de-anos-diferentes", {
    summary:
      "Comparar valores em dinheiro de datas diferentes com um índice de preços, em base cem, dizendo qual índice e de que mês é o valor.",
    why: "A multa de um dia de atraso é de 1,50 há anos, e a direção acha que não a mudou. Mudou: os outros preços subiram, e 1,50 de agora compra menos que 1,50 de antes. Somar ou comparar reais de épocas diferentes como se fossem iguais transforma inflação em crescimento ou esconde uma perda.",
    subtopics: [
      {
        id: "an-dinheiro-de-anos-diferentes--nao-se-somam",
        text: "Um real de anos diferentes não é a mesma quantidade de coisas. Somar gasto de cinco anos como está dá um número que não é de época nenhuma. Comparar o gasto de hoje com o de 2020 sem ajuste conta como aumento o que é só preço. Antes de qualquer conta, marque em cada valor o mês a que se refere. Valor sem data não se compara",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--indice-e-base",
        text: "Um índice de preços é uma régua: mostra quanto o conjunto de preços variou desde uma data de referência. Base cem significa que o mês escolhido vale 100: se o índice está em 120, os preços subiram 20 desde então. Para mudar de base, divida todos os valores pelo índice do novo mês de referência e multiplique por 100. Os números inventados desta área são só para treinar",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--acumular",
        text: "Taxas mensais não se somam: multiplicam-se. Com 1,0%, 0,5% e −0,2% em três meses, o índice vai de 100 para `100 × 1,01 × 1,005 × 0,998`, cerca de 101,30. Em três meses pequenos a soma fica quase igual; com doze meses de 1%, o acumulado é de 12,7%, e a soma, 12%. Na planilha, com as taxas em B2:B13, ponha em C2 o fator do mês, `=1+B2`, arraste até C13 e multiplique a coluna: `=MULT(C2:C13)-1` (em inglês, `PRODUCT`). Se a fonte escreve 0,42 para dizer 0,42%, como a série do Banco Central, o fator é `=1+B2/100`. Mês em branco vira fator 1, isto é, inflação zero sem aviso: antes de confiar, veja se `=CONT.NÚM(B2:B13)` dá 12",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--trazer-para-o-mesmo-mes",
        text: "Para trazer um valor a um mês de referência: `valor × índice_do_mês_de_destino / índice_do_mês_de_origem`. Uma multa de 1,50 definida quando o índice era 100 equivale a 1,80 quando ele está em 120. Ao contrário: 1,50 de hoje, medido nos preços do começo, vale 1,25. Escreva sempre “em reais de março de 2026” ao lado do resultado, e use o mesmo mês em toda a tabela. Se você tem taxas mensais, e não o índice, multiplique da taxa do mês seguinte ao do valor até a do mês de destino",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--qual-indice",
        text: "Há vários índices, cada um mede um conjunto de preços diferente, como o do consumidor ou o do atacado e da construção. O IPCA, calculado pelo IBGE, é o índice de preços ao consumidor usado na meta de inflação do país; o Banco Central distribui a série e tem uma calculadora para correção de valores. Escolha o que se parece com o que você está comparando, e diga qual foi. Mudar de índice pode mudar a conclusão em casos apertados",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--quando-o-nominal-serve",
        text: "Nem toda comparação pede ajuste. Se a pergunta é sobre o dinheiro que entrou no caixa, o valor como foi pago (nominal) é o certo. Se é sobre o peso da multa no bolso, ou se a rede arrecada mais ou menos em poder de compra, ajuste (valor real). Diga qual dos dois está mostrando. Misturar numa mesma coluna valores nominais e reais é pior que não ajustar",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--aumento-que-perde",
        text: "Aumento que perde da inflação é redução real. A multa passou de 1,50 para 1,65, alta de 10%, enquanto o índice subiu de 100 para 120. Em poder de compra: `1,65 / 1,2 = 1,375`, cerca de 8% abaixo do 1,50 original. A conta não é 10% menos 20%, e sim a divisão dos dois fatores. Informe o nominal e o real juntos, para não parecer contradição",
      },
      {
        id: "an-dinheiro-de-anos-diferentes--dizer-o-mes",
        text: "Toda saída com dinheiro diz o índice, o mês de referência e a fonte: “valores em reais de março de 2026, corrigidos pelo IPCA”. A Calculadora do Cidadão inclui a taxa do mês inicial: para comparar com a razão entre índices, ponha nela, como data inicial, o mês seguinte ao do valor. Guarde a tabela do índice usada, com a data de download, porque séries são revisadas às vezes. Se os dados originais só têm o ano, escolha um mês (ou a média do ano) e escreva a escolha; a precisão do resultado não pode passar da precisão da data",
      },
    ],
    tools: [
      "Planilha, com uma coluna de índice",
      "Calculadora do Cidadão do Banco Central, para conferir um valor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Banco Central: séries do IPCA em dados abertos",
        url: "https://dadosabertos.bcb.gov.br/dataset?q=ipca",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Banco Central: carta sobre a meta de inflação, medida pelo IPCA",
        url: "https://www.bcb.gov.br/content/controleinflacao/controleinflacao_docs/carta_aberta/OF_CIO_17431_2025_BCB_SECRE_01.pdf",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Banco Central: Calculadora do Cidadão",
        url: "https://www.bcb.gov.br/meubc/calculadoradocidadao",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Banco Central: portal de dados abertos",
        url: "https://dadosabertos.bcb.gov.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Calcule primeiro com um índice que você digitou e peça ao assistente só a conferência. O número do índice vem da fonte oficial, e não da memória dele. Refaça uma linha na calculadora.",
      prompt:
        "Tenho valores em reais em vários meses e um índice de preços que copiei de uma fonte oficial: [cole valores e índice]. Traga todos para reais de [mês], mostrando a fórmula de cada linha, e diga a variação nominal e a real entre o primeiro e o último. Não complete meses faltando nem use índices de memória. Se o mês pedido não estiver na tabela, pare e diga o que falta. Mostre também, para o primeiro valor, o caminho inverso: quanto o valor de hoje valeria no mês inicial, para eu conferir as duas direções.",
    },
    challenge:
      "Pegue a série do IPCA no portal do Banco Central, escolha um preço que mudou pouco ou nada em cinco anos (uma taxa, uma mensalidade inventada) e traga os valores para o mesmo mês. Apresente nominal, real, a diferença acumulada calculada multiplicando as taxas e confira um valor na Calculadora do Cidadão, pondo como data inicial o mês seguinte ao do valor.",
    mastery: [
      "Traz valores de datas diferentes para o mesmo mês com um índice",
      "Acumula taxas multiplicando fatores",
      "Distingue valor nominal de real e escolhe pelo que se pergunta",
      "Declara índice, mês de referência e fonte",
    ],
    selfCheck: [
      {
        question: "A multa subiu 10% e a inflação do período foi 20%. Ela ficou mais cara?",
        answer:
          "Não em poder de compra: dividindo 1,10 por 1,20 sobra cerca de 0,92, ou seja, a multa vale uns 8% menos que antes, embora o número no papel seja maior.",
      },
      {
        question: "Por que não somar os percentuais mensais para obter o do ano?",
        answer:
          "Porque cada mês incide sobre o nível já alterado. O acumulado é o produto dos fatores `1 + taxa` menos 1; a soma se afasta dele quanto mais meses e quanto maiores as taxas.",
      },
    ],
  }),
];
