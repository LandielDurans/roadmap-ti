import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_08: Topic[] = [
  defineTopic("an-amostra-e-ausentes", {
    summary:
      "Dizer de quem é o dado: população, lista e quem de fato entrou, quem nunca aparece, o efeito de só restarem os que ficaram, sorteio simples e por casa, peso para corrigir e a quem o resultado se aplica.",
    why: "A rede quer saber por que sócios param de vir e pergunta na porta das casas. Só responde quem continua vindo: a queixa de quem desistiu não entra, e o relatório conclui que está tudo bem. Nenhuma fórmula conserta um dado que nunca foi recolhido. Saber quem ficou de fora, e para que lado isso puxa o número, evita decidir com segurança sobre as pessoas erradas.",
    subtopics: [
      {
        id: "an-amostra-e-ausentes--populacao-lista-resposta",
        text: "São três grupos diferentes: a população sobre quem se quer saber (todos os sócios), a lista de onde se tira a amostra (quem tem telefone atualizado) e quem de fato entrou (quem respondeu). Escreva o tamanho de cada um. Cada passagem perde gente, e raramente ao acaso",
      },
      {
        id: "an-amostra-e-ausentes--quem-nunca-aparece",
        text: "Pergunte quem não tem como virar linha: quem desistiu antes de se cadastrar, quem teve o pedido negado no balcão sem registro, quem não usa o aplicativo de mensagem. A tabela não mostra essas pessoas como vazio; ela simplesmente não as tem. A lista de ausentes se faz conversando com quem atende",
      },
      {
        id: "an-amostra-e-ausentes--so-os-que-ficaram",
        text: "Olhar só quem permaneceu favorece o que permaneceu. A duração média dos empréstimos de ferramentas ainda no catálogo ignora as que quebraram e saíram; a satisfação dos sócios antigos ignora quem saiu no primeiro mês. Procure no histórico os que deixaram de existir e compare os dois grupos",
      },
      {
        id: "an-amostra-e-ausentes--grande-e-torta",
        text: "Mais gente não corrige a escolha torta: mil respostas na porta continuam sendo de quem vai à porta. O tamanho diminui o balanço do acaso, e só ele. Entre uma amostra pequena sorteada com cuidado e uma enorme de voluntários, diga qual é qual antes de comparar os percentuais",
      },
      {
        id: "an-amostra-e-ausentes--sorteio-simples-e-por-casa",
        text: "No sorteio simples, cada sócio da lista tem a mesma chance: numere e use `random.sample` com semente anotada. Para garantir a casa pequena, sorteie dentro de cada casa (amostra estratificada), na proporção do tamanho dela ou um número fixo por casa, e neste segundo caso pese na hora de somar",
      },
      {
        id: "an-amostra-e-ausentes--peso-para-corrigir",
        text: "Exemplo inventado: 120 sócios vêm, 75% acham o horário bom; 80 pararam, 25% acham. O total verdadeiro é 55%. Responderam 60 dos que vêm e 12 dos que pararam, e a conta direta dá 66,7%. Com peso de 0,6 e 0,4, volta a 55%. O peso supõe que quem respondeu em cada grupo se parece com o grupo",
      },
      {
        id: "an-amostra-e-ausentes--formulario-na-porta",
        text: "Um formulário na porta alcança quem entra naquele horário, tem tempo e quer falar. Para chegar a quem sumiu, use a lista de cadastro e um canal que a pessoa aceitou, sem insistir. Se não der, escreva: o resultado descreve quem frequentou a casa naquelas semanas, e mais ninguém",
      },
      {
        id: "an-amostra-e-ausentes--a-quem-se-aplica",
        text: "Feche toda conclusão com o alcance: quem, onde, quando, quantos responderam de quantos convidados e o que se sabe sobre os que não responderam, como casa e tempo de cadastro. Se os ausentes diferem dos presentes numa coluna conhecida, diga para que lado isso provavelmente puxa o número",
      },
    ],
    tools: [
      "Planilha ou o Python do próprio site, para o sorteio com semente",
      "Uma tabela de três colunas: população, lista e respondentes",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: coleta de dados e amostragem",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Catalogue of Bias: catálogo de vieses",
        url: "https://catalogofbias.org/biases/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 14.310x: análise de dados para cientistas sociais",
        url: "https://ocw.mit.edu/courses/14-310x-data-analysis-for-social-scientists-spring-2023/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva como o dado chegou e peça ao assistente a lista de quem pode ter ficado de fora. Ele sugere hipóteses; quem confirma é o registro ou a pessoa do balcão. Não envie cadastro.",
      prompt:
        "Quero saber de quem é o meu dado.\n\nPergunta da direção: [frase]\nComo as linhas nasceram: [formulário, registro no balcão, aplicativo]\nQuantos são na população, na lista e nas respostas, se sei: [números]\n\nListe quem não tem como aparecer, para que lado cada ausência provavelmente puxa o resultado e como eu verificaria. Proponha um sorteio simples e um por grupo, com o peso de cada um. Termine com a frase de alcance que o relatório deve trazer. Não suponha que os ausentes se parecem com os presentes.",
    },
    challenge:
      "Invente 200 sócios em dois grupos que respondem de forma diferente e calcule o percentual verdadeiro. Monte a coleta na porta escolhendo quantos de cada grupo respondem, como metade dos que vêm e 15% dos que pararam. Depois sorteie por grupo: em Python, com semente, ou na planilha, com `ALEATÓRIO()` colado como valor para não mudar mais. Compare os três números, aplique o peso e escreva o alcance. Entregue a planilha ou o código, a tabela e um parágrafo sobre o que o peso não conserta.",
    mastery: [
      "Separa população, lista e respondentes com os tamanhos.",
      "Nomeia quem não pode aparecer no dado e a direção do erro.",
      "Sorteia por grupo e pondera o total.",
      "Escreve a quem o resultado se aplica.",
    ],
    selfCheck: [
      {
        question:
          "Uma pesquisa na porta teve 800 respostas e 90% de satisfação. Isso representa os sócios?",
        answer:
          "Representa, no máximo, quem passou pela porta nas semanas da pesquisa e aceitou responder. Quem deixou de vir por insatisfação não teve como entrar. O número grande de respostas diminui o balanço do acaso, mas não muda quem foi alcançado. Para falar dos sócios, é preciso chegar também aos que sumiram.",
      },
      {
        question: "O que o peso faz e o que ele não faz?",
        answer:
          "O peso devolve a cada grupo a participação que ele tem na população, corrigindo quem foi ouvido demais ou de menos. Ele não corrige diferença dentro do grupo: se os poucos que pararam e responderam são justamente os menos aborrecidos, o valor ponderado continua otimista, e nada na tabela avisa.",
      },
    ],
  }),
  defineTopic("an-acaso-simulado", {
    summary:
      "Sortear milhares de vezes para ver o que o acaso produz sozinho: poucos casos contra muitos, sequências que parecem padrão, semente, contagem de rodadas e a passagem de um palpite a uma probabilidade, sempre dita como simulação.",
    why: "Duas casas atendem exatamente do mesmo jeito e, num mês, uma tem 20 pontos a mais de atraso que a outra. Com vinte empréstimos por casa isso acontece sem causa nenhuma, com frequência que surpreende. Quem não viu o acaso trabalhar explica cada diferença com uma história. Simular é barato: algumas linhas mostram o tamanho das diferenças que aparecem de graça.",
    subtopics: [
      {
        id: "an-acaso-simulado--sortear-mil-vezes",
        text: "Monte o mundo sem causa e rode: cada empréstimo atrasa com chance de 25%, e `r.random() < 0.25` decide, com `import random` e `r = random.Random(7)`. Conte os atrasos em 20 empréstimos e repita 10 mil vezes. Você ganha a lista de tudo o que esse mundo produz, com a frequência de cada resultado",
      },
      {
        id: "an-acaso-simulado--vinte-e-dois-mil",
        text: "Numa simulação com semente 7, com chance real de 25%, um mês de 20 empréstimos chegou a 40% de atraso ou mais em cerca de 10% das rodadas. Com 200 empréstimos isso não apareceu em 10 mil rodadas, e com 2 mil, mais de 99% das rodadas ficaram entre 22% e 28%. Poucos casos balançam muito",
      },
      {
        id: "an-acaso-simulado--duas-casas-iguais",
        text: "Compare duas casas com a mesma chance. Com 20 empréstimos em cada, a diferença entre elas passou de 20 pontos (4 atrasos) ou os atingiu em cerca de uma rodada em cinco, na simulação. Com 200 em cada, isso não aconteceu em nenhuma rodada. A mesma diferença pede leitura diferente conforme o tamanho da base",
      },
      {
        id: "an-acaso-simulado--sequencia-que-parece-padrao",
        text: "Jogue uma moeda simulada 30 vezes e procure repetições. Numa simulação de 10 mil séries, quatro ou mais resultados iguais seguidos apareceram em cerca de 9 de cada 10, e cinco ou mais em cerca de 6 de cada 10. Uma “maré” de atrasos pode ser isso. O olho acha desenho em qualquer lista",
      },
      {
        id: "an-acaso-simulado--semente",
        text: "A semente fixa a sequência sorteada: com a mesma semente, o mesmo código e a mesma versão, o resultado se repete e outra pessoa confere. Anote-a junto do número de rodadas. Troque a semente algumas vezes: se a conclusão mudar, faltam rodadas ou a conclusão está na beirada",
      },
      {
        id: "an-acaso-simulado--contar-as-rodadas",
        text: "A probabilidade estimada é uma contagem: rodadas em que aconteceu, divididas pelo total. `sum(x >= 8 for x in contagens) / len(contagens)` basta. Diga o que foi contado, inclusive se é “pelo menos” ou “exatamente” e se vale para os dois lados. A estimativa também balança um pouco entre sementes",
      },
      {
        id: "an-acaso-simulado--curva-que-aparece",
        text: "Divida cada contagem pelo número de empréstimos e desenhe o histograma das 10 mil taxas, com o mesmo eixo para os dois tamanhos: aparece um monte em volta dos 25%, com caudas. Com 20 empréstimos ele é largo e torto; com 2 mil, estreito e simétrico, parecido com um sino. A curva não foi imposta, saiu dos sorteios. Marque nela a taxa do mês que você observou",
      },
      {
        id: "an-acaso-simulado--dizer-que-e-simulacao",
        text: "Escreva “numa simulação em que a chance é a mesma todo mês”, com as premissas: casos independentes, chance fixa. Se uma chuva faz vários sócios atrasarem juntos, os casos não são independentes e o acaso real balança mais que o simulado. O resultado responde “o que a sorte faria nesse modelo”",
      },
    ],
    tools: [
      "O Python do próprio site, com o módulo `random`",
      "Planilha, para ver um sorteio de cada vez antes de programar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo random",
        url: "https://docs.python.org/pt-br/3/library/random.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 18.05: probabilidade e estatística",
        url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Online Statistics Education: livro aberto da Universidade Rice",
        url: "https://onlinestatbook.com/2/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça que o assistente explique as premissas do modelo antes do código. Rode você, mude a semente e o número de rodadas e veja se a resposta se mantém. Probabilidade que ele disser de cabeça não vale.",
      prompt:
        "Quero simular o que o acaso faz no meu caso, só com o módulo `random` do Python.\n\nSituação: [quantos casos, com que chance de base, quantos grupos]\nO que observei: [resultado]\n\nPrimeiro escreva as premissas do mundo sem causa e onde elas podem falhar. Depois proponha o código com semente e número de rodadas, deixando que eu preveja o resultado antes de rodar. Não informe probabilidades que o código não tenha contado e não conclua que há causa só porque o resultado é raro.",
    },
    challenge:
      "Escolha uma diferença inventada entre duas casas, com tamanho de base pequeno. Simule o mundo em que elas são iguais, conte em quantas rodadas a diferença aparece, repita com base dez vezes maior e desenhe os dois histogramas das diferenças em pontos de taxa, no mesmo eixo. Entregue o código com semente, os gráficos e uma frase que comece por “na simulação”.",
    mastery: [
      "Constrói um modelo sem causa e diz as premissas dele.",
      "Estima uma probabilidade contando rodadas.",
      "Mostra como o tamanho da base muda o balanço.",
      "Apresenta o resultado como simulado, com semente e rodadas.",
    ],
    selfCheck: [
      {
        question:
          "A casa Ilha teve cinco semanas seguidas acima da média. Isso prova que algo mudou?",
        answer:
          "Não prova. Sequências desse tamanho surgem com frequência em séries sem mudança alguma, principalmente quando há muitas semanas e várias casas sendo olhadas. Vale simular o número de semanas e ver com que frequência aparece, e procurar um acontecimento concreto. A regra de sinal deve ter sido escolhida antes de olhar.",
      },
      {
        question: "Duas pessoas rodaram o mesmo código e acharam 0,096 e 0,104. Há erro?",
        answer:
          "Provavelmente não, se usaram sementes diferentes: cada conjunto de 10 mil rodadas é ele próprio uma amostra e balança um pouco. Com a mesma semente, o mesmo código e a mesma versão do Python, os valores devem coincidir. Se a decisão depende dessa terceira casa, aumente as rodadas.",
      },
    ],
  }),
  defineTopic("an-intervalo", {
    summary:
      "Apresentar um número com a folga dele: reamostrar os próprios dados, intervalo de mediana e de taxa, o efeito do tamanho, o que o nível de confiança significa, casos raros, o que a folga não cobre e como escrevê-la em português.",
    why: "Seis atrasos em vinte empréstimos viram uma taxa redonda no relatório, e a casa vai para o fim da lista. Outros vinte empréstimos do mesmo lugar poderiam dar três atrasos ou nove. Sem a folga, quem decide trata o número como medido com régua e reage a uma casa pequena como se fosse certeza. O intervalo diz quanto o dado aguenta afirmar.",
    subtopics: [
      {
        id: "an-intervalo--outra-amostra-outro-numero",
        text: "O número calculado é o desta amostra. Outra quinzena, outros sócios sorteados e ele muda. O intervalo é uma faixa construída para mostrar o tamanho desse balanço. Faz sentido quando os casos são uma parte de algo maior ou de um processo que continua; diga qual dos dois é",
      },
      {
        id: "an-intervalo--reamostrar",
        text: "Reamostragem (bootstrap): sorteie, com reposição, o mesmo número de valores da própria amostra, calcule o resumo e repita 10 mil vezes. Os limites que deixam 2,5% de cada lado formam um intervalo de 95% pelo método dos percentis. Com `random.choices` e semente, são poucas linhas",
      },
      {
        id: "an-intervalo--mediana-e-media",
        text: "Com os dias de 16 empréstimos inventados (2, 3, 3, 4, 5, 5, 6, 7, 7, 7, 8, 9, 10, 12, 15, 21), a mediana é 7 e a reamostragem com semente 7 deu de 5 a 9. A média é 7,75, com faixa de 5,6 a 10,2: o 21 puxa. O método é o mesmo para os dois resumos",
      },
      {
        id: "an-intervalo--taxa",
        text: "Para 6 atrasos em 20, o intervalo de Wilson de 95%, descrito no manual do NIST, vai de cerca de 15% a 52%. Com `p` a taxa, `n` a base e `z = 1.96`: `c = (p + z*z/(2*n)) / (1 + z*z/n)`, `h = z * (p*(1-p)/n + z*z/(4*n*n))**0.5 / (1 + z*z/n)`, e os limites são `c - h` e `c + h`. Por arredondamento, com zero casos o de baixo pode sair um negativo minúsculo e, com todos, o de cima passar de 1: trate como 0 e 1. A reamostragem dá de 10% a 50%, em saltos de 5 pontos porque cada caso vale isso. Com base pequena, os métodos divergem; diga qual usou",
      },
      {
        id: "an-intervalo--mais-gente",
        text: "Com a mesma taxa de 30%, o intervalo de Wilson vai de 21% a 41% para 80 casos e de 25% a 35% para 320. Quadruplicar a base corta a folga mais ou menos pela metade, e não a quarta parte. Por isso os últimos pontos de precisão custam muito mais gente que os primeiros",
      },
      {
        id: "an-intervalo--o-que-95-quer-dizer",
        text: "O nível fala do método: repetindo a coleta muitas vezes e montando o intervalo do mesmo jeito, cerca de 95 em cada 100 intervalos conteriam o valor verdadeiro. Não é 95% de chance de este intervalo específico o conter, nem de a próxima taxa cair dentro dele. Numa simulação com 100 casos e taxa verdadeira de 30%, o de Wilson cobriu cerca de 94%: o 95 é uma meta aproximada",
      },
      {
        id: "an-intervalo--casos-raros",
        text: "Zero quebras em 20 empréstimos não é risco zero: o intervalo de Wilson chega a cerca de 16%. A reamostragem, aqui, devolve de zero a zero, porque só sorteia o que viu, e engana. Com evento raro ou base mínima, use um método feito para isso e diga quantos casos houve",
      },
      {
        id: "an-intervalo--o-que-nao-cobre-e-como-escrever",
        text: "A folga mede o balanço do sorteio, e não registro errado, gente ausente ou pergunta mal feita: um dado torto tem intervalo estreito em volta do valor errado. Escreva em português: “30% (6 de 20); com tão poucos casos, algo entre 15% e 50% é compatível com o que vimos”",
      },
    ],
    tools: [
      "O Python do próprio site, com `random` e `statistics`",
      "Planilha, para a taxa, a base e o texto da folga",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: o que são intervalos de confiança",
        url: "https://www.itl.nist.gov/div898/handbook/prc/section1/prc14.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: intervalo para uma proporção, com o método de Wilson",
        url: "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: reamostragem (bootstrap)",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/bootplot.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: como comunicar incerteza",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça as duas formas de calcular e a frase em português, e desconfie de qualquer frase que diga a chance de o valor verdadeiro estar na faixa. Recalcule um limite no seu código.",
      prompt:
        "Quero escrever um número com folga.\n\nResumo: [taxa, média ou mediana]\nBase: [quantos casos, quantos eventos]\nComo os casos foram obtidos: [todos do período, sorteio, voluntários]\n\nDiga se um intervalo faz sentido aqui, mostre a reamostragem em Python com semente e, se for taxa, também o método de Wilson. Explique a diferença entre os dois. Escreva a frase para a direção sem jargão e sem dizer que há 95% de chance de o valor estar na faixa. Liste o que o intervalo não cobre.",
    },
    challenge:
      "Calcule o intervalo da taxa de atraso de uma casa inventada pequena e de uma grande, por reamostragem e por Wilson, e o de uma mediana de dias. Escreva a frase de cada uma e um parágrafo sobre a ordem das casas quando as faixas se sobrepõem. Entregue o código com semente, os números e uma coleta torta em que o intervalo estreito engana.",
    mastery: [
      "Obtém um intervalo por reamostragem e explica cada passo.",
      "Relaciona tamanho da base e largura da faixa.",
      "Explica o nível de 95% como propriedade do método.",
      "Reconhece o caso raro em que a reamostragem falha.",
      "Escreve a folga numa frase que a direção entende.",
    ],
    selfCheck: [
      {
        question: "As faixas de duas casas se sobrepõem um pouco. Pode afirmar que são iguais?",
        answer:
          "Não. A sobreposição mostra que os dados não separam as duas com folga, e não que as taxas verdadeiras são iguais. Faixas um pouco sobrepostas ainda podem esconder diferença real. Para comparar, calcule o intervalo da própria diferença ou use o embaralhamento do tópico seguinte.",
      },
      {
        question: "Se o relatório usa todos os empréstimos de março, faz sentido um intervalo?",
        answer:
          "Para dizer o que aconteceu em março, não: o número é a contagem completa, sujeita só a erro de registro. Para usar março como retrato de como a casa costuma funcionar, o intervalo ajuda, porque outro mês daria outro valor. Deixe explícito qual das duas perguntas está sendo respondida.",
      },
    ],
  }),
  defineTopic("an-diferenca-ou-sorte", {
    summary:
      "Embaralhar os grupos para ver a diferença que o acaso produz, contar o valor-p, saber o que ele não diz, separar diferença certa de diferença que importa, cuidar de muitos testes e relatar tamanho e intervalo primeiro.",
    why: "A casa Barra conserta ferramentas em 5,3 dias na média e a Centro em 7,2, num exemplo inventado. Pode ser o jeito de trabalhar, pode ser a sorte de quais ferramentas quebraram. Embaralhando os rótulos das casas, dá para ver quanto de diferença aparece quando a casa não importa. A conta ajuda a não anunciar descoberta que era só ruído, nem descartar o que é real.",
    subtopics: [
      {
        id: "an-diferenca-ou-sorte--embaralhar",
        text: "Junte os tempos de conserto das duas casas, embaralhe e reparta em dois grupos do mesmo tamanho. Calcule a diferença das médias e repita 10 mil vezes. Esse é o mundo em que o nome da casa não faz diferença. Depois marque onde fica a diferença que você observou",
      },
      {
        id: "an-diferenca-ou-sorte--valor-p-contado",
        text: "Com os dias 3,5,4,6,7,5,4,6,5,8 de uma casa e 6,7,5,9,8,7,6,9,8,7 da outra, a diferença é 1,9 dia. Em 10 mil embaralhamentos com semente 7, só 146 deram 1,9 ou mais, para qualquer lado. O valor-p estimado é (146 + 1) dividido por (10 000 + 1), cerca de 0,015",
      },
      {
        id: "an-diferenca-ou-sorte--o-que-nao-e",
        text: "Valor-p é a chance, num modelo sem diferença, de um resultado tão extremo quanto o visto ou mais. Não é a chance de a hipótese ser verdadeira, nem de o resultado ter vindo do acaso, nem mede o tamanho do efeito. A associação americana de estatística publicou essas ressalvas em 2016",
      },
      {
        id: "an-diferenca-ou-sorte--certa-e-pequena",
        text: "Com 100 mil casos em cada grupo, 25,5% contra 25,0% dá valor-p perto de 0,01; com 200 em cada, a mesma distância dá cerca de 0,9. Base enorme acusa diferença irrelevante. Pergunte o que meio ponto mudaria na prática antes de comemorar o número pequeno",
      },
      {
        id: "an-diferenca-ou-sorte--nao-achar-nao-prova",
        text: "Com só os cinco primeiros consertos de cada casa, a diferença até aumenta, para 2 dias, e o valor-p sobe para cerca de 0,13. Não se provou que as casas são iguais; faltou base. Escreva “os dados não permitem separar” e mostre o intervalo da diferença, que ali é largo",
      },
      {
        id: "an-diferenca-ou-sorte--muitos-testes",
        text: "Se não há diferença alguma e você faz 20 comparações independentes com limite de 0,05, a chance de pelo menos uma passar é cerca de 64% (1 − 0,95 elevado a 20). Cortar o dado até algo aparecer é fabricar achado. Diga quantas comparações fez e decida a principal antes",
      },
      {
        id: "an-diferenca-ou-sorte--conta-pronta",
        text: "Existem testes com fórmula (teste t para médias, teste z ou qui-quadrado para proporções), rápidos quando as condições valem: casos independentes e base suficiente. O embaralhamento vale para qualquer resumo, como a mediana, e mostra o que está sendo suposto. Em medidas repetidas na mesma pessoa, nenhum dos dois serve sem adaptação",
      },
      {
        id: "an-diferenca-ou-sorte--tamanho-primeiro",
        text: "Relate nesta ordem: a diferença em unidades que se entendem (1,9 dia), o intervalo dela (cerca de 0,7 a 3,1 dias, reamostrando cada casa em separado), a base (10 e 10 consertos) e só então o valor-p, se alguém precisar. O limite de 0,05 é uma convenção, e não um interruptor entre verdade e mentira",
      },
    ],
    tools: [
      "O Python do próprio site, com `random.shuffle` e `statistics`",
      "Papel com 20 cartões numerados, para embaralhar à mão uma vez",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Associação americana de estatística: declaração sobre o valor-p",
        url: "https://www.amstat.org/docs/default-source/amstat-documents/p-valuestatement.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: inferência e testes de hipótese",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: reamostragem (bootstrap)",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/bootplot.htm",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que corrija a sua frase sobre o resultado, não que a escreva. Se ele disser “a chance de ser por acaso”, aponte o erro. Os números saem do seu código.",
      prompt:
        "Comparei dois grupos e quero relatar sem exagero.\n\nPergunta, definida antes de olhar: [frase]\nValores de cada grupo, sem identificação: [cole]\nQuantas outras comparações fiz: [número]\nDiferença que mudaria uma decisão: [quanto]\n\nMostre o teste por embaralhamento em Python com semente. Antes de rodar, pergunte o que eu espero. Depois ajude a escrever tamanho, intervalo, base e valor-p, nessa ordem, sem chamar o valor-p de chance de a hipótese ser verdadeira e sem tratar ausência de sinal como igualdade.",
    },
    challenge:
      "Embaralhe à mão vinte cartões uma vez e anote a diferença; depois programe 10 mil embaralhamentos. Compare com metade dos dados e com o dobro. Entregue o código com semente, o histograma com a diferença marcada, três frases de relatório e a lista de frases erradas que você evitou, com o motivo de cada uma.",
    mastery: [
      "Executa o embaralhamento e lê o resultado sem fórmula.",
      "Define valor-p com as condições: modelo sem diferença, tão extremo ou mais.",
      "Separa diferença detectável de diferença que importa.",
      "Declara quantas comparações fez.",
    ],
    selfCheck: [
      {
        question: "Valor-p de 0,03 significa 3% de chance de a diferença ser por acaso?",
        answer:
          "Não. Ele é calculado supondo que não há diferença: é a proporção de resultados, nesse mundo, ao menos tão extremos quanto o observado. A chance de a suposição ser verdadeira depende de informação que o teste não tem, como o quão plausível era a diferença antes de olhar.",
      },
      {
        question: "O teste não passou de 0,05. O que dizer à direção?",
        answer:
          "Que, com essa quantidade de casos, não dá para separar a diferença observada da variação comum. Diga o tamanho observado e a faixa compatível, que pode incluir desde nenhuma diferença até uma relevante. Se a decisão importa, proponha juntar mais casos, dizendo quantos e em quanto tempo.",
      },
    ],
  }),
  defineTopic("an-ouvir-com-questionario", {
    summary:
      "Fazer perguntas quando a tabela não responde: o que só a pessoa sabe, redação neutra, uma ideia por pergunta, escala, ordem das respostas, piloto, quem não respondeu, margem de uma taxa e cuidado com dado pessoal.",
    why: "O registro mostra que o sócio parou de pegar ferramentas, e não por quê. Para isso é preciso perguntar, e a forma da pergunta decide a resposta: “você gostou do novo horário?” convida ao sim. Um questionário mal escrito produz um percentual com aparência de medida que só reflete a redação. Com poucos cuidados, o que as pessoas respondem passa a dizer algo sobre elas.",
    subtopics: [
      {
        id: "an-ouvir-com-questionario--o-que-a-pesquisa-responde",
        text: "Pesquisa responde motivo, opinião, intenção e o que aconteceu fora do registro, como o pedido que ninguém anotou. Para quantos empréstimos houve, a tabela é melhor que a memória. Escreva antes que decisão cada pergunta alimenta; a que não alimenta nenhuma sai, porque cada uma custa atenção",
      },
      {
        id: "an-ouvir-com-questionario--pergunta-que-induz",
        text: "Induz quem traz elogio ou culpa embutidos (“o excelente atendimento”) ou pede concordância com uma frase. Prefira alternativas lado a lado: “o horário atende, atende em parte ou não atende?”. O guia do Pew Research Center mostra que a redação e as opções oferecidas mudam o resultado sobre o mesmo tema",
      },
      {
        id: "an-ouvir-com-questionario--duas-numa-so",
        text: "“A casa é organizada e o atendimento é rápido?” não tem resposta para quem acha uma coisa sim e a outra não. Separe. O mesmo para pergunta com negação dupla, sigla interna ou período vago: troque “ultimamente” por “nos últimos 30 dias”",
      },
      {
        id: "an-ouvir-com-questionario--escala",
        text: "Escolha poucos pontos, todos rotulados com palavras, simétricos entre o ruim e o bom. O ponto do meio deixa a pessoa neutra dizer que é neutra; sem ele, força um lado. Ofereça “não sei” ou “não se aplica” separado do meio, para não contar desconhecimento como opinião",
      },
      {
        id: "an-ouvir-com-questionario--ordem",
        text: "A ordem muda respostas: em formulário que a própria pessoa preenche, as primeiras opções costumam ganhar vantagem, e uma pergunta anterior dá contexto à seguinte. Alterne a ordem das opções sem ordem natural; escalas ficam em sequência. Comece pelo concreto e deixe o dado de perfil para o fim",
      },
      {
        id: "an-ouvir-com-questionario--piloto",
        text: "Aplique a cinco pessoas parecidas com o público, lendo em voz alta o que entenderam. Cinco não estimam percentual nenhum: servem para achar pergunta confusa, opção que falta e tempo de preenchimento. Mudou o texto, teste de novo, e não misture respostas de versões diferentes",
      },
      {
        id: "an-ouvir-com-questionario--quem-nao-respondeu-e-margem",
        text: "Informe convidados e respondentes e compare o que souber dos dois, como casa. Numa amostra sorteada em que todos respondem, a folga aproximada de 95% para uma taxa perto da metade é de 14 pontos com 50 pessoas, 10 com 100 e 5 com 400. Voluntários não têm essa margem: a escolha deles não foi sorteio",
      },
      {
        id: "an-ouvir-com-questionario--consentimento",
        text: "Diga quem pergunta, para quê, por quanto tempo guarda, que responder é opcional e que recusar não muda nada no empréstimo. Não peça o que não vai usar: nome, documento, saúde. Resposta aberta pode identificar alguém; publique resumos e siga a LGPD quando houver dado pessoal",
      },
    ],
    tools: [
      "Editor de texto para o roteiro e um formulário gratuito para a coleta",
      "Planilha, para convidados, respondentes e contagens",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Pew Research Center: como escrever perguntas de pesquisa",
        url: "https://www.pewresearch.org/writing-survey-questions/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: medir a satisfação de quem usa um serviço",
        url: "https://www.gov.uk/service-manual/measuring-success/measuring-user-satisfaction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ANPD: materiais educativos sobre proteção de dados",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom em achar pergunta dupla, indutora ou ambígua num rascunho seu. Não peça que responda como se fosse o público: isso é invenção, e o piloto é com gente.",
      prompt:
        "Revise este questionário antes do piloto.\n\nDecisão que ele alimenta: [frase]\nQuem responde e como: [público, papel ou tela]\nPerguntas e opções, na ordem: [cole]\n\nPara cada uma, aponte indução, duas ideias juntas, período vago, opção faltando, escala desequilibrada, efeito de ordem e dado pessoal que não preciso. Proponha uma redação alternativa e diga o que eu devo observar no piloto. Não simule respostas de sócios nem estime o percentual que cada opção teria.",
    },
    challenge:
      "Escolha um serviço que as pessoas à sua volta deixaram de usar. Escreva seis perguntas em duas versões, uma indutora e uma neutra; faça o piloto da neutra com cinco pessoas e corrija; só então aplique cada versão a um pequeno grupo diferente. Entregue as versões, o que mudou após o piloto, a contagem de convidados e respondentes e o texto de consentimento, sem nomes de ninguém.",
    mastery: [
      "Reescreve pergunta indutora ou dupla e explica o defeito.",
      "Monta uma escala equilibrada com opção de não saber.",
      "Usa o piloto para achar defeito, sem tirar percentual dele.",
      "Relata quem não respondeu e não dá margem a voluntário.",
      "Coleta o mínimo e informa o uso.",
    ],
    selfCheck: [
      {
        question:
          "Uma enquete aberta teve 70% de apoio ao novo horário. Que margem acompanha o número?",
        answer:
          "Nenhuma margem de amostragem se aplica honestamente, porque quem respondeu escolheu responder. O que se pode informar é quantos responderam, de quantos sócios, por qual canal e como se comparam com o total no que se conhece. Para uma estimativa com folga, sorteie convidados e acompanhe quem não respondeu.",
      },
      {
        question: "Por que um piloto com cinco pessoas vale a pena?",
        answer:
          "Porque os defeitos mais graves são de compreensão, e poucas pessoas lendo em voz alta já os expõem: termo que só a equipe usa, opção que falta, pergunta que soa como cobrança. O piloto não mede a opinião do público. Depois dele, o texto muda e as respostas do piloto ficam fora da contagem.",
      },
    ],
  }),
  defineTopic("an-causa-sem-pressa", {
    summary:
      "Listar outras explicações antes de escrever “causou”: coincidência, seleção, terceira variável, direção contrária, volta à média, o que aconteceria sem a ação, um desenho de setas e a frase honesta.",
    why: "A casa que recebeu o mutirão de conserto reduziu os atrasos no mês seguinte, e a direção quer repetir em todas. Só que ela foi escolhida por ter tido o pior mês, e um mês muito ruim costuma ser seguido por um mais comum, com ou sem mutirão. Gastar a partir de uma causa que não existe é o custo de pular essa pergunta.",
    subtopics: [
      {
        id: "an-causa-sem-pressa--causa-consequencia-coincidencia",
        text: "Duas coisas que andam juntas podem ter quatro histórias: A produz B, B produz A, uma terceira coisa produz as duas, ou foi coincidência da amostra. Antes de escolher, escreva as quatro para o seu caso. A que sobra depois de procurar no dado e perguntar na casa ainda é hipótese",
      },
      {
        id: "an-causa-sem-pressa--quem-escolheu-entrar",
        text: "Sócios que aderiram ao lembrete atrasam menos. Pode ser o lembrete, ou pode ser que os organizados aderem mais. Quando a própria pessoa escolhe, os grupos já diferem antes da ação. Compare como eles eram antes; se diferiam, a diferença depois não pertence toda ao lembrete",
      },
      {
        id: "an-causa-sem-pressa--terceira-coisa",
        text: "Casas com mais ferramentas têm mais atrasos. Antes de comprar menos, note que casas grandes têm mais sócios, mais ferramentas e mais empréstimos: o tamanho explica as duas. Divida por empréstimo ou compare casas de porte parecido e veja se a relação sobrevive",
      },
      {
        id: "an-causa-sem-pressa--causa-ao-contrario",
        text: "“Quem recebe mais avisos atrasa mais” pode ser aviso que irrita, ou atraso que gera aviso. A ordem no tempo ajuda: o que veio primeiro em cada caso? Se o aviso é disparado pelo próprio atraso, a relação é montada pela regra do sistema e não diz nada sobre o efeito do aviso",
      },
      {
        id: "an-causa-sem-pressa--volta-a-media",
        text: "Numa simulação com semente 7 e cinco casas de mesma chance, 25%, com 40 empréstimos por casa no mês, a pior marcava em média 33% de atraso; no mês seguinte, sem fazer nada, a mesma casa marcava 25%, e melhorava em cerca de 8 de cada 10 rodadas. Com 200 por casa, a pior marcava cerca de 29%: base maior, volta menor. Escolher pelo extremo, em média, já traz uma parte da melhora de graça",
      },
      {
        id: "an-causa-sem-pressa--o-que-teria-acontecido",
        text: "A pergunta causal compara com o que não se vê: a mesma casa, no mesmo mês, sem o mutirão. O mais próximo disso é um grupo parecido que não recebeu, olhado nos mesmos meses, de preferência sorteado. Antes e depois sozinho mistura a ação com a estação, a regra nova e a volta à média",
      },
      {
        id: "an-causa-sem-pressa--desenho-das-setas",
        text: "Desenhe caixas e setas: o que pode influenciar o atraso, o que decidiu quem recebeu a ação. Uma coisa com seta para as duas é candidata a confundir, e entra na comparação. Uma coisa que fica no meio do caminho entre ação e resultado não se ajusta, senão se apaga o efeito procurado",
      },
      {
        id: "an-causa-sem-pressa--frase-honesta",
        text: "Sem experimento, escreva “anda junto com”, “aconteceu depois de” e nomeie o que não foi descartado: “os atrasos caíram depois do mutirão; a casa foi escolhida pelo pior mês, então parte da queda era esperada”. Recomende o passo que separaria as explicações, como sortear a ordem das próximas casas",
      },
    ],
    tools: [
      "Papel, para o desenho das setas",
      "O Python do próprio site, para simular a volta à média",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: estudos observacionais e experimentos",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Tesouro britânico: The Magenta Book, guia de avaliação",
        url: "https://www.gov.uk/government/publications/the-magenta-book",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: estudos de antes e depois",
        url: "https://www.gov.uk/guidance/before-and-after-study-comparative-studies",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Catalogue of Bias: catálogo de vieses",
        url: "https://catalogofbias.org/biases/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça explicações rivais e o que distinguiria cada uma, e acrescente as que só quem está na casa conhece. Não aceite do assistente um veredito de causa a partir de uma tabela observada.",
      prompt:
        "Quero testar uma afirmação de causa antes de escrevê-la.\n\nAfirmação: [ação] melhorou [resultado]\nQuem recebeu a ação e como foi escolhido: [descreva]\nDados de antes e depois, de quem recebeu e de quem não recebeu: [cole agregados]\nO que mais mudou no período: [lista]\n\nEnumere explicações rivais, inclusive seleção, terceira variável, direção contrária e volta à média. Para cada uma, diga que dado a enfraqueceria. Termine com a frase que posso afirmar hoje e o desenho que permitiria afirmar mais.",
    },
    challenge:
      "Simule cinco casas iguais, com 40 empréstimos cada no mês, por dois meses, escolha a pior do primeiro para um mutirão sem efeito e mostre que ela “melhora”. Depois invente um caso de terceira variável e desenhe as setas. Entregue o código, o desenho, a comparação que você faria com um grupo ao lado e a frase final para a direção.",
    mastery: [
      "Escreve explicações rivais antes da causa preferida.",
      "Reconhece seleção e volta à média em um antes e depois.",
      "Desenha as setas e escolhe o que comparar.",
      "Redige a conclusão no grau que o desenho do estudo permite.",
    ],
    selfCheck: [
      {
        question:
          "Depois do mutirão, os atrasos da pior casa caíram de 33% para 24%. O mutirão funcionou?",
        answer:
          "Não dá para saber só com isso. Uma casa escolhida por ter o pior resultado tende a marcar algo mais comum no período seguinte. Seria preciso ver o histórico dela, o que aconteceu com casas parecidas sem mutirão nos mesmos meses e outras mudanças. Sortear quais recebem primeiro resolveria nas próximas vezes.",
      },
      {
        question: "Por que não ajustar por tudo o que houver na tabela?",
        answer:
          "Porque algumas colunas são consequência da ação, como um conserto mais rápido que o mutirão provocou e que reduz o atraso. Ajustar por elas retira do resultado justamente o caminho pelo qual a ação age. A escolha do que comparar vem do desenho das setas, feito antes, e não de quantas colunas existem.",
      },
    ],
  }),
];
