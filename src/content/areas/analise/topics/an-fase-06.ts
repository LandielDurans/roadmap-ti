import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_06: Topic[] = [
  defineTopic("an-ficha-do-indicador", {
    summary:
      "Escrever a ficha de um indicador antes de calculá-lo: nome, conta em português e em consulta, quem entra, dono, fonte, atualização, o que ele não mede, que comportamento ele provoca e a versão da definição.",
    why: "A gerente da casa Barra diz que há 80 sócios ativos; a direção diz 130. Ninguém errou a conta: uma conta quem pegou algo emprestado em 90 dias, a outra conta quem não pediu para sair. A reunião vira disputa de planilha e a decisão fica para depois. Uma ficha de meia página, combinada antes, faz os dois discutirem o que querem saber, e não qual número está certo.",
    subtopics: [
      {
        id: "an-ficha-do-indicador--um-nome-uma-ideia",
        text: "O nome precisa significar a mesma coisa para quem lê. “Sócio ativo”, “atraso” e “pedido atendido” parecem óbvios e não são. Quando duas áreas querem contas diferentes, dê dois nomes (“sócio inscrito” e “sócio com empréstimo em 90 dias”) em vez de escolher um vencedor e deixar o outro lado refazendo a própria planilha",
      },
      {
        id: "an-ficha-do-indicador--conta-em-portugues-e-consulta",
        text: "Escreva a conta de dois jeitos. Em português: “dos empréstimos devolvidos no mês, a parte que voltou depois do prazo”. Em consulta: `SELECT AVG(voltou > prazo) FROM emprestimo WHERE voltou >= '2026-03-01' AND voltou < '2026-04-01'`, que no SQLite dá a fração. Se as duas frases não disserem o mesmo, a ficha não está pronta",
      },
      {
        id: "an-ficha-do-indicador--quem-entra",
        text: "Liste quem entra em cima, quem entra embaixo e quem fica de fora dos dois. Devolver no dia do prazo não é atraso. O que ainda está na rua, vencido, não aparece na taxa dos devolvidos, e por isso a ficha pede um segundo número ao lado: quantos vencidos ainda não voltaram",
      },
      {
        id: "an-ficha-do-indicador--dono-fonte-atualizacao",
        text: "Três linhas práticas: quem responde pela definição (uma pessoa, não um setor), de que tabela ou arquivo o número sai e com que frequência é atualizado. Acrescente até quando o dado costuma estar completo: se a devolução de sábado só é registrada na segunda, o número de domingo é parcial",
      },
      {
        id: "an-ficha-do-indicador--o-que-nao-mede",
        text: "Escreva o que o indicador não diz. A taxa de atraso não mede quantos dias de atraso, nem o estrago na ferramenta, nem o vizinho que desistiu de pedir. Uma linha como “não serve para comparar casas com menos de 20 devoluções no mês” (limite escolhido pela casa) poupa conclusão tirada de três casos",
      },
      {
        id: "an-ficha-do-indicador--numero-que-incentiva-o-errado",
        text: "Pergunte como alguém melhoraria o número sem melhorar o serviço. Se a casa é cobrada por poucos atrasos, pode esticar o prazo ou registrar a volta com data antiga. Se é cobrada por muitos atendidos, pode não anotar o pedido recusado. Ponha ao lado um segundo número que piora quando o primeiro é forçado",
      },
      {
        id: "an-ficha-do-indicador--resultado-e-caminho",
        text: "Indicador de resultado conta o que aconteceu (parte atendida no mês); de caminho conta o que costuma vir antes e dá para mexer (ferramentas paradas esperando conserto). Acompanhar só o resultado avisa tarde; só o caminho, sem conferir que ele se liga ao resultado, deixa a equipe ocupada à toa",
      },
      {
        id: "an-ficha-do-indicador--versao-com-data",
        text: "A definição muda, e a série antiga não muda sozinha. Guarde versão, data, o que mudou e quem aprovou. Se “pedido recusado” passar a incluir o cancelado por falta de ferramenta em abril, recalcule os meses anteriores com a regra nova ou marque o degrau no gráfico, para ninguém ler a mudança de regra como piora",
      },
    ],
    tools: [
      "Editor de texto ou uma aba da planilha com um modelo de ficha",
      "O SQL do próprio site, para escrever a conta como consulta",
      "Metabase (programa de painéis, montado mais adiante nesta fase), onde uma métrica salva guarda a fórmula que outras perguntas reutilizam",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Governo britânico: como definir métricas de desempenho de um serviço",
        url: "https://www.gov.uk/service-manual/measuring-success/how-to-set-performance-metrics-for-your-service",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GrowthBook: métricas, numerador e denominador",
        url: "https://docs.growthbook.io/app/metrics",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metabase: métricas salvas",
        url: "https://www.metabase.com/docs/latest/data-modeling/semantic-layer/metrics",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que faça o papel de quem vai ler o número de má vontade: que dúvida de definição sobra e como forçar o resultado. A decisão sobre quem entra é de vocês, e a consulta você roda e confere num caso contado à mão.",
      prompt:
        "Vou escrever a ficha de um indicador e quero que você ache os buracos.\n\nNome: [nome]\nPara que decisão serve: [frase]\nConta em português: [frase]\nTabelas e colunas, sem dado real: [lista]\n\nFaça até oito perguntas sobre quem entra e quem fica de fora, uma de cada vez, incluindo vazio, repetido, cancelado, período e data de corte. Depois diga duas maneiras de melhorar o número sem melhorar nada e que segundo indicador denunciaria cada uma. Não invente a resposta por mim.",
    },
    challenge:
      "Escolha “sócio ativo” ou “pedido atendido” na rede de ferramentas inventada. Peça a duas pessoas que definam sozinhas, calcule as duas versões numa tabela pequena feita por você e escreva a ficha combinada, com a consulta, o que fica de fora, o contra-indicador e a versão datada. Entregue a ficha e as duas contas originais.",
    mastery: [
      "Escreve a conta em português e em consulta e mostra que dão o mesmo número.",
      "Diz quem fica fora do numerador e do denominador e por quê.",
      "Aponta um jeito de enganar o indicador e o número que o denuncia.",
      "Versiona a definição e trata o degrau na série.",
    ],
    selfCheck: [
      {
        question:
          "Duas pessoas trazem números diferentes de sócios ativos. Qual a primeira pergunta?",
        answer:
          "Como cada uma contou: que acontecimento torna alguém ativo, em que janela de tempo e sobre que lista. Na maior parte desses casos vale mais nomear as duas contagens e escolher qual responde à decisão em pauta do que procurar um erro. Só depois de alinhar a definição faz sentido conferir a planilha.",
      },
      {
        question: "Por que acompanhar os vencidos não devolvidos ao lado da taxa de atraso?",
        answer:
          "Porque a taxa calculada sobre devolvidos só enxerga o que voltou. Uma ferramenta vencida há um mês não entra nem em cima nem embaixo, e a casa com o pior problema pode exibir uma taxa baixa. O segundo número mostra o que a taxa esconde e desencoraja deixar a devolução sem registrar.",
      },
    ],
  }),
  defineTopic("an-abrir-o-numero", {
    summary:
      "Abrir uma queda em partes que somam a diferença inteira: por casa, ferramenta ou dia, e entre movimento e taxa. Reconhecer a mudança de mistura, saber que a ordem muda a leitura e parar quando a decisão está clara.",
    why: "“Atendemos 60 pedidos a menos em março” não diz o que fazer. Pode ter vindo menos gente pedir, pode ter faltado ferramenta, ou uma casa que recusa mais pode ter recebido uma fatia maior dos pedidos. Cada causa leva a uma ação diferente. Abrir o número com uma conta que fecha impede que a explicação seja a primeira hipótese que alguém disse em voz alta.",
    subtopics: [
      {
        id: "an-abrir-o-numero--em-partes-que-somam",
        text: "Comece com o total e a diferença. No caso inventado, somando as casas Centro e Barra, fevereiro teve 355 pedidos atendidos e março 295: menos 60. Abra por uma coluna em que cada linha caiba em um grupo só, como casa. A casa Centro passou de 285 para 190 e a Barra de 70 para 105: menos 95 mais 35 dá os menos 60. Se não somar, falta um grupo",
      },
      {
        id: "an-abrir-o-numero--movimento-e-taxa",
        text: "Atendidos é pedidos vezes taxa de atendimento. Fevereiro: 400 pedidos, 88,75% atendidos. Março: 350 pedidos, 84,29%. A parte do movimento é (350 − 400) × 0,8875 = −44,4; a parte da taxa é 350 × (0,8429 − 0,8875) = −15,6. As duas somam −60, sem sobra, porque a primeira usa a taxa antiga e a segunda o movimento novo",
      },
      {
        id: "an-abrir-o-numero--por-casa-tipo-dia",
        text: "Abra por uma dimensão de cada vez: casa, tipo de ferramenta, dia da semana. Cada abertura é uma pergunta, e todas fecham no mesmo total. Contribuições não se somam entre dimensões: a queda da casa Centro e a queda das furadeiras podem ser os mesmos pedidos contados por dois ângulos",
      },
      {
        id: "an-abrir-o-numero--pequeno-com-queda-enorme",
        text: "Ordene pela contribuição, em unidades, e não pela variação em porcentagem. Uma casa que foi de 4 para 1 pedido atendido caiu três quartos e responde por 3 pedidos; outra que caiu um décimo de 500 responde por 50. Mostre as duas colunas, e deixe a absoluta decidir a ordem",
      },
      {
        id: "an-abrir-o-numero--efeito-da-mistura",
        text: "No mesmo exemplo, a casa Centro atende 95% e a Barra 70% nos dois meses: nenhuma piorou. Os pedidos é que migraram, de 300 e 100 para 200 e 150, e a taxa geral caiu de 88,75% para 84,29% só por isso. Os 15,6 pedidos da parte de taxa são mistura. Confira sempre a taxa dentro de cada grupo",
      },
      {
        id: "an-abrir-o-numero--a-ordem-muda-a-leitura",
        text: "Se o movimento for medido com a taxa nova e a taxa com o movimento antigo, as partes mudam: −42,1 e −17,9 no exemplo, com o mesmo total. Nenhuma das duas divisões é a verdadeira; diga qual ordem usou e mantenha a mesma no mês seguinte. O mesmo vale para abrir por casa antes de ferramenta, ou o contrário",
      },
      {
        id: "an-abrir-o-numero--quando-parar",
        text: "Abra até que mais um nível não mude a decisão. Se a queda é quase toda da casa Centro por falta de movimento, saber que foi às terças pode não mudar nada. Guarde as aberturas que descartou, com o resultado, para responder a quem perguntar e para não refazê-las no mês que vem",
      },
      {
        id: "an-abrir-o-numero--a-frase-que-resume",
        text: "Feche com uma frase que a pessoa consegue somar: “60 atendidos a menos: cerca de 44 porque chegaram menos pedidos e 16 porque mais pedidos foram à casa Barra, que recusa mais; nenhuma casa mudou a própria taxa”. Ela separa o que se observa do que ainda é palpite sobre o motivo da mudança",
      },
    ],
    tools: [
      "Planilha gratuita, com uma coluna de contribuição e uma célula que confere a soma",
      "O SQL do próprio site, para somar por grupo nos dois períodos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Enciclopédia de Stanford: o paradoxo de Simpson",
        url: "https://plato.stanford.edu/entries/paradox-simpson/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metabase: comparar períodos de uma série",
        url: "https://www.metabase.com/learn/metabase-basics/querying-and-dashboards/time-series/time-series-comparisons",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça as fórmulas e faça você as contas, com uma célula que compara a soma das partes com a diferença total. Quando o assistente oferecer a causa da queda, trate como hipótese a verificar no dado, não como resultado.",
      prompt:
        "Quero abrir a diferença de um número entre dois períodos.\n\nNúmero: [ex.: pedidos atendidos]\nEle é a multiplicação de: [movimento] por [taxa]\nTabela por grupo, inventada ou já somada, sem dado pessoal: [cole, com os dois períodos]\n\nMostre a parte do movimento, a parte da taxa e, dentro da taxa, o que vem de cada grupo ter mudado e o que vem da mistura entre grupos. Escreva cada conta. Termine conferindo que as partes somam a diferença e liste o que os números não permitem afirmar sobre a causa.",
    },
    challenge:
      "Monte na planilha dois meses inventados de duas casas com taxas de atendimento diferentes, de modo que nenhuma mude de taxa e o total caia. Abra a queda em movimento e mistura nas duas ordens e escreva a frase final. Entregue a planilha com a célula de conferência zerada e a frase que um colega conseguiu refazer somando.",
    mastery: [
      "Abre uma diferença em partes que fecham no total.",
      "Separa movimento, taxa e mistura com conta mostrada.",
      "Ordena grupos pela contribuição absoluta e explica por quê.",
      "Declara a ordem usada e diz o que ela muda.",
      "Para de abrir quando a decisão já não depende do próximo nível.",
    ],
    selfCheck: [
      {
        question:
          "A taxa geral caiu e todas as casas mantiveram a própria taxa. Como isso é possível?",
        answer:
          "A taxa geral é uma média em que cada casa pesa pelo seu movimento. Se os pedidos passam a se concentrar na casa de taxa menor, a média desce sem que ninguém atenda pior. Por isso se olha a taxa dentro de cada grupo e o peso de cada um nos dois períodos antes de falar em piora.",
      },
      {
        question: "Por que não somar a queda por casa com a queda por ferramenta?",
        answer:
          "Porque as duas aberturas dividem o mesmo total de dois jeitos. Cada pedido pertence a uma casa e também a uma ferramenta, então somar as duas listas contaria cada um duas vezes. Cada dimensão deve fechar sozinha; para cruzar as duas, monta-se uma tabela casa por ferramenta.",
      },
    ],
  }),
  defineTopic("an-meta-e-faixa-normal", {
    summary:
      "Distinguir o balanço normal de um número da mudança que merece conversa: faixa calculada da própria história, sinais fora dela, o custo de reagir ao acaso, a diferença entre meta e faixa e quando recalcular.",
    why: "Numa semana a casa Mirante atende 47 pedidos, na outra 53. Se o painel pinta de vermelho tudo que fica abaixo de 50, a gerente convoca reunião por oscilação, inventa uma explicação, muda alguma coisa e na semana seguinte o número volta sozinho. Depois de algumas dessas, ninguém mais olha o vermelho, nem no dia em que ele avisa de um problema de verdade.",
    subtopics: [
      {
        id: "an-meta-e-faixa-normal--todo-numero-balanca",
        text: "Sem nada mudar, contagens e taxas sobem e descem de uma semana para a outra. Antes de comentar uma variação, ponha os últimos meses no gráfico e veja de quanto ela costuma ser. Comparar só com o ponto anterior faz qualquer oscilação parecer notícia",
      },
      {
        id: "an-meta-e-faixa-normal--faixa-da-propria-historia",
        text: "Com as dez semanas inventadas 52, 47, 53, 49, 51, 48, 50, 54, 46 e 50, a média é 50. A diferença entre vizinhas, sem sinal, tem média de 4,22. O gráfico de valores individuais usa média mais ou menos 2,66 vezes esse número: de 38,8 a 61,2. O fator 2,66 é 3 dividido por 1,128, como mostra o manual do NIST",
      },
      {
        id: "an-meta-e-faixa-normal--ponto-fora-e-sequencia",
        text: "Um ponto fora da faixa pede olhar o que houve: 70 pedidos sai, 58 não. Também chama atenção uma sequência longa do mesmo lado da média; uma regra conhecida, das chamadas regras Western Electric, usa oito seguidos. Cada regra a mais pega mudanças menores e também dispara mais vezes à toa",
      },
      {
        id: "an-meta-e-faixa-normal--reagir-ao-ruido",
        text: "Com meta de 50 e semáforo simples, aquelas dez semanas teriam quatro vermelhas (47, 49, 48 e 46), todas dentro da faixa normal: quatro reuniões para explicar o acaso. Conte, na sua própria série, quantos alarmes a regra atual teria dado no passado antes de propor mantê-la",
      },
      {
        id: "an-meta-e-faixa-normal--meta-de-onde-veio",
        text: "Pergunte de onde saiu a meta: necessidade (ter ferramenta para nove de cada dez pedidos num mutirão), história, comparação com outra casa ou um número redondo que alguém disse. Registre a origem na ficha. Meta acima do topo da faixa não se alcança esperando: pede uma mudança no jeito de trabalhar",
      },
      {
        id: "an-meta-e-faixa-normal--meta-nao-e-faixa",
        text: "A faixa diz o que o processo vem fazendo; a meta diz o que se quer. São duas linhas, com rótulos diferentes. Dá para estar dentro da faixa e longe da meta, o que é um processo estável e insuficiente, ou fora da faixa e acima da meta, o que ainda merece investigação",
      },
      {
        id: "an-meta-e-faixa-normal--semaforo-por-um-decimo",
        text: "Verde em 90,0 e vermelho em 89,9 trata uma diferença de um pedido em mil como mudança de estado. Prefira mostrar o número, a meta e a faixa juntos, e destaque só o que saiu dela. Se o semáforo for exigido, dê a ele uma zona de atenção e escreva o que se faz em cada cor",
      },
      {
        id: "an-meta-e-faixa-normal--recalcular-depois",
        text: "A faixa não se recalcula a cada semana, senão acompanha o problema e o torna normal. Recalcule quando houver uma mudança real e conhecida, como uma casa nova ou outra regra de prazo, depois de juntar semanas suficientes do novo jeito. Marque no gráfico a data em que a faixa trocou e o motivo",
      },
    ],
    tools: [
      "Planilha gratuita, com colunas de média, amplitude entre vizinhas e limites",
      "Gráfico de linha com três linhas de referência: média e os dois limites",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: gráfico de controle para medidas individuais",
        url: "https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: como comunicar qualidade, incerteza e mudança",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: métricas de desempenho de um serviço",
        url: "https://www.gov.uk/service-manual/measuring-success/how-to-set-performance-metrics-for-your-service",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a explicação das contas, não o veredito. A faixa você calcula na planilha e confere dois limites à mão; a pergunta “o que mudou nessa semana?” se responde com quem trabalha na casa.",
      prompt:
        "Tenho uma série de um indicador e quero saber quando reagir.\n\nValores em ordem, inventados ou já somados: [lista]\nMeta atual e de onde ela veio: [texto]\nMudanças conhecidas no período, com data: [lista]\n\nExplique passo a passo a média, a amplitude entre vizinhos e os limites com o fator 2,66. Aponte pontos fora e sequências do mesmo lado. Conte quantos alertas a regra atual teria dado. Diga se vale recalcular a faixa em alguma data e o que não dá para concluir com esse tanto de pontos.",
    },
    challenge:
      "Invente vinte semanas de pedidos atendidos, com uma mudança real a partir da décima quinta. Calcule a faixa com as catorze primeiras, marque os pontos fora e a sequência do mesmo lado e compare com um semáforo por meta. Entregue o gráfico, a contagem de alarmes de cada regra e a data a partir da qual você recalcularia.",
    mastery: [
      "Calcula a faixa de valores individuais e confere os limites à mão.",
      "Separa um ponto fora de uma oscilação comum.",
      "Conta quantos alarmes falsos uma regra teria dado no passado.",
      "Mostra meta e faixa como coisas diferentes e escreve a origem da meta.",
    ],
    selfCheck: [
      {
        question:
          "O número está há nove semanas acima da média, sem sair dos limites. Há algo a dizer?",
        answer:
          "Sim. Uma sequência longa do mesmo lado é pouco provável quando nada mudou, mesmo sem ponto fora, e pela regra de oito seguidos ela já conta como sinal. Vale procurar o que começou naquela época. Se houver uma mudança real e ela for ficar, a faixa passa a ser recalculada com o novo patamar.",
      },
      {
        question: "Por que não recalcular média e limites a cada novo ponto?",
        answer:
          "Porque o ponto ruim entraria na própria régua que deveria julgá-lo. Uma piora lenta puxaria a média para baixo e alargaria os limites, e nada jamais apareceria como fora. A régua fica fixa num período de referência e só muda com uma razão conhecida, registrada com data.",
      },
    ],
  }),
  defineTopic("an-modelo-do-painel", {
    summary:
      "Montar as tabelas que um painel precisa: uma de acontecimentos, cadastros em volta, calendário completo, ligações de um para muitos, o caminho do filtro, medidas calculadas na hora e totais que não são soma.",
    why: "O painel começa com uma planilha única em que o nome da casa, o valor da ferramenta e o bairro do sócio se repetem em cada linha. Funciona até alguém pedir a taxa de recusa junto da de atraso e um filtro por mês que valha para as duas: os números duplicam, somem casas sem movimento e o total não confere. O modelo decide se o painel responde ou se cada gráfico vira um remendo.",
    subtopics: [
      {
        id: "an-modelo-do-painel--acontecimentos-e-cadastros",
        text: "Separe o que acontece do que descreve. `emprestimo` e `pedido` registram acontecimentos, com datas e chaves, e crescem todo dia. `socio`, `catalogo` e a lista de casas descrevem, mudam pouco e servem para filtrar e agrupar. O guia da Microsoft chama as primeiras de fatos e as segundas de dimensões, num desenho em estrela",
      },
      {
        id: "an-modelo-do-painel--o-que-e-uma-linha",
        text: "Diga em uma frase o que é uma linha de cada tabela de acontecimentos: um empréstimo de uma ferramenta para um sócio. Se uma linha puder ser um empréstimo ou um pagamento de multa, as contas se misturam. Juntar um empréstimo a três pagamentos triplica o empréstimo: conte as linhas antes e depois de juntar",
      },
      {
        id: "an-modelo-do-painel--calendario-completo",
        text: "Faça uma tabela de datas sem buracos, um dia por linha, com mês, semana, dia da semana e feriado. Ela faz o dia sem empréstimo aparecer como zero e dá o mesmo agrupamento de mês para todas as tabelas. No Power BI, as funções de tempo pedem uma tabela assim, com datas únicas",
      },
      {
        id: "an-modelo-do-painel--direcao-do-filtro",
        text: "A ligação é de um para muitos: uma casa, muitos empréstimos. O filtro vai do lado um para o lado muitos, e escolher “Barra” reduz os empréstimos. O caminho contrário, filtrar o cadastro pelos acontecimentos, precisa ser pedido e pode criar respostas ambíguas quando há várias rotas. Cadastro sem movimento continua existindo",
      },
      {
        id: "an-modelo-do-painel--dois-acontecimentos",
        text: "`pedido` e `emprestimo` não se ligam diretamente um ao outro para a comparação: ambos se ligam à casa e ao calendário. Some cada um no seu grupo e só então ponha lado a lado. Juntar as duas tabelas cruas por casa multiplica cada pedido por cada empréstimo daquela casa",
      },
      {
        id: "an-modelo-do-painel--medida-e-coluna",
        text: "Coluna guardada é calculada linha a linha, como `dias_de_atraso`, e pode filtrar. Medida é calculada na hora, sobre as linhas que o filtro deixou, como a taxa. Taxa não vira coluna: a média das taxas de cada linha ou de cada casa não é a taxa do conjunto. Guarde contagens e calcule a divisão no fim",
      },
      {
        id: "an-modelo-do-painel--total-que-nao-e-soma",
        text: "Sócios distintos por casa somam mais que os sócios distintos da rede, porque quem pega em duas casas é contado em cada uma. O mesmo vale para taxa, média e mediana. Deixe o total ser recalculado sobre todas as linhas, rotule-o e confira-o com uma consulta própria",
      },
      {
        id: "an-modelo-do-painel--dax-ao-lado-do-sql",
        text: "Para ler um modelo de Power BI: `Devolvidos = CALCULATE(COUNTROWS(emprestimo), NOT ISBLANK(emprestimo[voltou]))` corresponde a `SELECT COUNT(voltou) FROM emprestimo`. Os filtros da tela entram como um `WHERE` que você não vê. `DIVIDE([Atrasados], [Devolvidos])` devolve vazio, e não erro, quando não há devolvidos",
      },
    ],
    tools: [
      "Lápis e papel para desenhar as tabelas e o lado um de cada ligação",
      "O SQL do próprio site, para conferir a contagem antes e depois de juntar",
      "Metabase (programa de painéis, montado mais adiante nesta fase), onde um modelo salvo serve de ponto de partida para perguntas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Power BI: esquema em estrela",
        url: "https://learn.microsoft.com/pt-br/power-bi/guidance/star-schema",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Power BI: tabelas de datas",
        url: "https://learn.microsoft.com/pt-br/power-bi/guidance/model-date-tables",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Power BI: medidas",
        url: "https://learn.microsoft.com/pt-br/power-bi/transform-model/desktop-measures",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Metabase: modelos",
        url: "https://www.metabase.com/docs/latest/data-modeling/models/models",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva as tabelas e peça ao assistente que aponte onde a junção multiplicaria linhas. Confira cada aviso com uma contagem. Fórmula em DAX que ele sugerir é leitura: compare com a consulta em SQL que você sabe rodar.",
      prompt:
        "Revise o modelo de um painel pequeno.\n\nPerguntas que o painel precisa responder: [lista]\nTabelas, com colunas e o que é uma linha de cada uma, sem dados reais: [descreva]\nLigações que pensei: [quais]\n\nDiga quais são de acontecimentos e quais de cadastro, onde o filtro não chega, onde uma junção contaria em dobro e que totais não podem ser somados. Para cada problema, dê a consulta curta de contagem que o revela. Não proponha um armazém de dados: o modelo vive no arquivo do painel.",
    },
    challenge:
      "Desenhe e monte com dados inventados as tabelas de empréstimo, pedido, sócio, ferramentas, casas e um calendário de dois meses. Responda em SQL: taxa de recusa e de atraso por casa e mês, incluindo casa sem movimento. Entregue o desenho, as consultas, a contagem antes e depois de cada junção e um total que não é soma, explicado.",
    mastery: [
      "Separa acontecimentos de cadastros e diz o que é uma linha.",
      "Usa um calendário completo para mostrar o dia e o mês sem movimento.",
      "Compara dois acontecimentos sem multiplicar linhas.",
      "Explica por que um total recalculado difere da soma das partes.",
      "Lê uma medida em DAX e escreve a consulta equivalente.",
    ],
    selfCheck: [
      {
        question:
          "A casa Ilha não aparece no gráfico de março, que antes a mostrava. O modelo pode ser a causa?",
        answer:
          "Pode. Se o gráfico parte da tabela de acontecimentos, uma casa sem empréstimo no mês não tem linha e some. Partindo do cadastro de casas e do calendário, ela aparece com zero. Antes, confira se foi mesmo falta de movimento e não um arquivo que deixou de chegar, porque o zero e o desconhecido se parecem na tela.",
      },
      {
        question: "Por que a taxa de atraso não é guardada como coluna em cada empréstimo?",
        answer:
          "Um empréstimo atrasou ou não; a taxa só existe sobre um conjunto. Guarda-se a marca de atraso na linha, e a taxa é calculada na hora, dividindo a soma das marcas pelos devolvidos que o filtro deixou. Assim ela continua correta para qualquer recorte, sem média de médias.",
      },
    ],
  }),
  defineTopic("an-painel-de-uma-reuniao", {
    summary:
      "Desenhar um painel a partir de uma reunião: quem está nela, o que se decide, rascunho em papel, número com faixa e comparação, poucos gráficos, filtros visíveis, montagem no Metabase ou no Data Studio e teste em silêncio.",
    why: "Painel costuma nascer do que há no banco: doze gráficos, cinco filtros e ninguém sabe o que fazer depois de olhar. A reunião de segunda da rede de ferramentas precisa decidir para qual casa mandar o conserto e a compra. Um painel pensado para essa decisão tem poucas peças, e cada uma muda o que alguém vai fazer; o resto vira relatório para quem pedir.",
    subtopics: [
      {
        id: "an-painel-de-uma-reuniao--qual-reuniao",
        text: "Escreva quem se reúne, com que frequência, quanto tempo dura e que decisão sai dali: “toda segunda, direção e gerentes, decidem para onde vão o conserto e a compra da semana”. Se ninguém consegue nomear a decisão, o pedido é de um relatório ou de uma pergunta única, e não de um painel",
      },
      {
        id: "an-painel-de-uma-reuniao--papel-antes",
        text: "Desenhe o painel em uma folha, com números inventados, e simule a reunião com quem decide. Mudar um retângulo no papel não custa nada; depois de montado, há apego. Para cada bloco, pergunte: se este número viesse diferente, o que você faria? Bloco sem resposta sai",
      },
      {
        id: "an-painel-de-uma-reuniao--numero-faixa-comparacao",
        text: "Um número sozinho não informa: ponha ao lado a comparação (semana anterior ou mesmo mês do ano passado), a faixa normal e a meta, quando houver, e o período por extenso. Mostre também a base: 50% de atraso sobre 4 devoluções pede outra conversa que sobre 400",
      },
      {
        id: "an-painel-de-uma-reuniao--ordem-de-leitura",
        text: "Quem lê em português começa no alto à esquerda. Ali vai o que decide a reunião; abaixo, o que explica; por último, o detalhe para consulta. Ordene as casas do pior para o melhor na medida que importa, e mantenha a mesma ordem entre os blocos para o olho não procurar de novo",
      },
      {
        id: "an-painel-de-uma-reuniao--poucos-graficos",
        text: "Comece com três a cinco blocos numa tela, sem rolar. Cada bloco responde uma pergunta, com título que a diz. Repetir o mesmo dado em cartão, barra e pizza ocupa espaço e convida a achar diferença onde não há. O que só uma pessoa consulta de vez em quando vai para outra aba",
      },
      {
        id: "an-painel-de-uma-reuniao--filtro-que-ninguem-descobre",
        text: "Filtro escondido gera número errado em reunião: alguém deixou a casa Barra selecionada e a sala acha que é a rede. Mostre o valor do filtro no título ou num cartão de texto, defina um padrão sensato, limite a um ou dois e confira se cada bloco obedece a ele, porque o filtro só age nos blocos que estão ligados a ele",
      },
      {
        id: "an-painel-de-uma-reuniao--texto-quando-se-preocupar",
        text: "Um cartão de texto curto diz como ler: o que o número conta, quando se preocupar (“fora da faixa, ou oito semanas seguidas abaixo da média”; se o ruim for subir, como no atraso, acima dela), o que fazer primeiro e quem é o dono. Sem isso, o painel depende de quem o montou estar na sala",
      },
      {
        id: "an-painel-de-uma-reuniao--montar",
        text: "Nunca usou Docker (programa que roda outro já empacotado)? Vá pelo Data Studio, no navegador, com uma planilha do Google de fonte, só com dado inventado, porque ela vai para a nuvem. Se já usa, rode o Metabase de dentro da pasta que tem `dados/` (no Windows, no PowerShell: o `cmd` não entende `$(pwd)`): `docker run -d -p 127.0.0.1:3000:3000 --name metabase -v \"$(pwd)/dados:/dados:ro\" -v metabase-dados:/metabase-data -e MB_DB_FILE=/metabase-data/metabase.db metabase/metabase`. Só o próprio computador acessa; a primeira subida leva minutos; os painéis ficam no volume `metabase-dados`; depois, `docker start metabase`. A base é `/dados/rede.db`: crie-a no DB Browser for SQLite importando `emprestimo.csv`, com a primeira linha como nome das colunas, o separador certo e datas em AAAA-MM-DD, e grave as alterações. Vazio de CSV pode entrar como texto vazio em vez de `NULL` e torcer médias; rode `UPDATE emprestimo SET voltou = NULL WHERE voltou = ''` e grave. Para atualizar, edite essa mesma base; se apagar e criar outro `rede.db`, rode `docker restart metabase`, senão o painel continua lendo o antigo. Cada gráfico é uma pergunta salva, que o painel reúne",
      },
      {
        id: "an-painel-de-uma-reuniao--tres-em-silencio",
        text: "Sente ao lado de três pessoas, uma por vez, entregue o painel e fique em silêncio. Peça que digam em voz alta o que veem e o que fariam. Anote onde travaram, o que leram errado e o que procuraram sem achar. Corrija o que se repetiu e teste de novo na reunião seguinte",
      },
    ],
    tools: [
      "Lápis e papel para o rascunho",
      "Metabase, edição aberta, na própria máquina com Docker",
      "Data Studio, no navegador, como caminho em computador com pouca memória",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Metabase: introdução aos painéis",
        url: "https://www.metabase.com/docs/latest/dashboards/introduction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metabase: boas práticas de painel",
        url: "https://www.metabase.com/learn/metabase-basics/querying-and-dashboards/dashboards/bi-dashboard-best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Data Studio: visão geral",
        url: "https://docs.cloud.google.com/data-studio/welcome",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Power BI: dicas para criar um dashboard",
        url: "https://learn.microsoft.com/pt-br/power-bi/create-reports/service-dashboards-design-tips",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como participante chato da reunião, antes de montar qualquer coisa. Ele ajuda a cortar blocos e a escrever o cartão de texto; não sabe o que sua direção decide, e isso você pergunta a ela.",
      prompt:
        "Simule que você participa desta reunião: [quem, frequência, duração]. A decisão que sai dela é [decisão].\n\nMeu rascunho de painel, bloco por bloco, com números inventados: [descreva]\n\nPara cada bloco, pergunte o que mudaria na decisão se o número fosse outro. Aponte o que falta para decidir, o que é repetido e qual filtro pode enganar. No fim, proponha um texto de até quatro linhas dizendo quando se preocupar, sem inventar metas nem números que eu não dei.",
    },
    challenge:
      "Monte o painel da reunião de segunda da rede inventada, primeiro no papel e depois no Metabase ou no Data Studio, com no máximo cinco blocos, um filtro visível e o cartão de leitura. Teste com três pessoas em silêncio. Entregue a foto do rascunho, a tela final, as anotações do teste e o que você tirou.",
    mastery: [
      "Nomeia a reunião e a decisão antes de desenhar.",
      "Mostra cada número com comparação, período e base.",
      "Corta blocos que não mudam nenhuma ação e diz quais cortou.",
      "Corrige o painel a partir do que observou pessoas fazendo.",
    ],
    selfCheck: [
      {
        question:
          "A direção pede para acrescentar “só mais um gráfico” de ferramentas por valor. O que você pergunta?",
        answer:
          "Que decisão da reunião muda conforme esse gráfico. Se muda, talvez substitua outro bloco; se é curiosidade ou consulta rara, vai para uma segunda aba ou um relatório sob pedido. Acrescentar sem tirar empurra o que decide para fora da tela e dilui a atenção do que é urgente.",
      },
      {
        question: "Por que testar o painel em silêncio em vez de apresentá-lo?",
        answer:
          "Quem apresenta preenche as lacunas falando, e a pessoa parece entender. Em silêncio aparecem o rótulo ambíguo, o filtro que ninguém vê e o número lido como outra coisa, que são exatamente o que vai acontecer quando o autor não estiver na sala.",
      },
    ],
  }),
  defineTopic("an-painel-no-ar", {
    summary:
      "Cuidar de um painel publicado: data do dado à vista, atualização que falha calada, permissão, link público, divergência com o sistema, ficha ligada ao gráfico, uso e aposentadoria.",
    why: "A reunião de segunda decidiu mandar o conserto para a casa Serra olhando um painel que mostrava o dado de sábado anterior: a carga tinha falhado e a tela não disse nada. Um painel no ar é um serviço que alguém usa sem conferir. Sem data visível, dono e regra de acesso, ele continua parecendo certo justamente quando está errado.",
    subtopics: [
      {
        id: "an-painel-no-ar--data-a-vista",
        text: "Mostre no alto até quando vai o dado, lida da própria tabela (`SELECT MAX(saiu) FROM emprestimo`), e não a hora em que a tela foi aberta. Recarregar a página ou renovar o cache roda a consulta de novo, mas não traz o arquivo que não chegou. Diga também quando o dado é esperado",
      },
      {
        id: "an-painel-no-ar--falha-calada",
        text: "Atualização que falha costuma deixar os números anteriores na tela. Faça uma pergunta de conferência, como linhas novas do último dia, e um aviso se ela vier vazia. No Power BI, por padrão o dono recebe e-mail quando a atualização agendada falha; alerta do Metabase precisa de e-mail, Slack ou webhook configurado",
      },
      {
        id: "an-painel-no-ar--quem-ve-o-que",
        text: "Decida quem vê o painel e quem vê as linhas por trás dele. No Metabase há permissão sobre dados, por grupo, e sobre coleções de painéis; bloquear linhas e colunas é recurso de plano pago. No Data Studio, a fonte com credenciais do dono mostra o dado a quem não teria acesso a ele",
      },
      {
        id: "an-painel-no-ar--link-publico",
        text: "Link público dispensa login: quem recebe o endereço vê, e repassa. No Metabase o compartilhamento público vem ligado; um administrador desliga em Admin, na aba de configurações, em compartilhamento público, e pode apagar os links já criados. No Power BI, publicar na web expõe o relatório e os dados do modelo a qualquer pessoa",
      },
      {
        id: "an-painel-no-ar--numero-nao-bate",
        text: "Quando o painel e o sistema discordam, compare, nesta ordem, até quando vai cada dado, o período, o fuso, o filtro ativo, a definição (cancelado conta?) e a junção. Ache um grupo pequeno em que dá para listar as linhas dos dois lados. Registre a causa na ficha, para a próxima pessoa não repetir a caçada",
      },
      {
        id: "an-painel-no-ar--ficha-ligada",
        text: "Ligue cada bloco à ficha do indicador: na descrição do gráfico, num cartão de texto ou num link. Quem estranha um número precisa achar a conta e o dono sem perguntar a ninguém. Ao mudar a definição, atualize a ficha no mesmo dia e anote a data no gráfico",
      },
      {
        id: "an-painel-no-ar--quem-abre",
        text: "Saiba se o painel é usado. O relatório de uso do Metabase é dos planos pagos; na edição aberta, pergunte na reunião e peça que citem o número ao decidir. Painel aberto toda semana e nunca citado pode estar servindo de decoração, e isso se conversa com quem pediu",
      },
      {
        id: "an-painel-no-ar--aposentar",
        text: "Marque uma data de revisão. Se a decisão deixou de existir, avise os leitores, ponha no título que o painel será desativado em tal dia, diga onde fica o que substitui e então arquive. Painel abandonado com número velho é pior que nenhum, porque alguém vai acreditar nele",
      },
      {
        id: "an-painel-no-ar--plano-gratuito",
        text: "Antes de prometer acesso, leia o que o plano gratuito deixa compartilhar. A licença gratuita do Power BI serve para uso próprio e não compartilha com outras pessoas, e o Publicar na Web, que ela pode permitir se o administrador deixar, abre o relatório a qualquer pessoa; o Data Studio compartilha por convite ou link; o Metabase aberto na sua máquina, preso a `127.0.0.1`, só você acessa. Publicar numa rede pede cuidado de servidor",
      },
    ],
    tools: [
      "Metabase ou Data Studio, com as telas de permissão e de compartilhamento",
      "Uma consulta de conferência da data mais recente",
      "Calendário, para a data de revisão do painel",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Power BI: atualização de dados",
        url: "https://learn.microsoft.com/pt-br/power-bi/connect-data/refresh-data",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Metabase: introdução às permissões",
        url: "https://www.metabase.com/docs/latest/permissions/introduction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metabase: links públicos e como desligar",
        url: "https://www.metabase.com/docs/latest/embedding/public-links",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Power BI: recursos por tipo de licença",
        url: "https://learn.microsoft.com/pt-br/power-bi/fundamentals/service-features-license-type",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça uma lista de verificação para o dia em que o número não bate e adapte à sua origem. Não cole endereço, senha, link de painel nem linha com nome: descreva a estrutura e invente as linhas do exemplo.",
      prompt:
        "Ajude a escrever o plano de cuidado de um painel.\n\nFerramenta: [Metabase aberto, Data Studio ou outra]\nDe onde vem o dado e quando: [descreva sem endereços nem credenciais]\nQuem lê: [grupos]\n\nListe como cada leitor saberá até quando vai o dado, três jeitos de a atualização falhar sem aviso e como detectar cada um, quem deveria e quem não deveria ver as linhas, e um texto de aposentadoria. Marque o que eu preciso confirmar na documentação da ferramenta em vez de afirmar de memória.",
    },
    challenge:
      "No painel que você montou, ponha a data do último registro no alto, quebre de propósito a atualização trocando a tabela por uma sem os dias recentes e veja se alguém percebe em uma leitura normal. Desligue ou revogue qualquer link público de teste. Entregue a tela antes e depois, a consulta de conferência e o aviso de aposentadoria.",
    mastery: [
      "Mostra até quando vai o dado, lido do próprio dado.",
      "Demonstra como uma falha de atualização seria percebida.",
      "Verifica permissão e link público antes de convidar alguém.",
      "Investiga uma divergência numa ordem fixa e registra a causa.",
      "Define data de revisão e texto de desativação.",
    ],
    selfCheck: [
      {
        question:
          "O painel mostra “atualizado agora” e o último empréstimo é de quatro dias atrás. O que aconteceu?",
        answer:
          "Provavelmente a tela rodou a consulta agora sobre uma base que parou de receber dado. Atualizar o painel e atualizar a origem são coisas diferentes. Confira a data do último registro, o passo que deveria ter trazido o arquivo e, se foram mesmo quatro dias sem movimento, diga isso explicitamente.",
      },
      {
        question: "Por que desligar o compartilhamento público não basta se o link já circulou?",
        answer:
          "Desligar impede o acesso enquanto estiver desligado, mas no Metabase os links antigos voltam a valer se alguém religar, a não ser que tenham sido removidos. E o que já foi visto ou copiado não se recolhe. Remova o link específico e reveja que dado ele expunha.",
      },
    ],
  }),
];
