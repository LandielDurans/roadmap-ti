import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_05: Topic[] = [
  defineTopic("an-forma-que-responde", {
    summary:
      "Escolher a forma de um resultado testando três: rascunhar à mão, mostrar a alguém, medir em quanto tempo a resposta sai e descartar duas, dizendo por quê. Barra, linha, ponto e tabela, com o caso em que cada uma atrapalha.",
    why: "A planilha oferece um botão de gráfico, e o primeiro que aparece costuma virar o definitivo. Só que a direção da rede de ferramentas não pediu um desenho: perguntou qual casa recusa mais pedidos, ou se as multas vêm caindo. Se a pessoa leva um minuto para achar a resposta, ou acha a resposta errada, o número certo não serviu. Testar três formas custa dez minutos com lápis e evita uma reunião gasta em decifrar legenda.",
    subtopics: [
      {
        id: "an-forma-que-responde--o-verbo-da-pergunta",
        text: "O verbo da pergunta escolhe as candidatas. Comparar (“qual casa recusa mais?”), acompanhar (“as recusas sobem?”), compor (“de que ferramentas é feita a multa?”), distribuir (“quantos dias um empréstimo dura?”) e relacionar (“casa com mais sócios empresta mais?”) pedem desenhos diferentes. Escreva o verbo antes de abrir o menu de gráficos",
      },
      {
        id: "an-forma-que-responde--tres-rascunhos",
        text: "Três rascunhos à mão, em um quarto de folha cada, com os mesmos números. Não capriche: eixo, marcas e um título. O rascunho serve para ser jogado fora, e por isso precisa custar pouco. Se os três saírem iguais, com a mesma barra em cores diferentes, ainda falta pensar numa forma que mude o que fica em evidência",
      },
      {
        id: "an-forma-que-responde--barra-linha-ponto",
        text: "Barra compara tamanhos de categorias soltas e fica melhor deitada quando os nomes são compridos. Linha liga momentos em ordem, e ligar as casas Centro, Barra e Mirante por uma linha inventa um caminho entre elas que não existe. Ponto serve para marcar posição sem a tinta da barra e para cruzar duas medidas, um ponto por casa",
      },
      {
        id: "an-forma-que-responde--quando-a-tabela-ganha",
        text: "A tabela ganha quando a pessoa precisa do valor exato, quando há duas ou três linhas, quando cada coluna tem uma unidade (pedidos, dias, multa) ou quando ela vai procurar a própria casa. Ordene pelo que importa, alinhe os números à direita e ponha a unidade no cabeçalho. Tabela não é desistência de fazer gráfico",
      },
      {
        id: "an-forma-que-responde--pizza-duas-e-nove",
        text: "Pizza com duas fatias, pedidos atendidos e não atendidos, se lê de relance. Com nove ferramentas, o olho precisa comparar ângulos parecidos e ir e voltar à legenda: barras ordenadas resolvem. O guia do governo britânico para gráficos recomenda no máximo cinco categorias numa pizza e a troca por barras quando as fatias são próximas",
      },
      {
        id: "an-forma-que-responde--duas-alturas",
        text: "Dois momentos e poucos grupos, como recusas por casa em fevereiro e em março, pedem o gráfico de duas alturas: uma coluna de pontos para cada mês e um traço ligando a mesma casa. A inclinação mostra quem subiu e quem desceu. Barras agrupadas por casa também servem; a linha poupa a comparação de alturas e deixa a direção à vista",
      },
      {
        id: "an-forma-que-responde--pequenos-multiplos",
        text: "Pequenos múltiplos: cinco linhas embaraçadas num só quadro viram cinco quadros pequenos, um por casa, com os mesmos eixos e a mesma ordem de meses. Quem lê aprende o desenho uma vez e passa a comparar formas. Ordene os quadros por um critério que ajude, como o total de recusas, e não pela ordem alfabética",
      },
      {
        id: "an-forma-que-responde--cronometro",
        text: "Meça a leitura. Mostre um rascunho a alguém que não participou, faça a pergunta e conte os segundos até a resposta; anote também o que a pessoa respondeu. Cada forma vai para uma pessoa diferente, porque quem já viu o dado responde de memória. Resposta rápida e errada é o pior resultado: descarte essa forma",
      },
    ],
    tools: [
      "Lápis, papel e o cronômetro do celular",
      "Planilha, no Google Planilhas ou no LibreOffice Calc, para gerar a versão limpa da forma escolhida",
      "Datawrapper no navegador, para experimentar formas com dado inventado ou aberto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ONS: relações que um gráfico mostra e como escolher a forma",
        url: "https://service-manual.ons.gov.uk/data-visualisation/chart-types/choosing-a-chart-type",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: guia de gráficos em publicações de análise",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Claus Wilke, Fundamentals of Data Visualization",
        url: "https://clauswilke.com/dataviz/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para achar a forma em que você não pensou, e não para escolher. Dê a pergunta, quem lê e os números agregados e inventados, peça o que cada forma esconde e depois decida com o cronômetro e uma pessoa de verdade. Não cole tabela com nome de sócio.",
      prompt:
        "Vou testar formas de mostrar um resultado antes de escolher uma.\n\nPergunta: [uma frase com um verbo: comparar, acompanhar, compor, distribuir ou relacionar]\nQuem lê: [cargo e o que vai decidir]\nNúmeros já somados, sem nenhum dado pessoal: [cole a tabela pequena]\n\nProponha três formas diferentes de verdade. Para cada uma, diga em uma linha o que fica em evidência, o que fica escondido e que leitura errada ela convida. Inclua a tabela simples como uma das candidatas se fizer sentido. Não escolha por mim. No fim, escreva a pergunta que devo fazer à pessoa do teste, sem entregar a resposta dentro dela.",
    },
    challenge:
      "Invente os pedidos atendidos e recusados das cinco casas em fevereiro e março. Escreva a pergunta, faça três rascunhos à mão e mostre cada um a uma pessoa diferente, marcando o tempo e a resposta. Fotografe os três, escolha um, refaça na planilha e entregue um parágrafo que diz por que os outros dois saíram.",
    mastery: [
      "Diz o verbo da pergunta antes de propor qualquer gráfico.",
      "Descarta duas formas com um motivo observado na leitura de alguém.",
      "Reconhece quando a tabela responde melhor e a entrega ordenada e com unidade.",
      "Troca um quadro embaraçado por pequenos múltiplos com os mesmos eixos.",
    ],
    selfCheck: [
      {
        question:
          "A direção quer saber se as recusas da casa Barra estão subindo. Você tem doze meses. Qual forma testa primeiro e o que descarta?",
        answer:
          "A linha, porque a pergunta é de acompanhar e os meses têm ordem: a subida aparece como inclinação. Barras também mostram, mas a linha deixa a direção mais direta de ver. A pizza não serve, porque fatias não têm antes e depois. A tabela fica ao lado para quem quiser o valor de um mês específico.",
      },
      {
        question: "Por que não mostrar os três rascunhos à mesma pessoa?",
        answer:
          "Porque depois do primeiro ela já sabe a resposta, e o tempo do segundo e do terceiro mede memória, não leitura. Com pessoas diferentes a comparação fica mais justa, mesmo sendo pouca gente. Se só houver uma pessoa disponível, mostre uma forma só a ela e guarde as outras para outro leitor.",
      },
    ],
  }),
  defineTopic("an-eixo-e-escala", {
    summary:
      "Como o eixo muda a história sem mudar um número: barra que começa acima do zero, linha recortada, dois eixos, escala que multiplica, datas espaçadas errado e figura achatada. Você mede o exagero e refaz o gráfico de outra pessoa.",
    why: "A casa Mirante atendeu 96 pedidos em cada 100 e a casa Ilha 92, num exemplo inventado. Num gráfico cujo eixo começa em 90, a barra da Mirante sai três vezes mais alta que a da Ilha, e alguém sai da sala achando que a Ilha está um desastre. Nenhum número foi alterado. Quem sabe medir o exagero discute a distorção com uma conta, e não com uma impressão de que o desenho está estranho.",
    subtopics: [
      {
        id: "an-eixo-e-escala--barra-no-zero",
        text: "Barra começa no zero, sempre, porque a pessoa compara comprimentos. Área preenchida segue a mesma regra. Se a diferença que interessa some quando o eixo vai até o zero, a saída é outra forma, como pontos ou a própria diferença em barras, e não cortar o pé da barra",
      },
      {
        id: "an-eixo-e-escala--medir-o-exagero",
        text: "Medir o exagero: divida os comprimentos desenhados e depois divida os valores. Com 96 e 92 e eixo a partir de 90, os comprimentos são 6 e 2, ou seja, três vezes. Os valores dão 96 dividido por 92, cerca de 1,04. O desenho mostra uma barra com o triplo do tamanho para um número 4% maior",
      },
      {
        id: "an-eixo-e-escala--linha-recortada",
        text: "Linha e ponto informam pela posição, e o eixo pode começar acima do zero quando isso deixa a variação visível. Avise: rotule o primeiro valor do eixo com clareza e escreva a nota “o eixo não começa em zero”. O manual do instituto britânico de estatística pede ainda folga entre a base do gráfico e o primeiro ponto",
      },
      {
        id: "an-eixo-e-escala--dois-eixos",
        text: "Dois eixos verticais deixam quem desenha escolher onde as linhas se cruzam. Multas num eixo e sócios novos no outro podem parecer andar coladas ou opostas só mudando o mínimo de um lado. Use dois quadros empilhados com o mesmo eixo de meses, ou mostre as duas séries como índice em que o primeiro mês vale 100",
      },
      {
        id: "an-eixo-e-escala--escala-que-multiplica",
        text: "Na escala logarítmica, passos iguais multiplicam: 1, 10, 100. Ela junta no mesmo quadro a betoneira, emprestada poucas vezes, e a furadeira, emprestada centenas, e mostra crescimento proporcional como reta. É fácil ler como escala comum, então escreva no título que cada linha de grade vale dez vezes a anterior e não use barra ali",
      },
      {
        id: "an-eixo-e-escala--tempo-desigual",
        text: "Datas desigualmente espaçadas no dado precisam de espaço desigual no desenho. Contagens de estoque em janeiro, fevereiro e setembro postas a distâncias iguais transformam sete meses em um. Se a planilha tratar a data como texto, é isso que acontece: converta para data e confira se o vazio aparece no eixo",
      },
      {
        id: "an-eixo-e-escala--proporcao-da-figura",
        text: "A mesma linha numa figura alta e estreita parece uma montanha; numa baixa e larga, parece parada. Escolha uma proporção, mantenha entre os meses e não estique o gráfico ao colar no documento. Antes de entregar, desenhe nos dois extremos e veja se a sua frase sobre o dado continua de pé nos dois",
      },
      {
        id: "an-eixo-e-escala--vizinhos-mesma-escala",
        text: "Gráficos lado a lado que se comparam usam o mesmo mínimo e o mesmo máximo. A planilha ajusta cada um sozinha, e a casa Serra, com 8 recusas inventadas, ganha barras do mesmo tamanho que a Centro, com 80. Fixe os limites à mão nos dois. Se a casa pequena sumir, mostre a taxa em vez da contagem",
      },
    ],
    tools: [
      "Planilha gratuita, para fixar mínimo e máximo do eixo nas opções do gráfico",
      "Régua ou a medida em pontos do editor de imagem, para medir os comprimentos desenhados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ONS: eixos e linhas de grade",
        url: "https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: como e quando quebrar um eixo",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Claus Wilke: o princípio da tinta proporcional",
        url: "https://clauswilke.com/dataviz/proportional-ink.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que faça o papel de quem quer enganar com o seu dado, só para você conhecer os truques, e depois peça a conta do exagero. Refaça a divisão à mão: descrição de imagem feita por assistente pode errar o valor do eixo.",
      prompt:
        "Quero auditar o eixo de um gráfico.\n\nValores verdadeiros: [lista]\nComo o gráfico foi desenhado: [tipo, mínimo e máximo de cada eixo, se há dois eixos, intervalo entre as datas, se a escala multiplica]\n\nFaça a conta do exagero: razão entre os comprimentos desenhados e razão entre os valores, mostrando cada divisão. Depois diga qual frase falsa uma pessoa apressada tiraria desse desenho e proponha a correção mais simples. Se o eixo recortado for aceitável por ser linha ou ponto, diga isso e escreva a nota que deve acompanhá-lo.",
    },
    challenge:
      "Ache num relatório público, numa apresentação ou numa notícia um gráfico de que desconfie e copie os números dele. Meça os comprimentos, calcule o exagero e redesenhe na planilha com o mesmo dado. Entregue o antes, o depois, a conta e uma frase sobre o que muda na conclusão; se nada mudar, diga que o original estava certo.",
    mastery: [
      "Calcula quantas vezes uma barra cortada exagera a diferença.",
      "Explica por que a linha pode recortar o eixo e a barra não.",
      "Substitui um gráfico de dois eixos sem criar outro truque.",
      "Põe na mesma escala os gráficos que serão comparados.",
    ],
    selfCheck: [
      {
        question:
          "Num gráfico de barras com eixo a partir de 40, uma casa tem 50 empréstimos e outra 60. Qual é o exagero?",
        answer:
          "Os comprimentos desenhados são 10 e 20, então a segunda barra tem o dobro da primeira. Os valores dão 60 dividido por 50, que é 1,2. O desenho mostra o dobro para um número 20% maior. O conserto é começar em zero; se a diferença ficar pequena no desenho, é porque ela é pequena em relação ao total.",
      },
      {
        question:
          "Para comparar Mirante, com 96, e Ilha, com 92, um colega trocou as barras cortadas em 90 por dois pontos no mesmo eixo. O problema acabou?",
        answer:
          "O exagero de comprimento, sim: não há mais barra de tamanho triplo, e o ponto informa pela posição. Falta o resto: rotular 90 com clareza, escrever a nota de que o eixo não começa em zero e dizer a diferença em números, 4 pedidos em cada 100. Sem isso, a distância entre os pontos ainda pode parecer um abismo.",
      },
    ],
  }),
  defineTopic("an-grafico-que-se-le-sozinho", {
    summary:
      "Acabar um gráfico que sobrevive fora da reunião: título com a conclusão, subtítulo com medida, lugar e período, rótulo junto do dado, um destaque, pouca tinta, anotação do que aconteceu, fonte e um teste de cinco segundos.",
    why: "O gráfico sai do seu computador, vai colado numa mensagem e chega a quem não ouviu a explicação. Se o título diz só “Multas por mês”, cada leitor tira a própria conclusão, e alguém da direção pode tirar a contrária à sua. Um gráfico que se lê sozinho carrega a frase, o recorte e a origem junto, e não depende de você estar por perto para não ser mal entendido.",
    subtopics: [
      {
        id: "an-grafico-que-se-le-sozinho--titulo-que-afirma",
        text: "O título afirma o que o dado mostra: “Multas caíram pela metade na casa Barra desde o lembrete” diz mais que “Evolução das multas”. A frase precisa ser conferível no próprio desenho e não pode prometer causa que o dado não sustenta. No exemplo, “desde o lembrete” diz quando, e não por quê",
      },
      {
        id: "an-grafico-que-se-le-sozinho--subtitulo-medida-lugar-periodo",
        text: "O subtítulo responde o que foi medido, onde e quando: “Empréstimos devolvidos com atraso, em cada 100 devolvidos, cinco casas, janeiro a março de 2026, dado inventado”. Sem a unidade, 12 pode ser contagem ou taxa. Sem o período, a imagem reaproveitada no ano que vem passa por nova",
      },
      {
        id: "an-grafico-que-se-le-sozinho--rotulo-no-lugar",
        text: "Legenda afastada obriga a ir e voltar casando cores. Escreva o nome da casa no fim da própria linha, na mesma cor, e o valor na ponta da barra quando houver poucas barras. Se os rótulos se atropelarem, há série demais para um quadro: separe em quadros pequenos",
      },
      {
        id: "an-grafico-que-se-le-sozinho--um-destaque",
        text: "Quando a conversa é sobre uma casa, pinte só ela e deixe as outras em cinza claro, ainda visíveis para dar a comparação. Destacar tudo é não destacar nada. Se a pergunta mudar para outra casa, mude o destaque; não distribua uma cor para cada uma por precaução",
      },
      {
        id: "an-grafico-que-se-le-sozinho--apagar-ate-quebrar",
        text: "Apague um elemento por vez: borda, fundo, sombra, efeito de volume, marcador em cada ponto, casas decimais, título do eixo repetido. A cada corte, pergunte se a leitura piorou. Continue até piorar e então desfaça o último. Volume falso em barra ou pizza sai primeiro, porque entorta a comparação",
      },
      {
        id: "an-grafico-que-se-le-sozinho--grade",
        text: "Linhas de grade ficam quando a pessoa precisa estimar um valor longe do eixo: poucas, finas e cinza claro, em números redondos como 0, 5, 10. Com o valor escrito em cada barra, a grade e o eixo de números viram repetição e podem sair juntos",
      },
      {
        id: "an-grafico-que-se-le-sozinho--anotacao",
        text: "Anote o acontecimento no ponto onde ele ocorreu: “mutirão de conserto”, “casa fechada uma semana”, “mudou a forma de contar recusa”. A anotação poupa a pergunta que viria e evita que uma mudança de regra pareça mudança de comportamento. Anote o que aconteceu; o efeito é outra conversa",
      },
      {
        id: "an-grafico-que-se-le-sozinho--fonte-nota-cinco-segundos",
        text: "No rodapé, a fonte, a data em que o dado foi tirado e o que ficou de fora. Depois, o teste: mostre por cinco segundos, esconda e pergunte o que a pessoa entendeu, com as palavras dela. Se ela repetir o assunto em vez da conclusão, ou disser outra conclusão, o gráfico ainda não está pronto",
      },
    ],
    tools: [
      "Planilha gratuita ou Datawrapper, com título, subtítulo, nota e fonte preenchidos",
      "Uma pessoa que não viu o dado e cinco segundos de cronômetro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Governo britânico: títulos, rótulos e o que retirar de um gráfico",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONS: orientações de apresentação de dados",
        url: "https://service-manual.ons.gov.uk/data-visualisation/guidance",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Datawrapper Academy: documentação da ferramenta",
        url: "https://www.datawrapper.de/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Claus Wilke, Fundamentals of Data Visualization",
        url: "https://clauswilke.com/dataviz/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça títulos alternativos e corte os que afirmam mais do que o desenho mostra: assistente tende a escrever “por causa de” onde o dado só mostra “depois de”. O juiz final é a pessoa do teste de cinco segundos.",
      prompt:
        "Ajude a fechar um gráfico que será lido sem mim.\n\nQuem vai ler: [cargo]\nO que o desenho mostra hoje: [tipo, séries, período, unidade]\nMinha conclusão em uma frase: [frase]\nNúmeros agregados e inventados ou já sem dado pessoal: [cole]\n\nDevolva: três títulos que afirmam, cada um conferível nos números; um subtítulo com medida, lugar e período; a lista do que posso apagar; e o que falta escrever na nota de rodapé. Marque qualquer palavra minha que sugira causa sem que os números permitam.",
    },
    challenge:
      "Pegue um gráfico seu ou um gerado pela planilha com as cinco casas e reforme: título que afirma, subtítulo completo, rótulos no lugar da legenda, um destaque, uma anotação e fonte. Apague até piorar e volte um passo. Entregue as duas versões e o que duas pessoas disseram depois de cinco segundos com cada uma.",
    mastery: [
      "Escreve um título que afirma e que se confere no próprio desenho.",
      "Troca a legenda por rótulos sem amontoar texto.",
      "Justifica cada elemento que ficou e cada um que saiu.",
      "Ajusta o gráfico a partir do que outra pessoa entendeu, e não do que pretendia dizer.",
    ],
    selfCheck: [
      {
        question: "O que há de errado no título “O lembrete derrubou as multas”?",
        answer:
          "Ele afirma causa. O gráfico mostra que as multas caíram depois que o lembrete começou, e outras coisas podem ter mudado no mesmo período, como um feriado ou uma regra nova. Um título fiel diz “Multas caíram depois que o lembrete começou”. Para afirmar causa seria preciso um desenho de comparação, assunto de fases adiante.",
      },
      {
        question: "Por que apagar até piorar e voltar um passo, em vez de parar quando parece bom?",
        answer:
          "Porque o que parece bom costuma incluir elementos a que você se acostumou. Só se descobre o que é necessário quando a falta dele atrapalha. O passo de volta devolve exatamente a peça que fazia falta, e tudo o que saiu antes dela estava ocupando atenção sem informar nada.",
      },
    ],
  }),
  defineTopic("an-cor-e-acesso", {
    summary:
      "Cor para separar categorias, ordenar quantidades ou marcar desvio, sem ser o único sinal: contraste, impressão em cinza, rótulo e forma, descrição em texto e tabela ao lado, num gráfico que já foi colado num documento.",
    why: "O gráfico colado num documento não tem botão, dica ao passar o mouse nem código para consertar depois. Quem imprime em preto e branco, quem não distingue verde de vermelho e quem ouve o texto por um leitor de tela recebe só o que você pôs ali. Se a resposta está apenas na cor, parte dos leitores não a recebe, e você raramente fica sabendo, porque ninguém avisa que não entendeu uma legenda.",
    subtopics: [
      {
        id: "an-cor-e-acesso--tres-funcoes",
        text: "Cor faz três serviços diferentes. Categoria (as casas) pede tons distintos, sem ordem. Quantidade (dias de atraso) pede um tom só, do claro ao escuro. Desvio em torno de um ponto (acima e abaixo da meta) pede dois tons que partem de um meio neutro. Trocar um pelo outro sugere ordem ou oposição que não existem",
      },
      {
        id: "an-cor-e-acesso--poucas-cores",
        text: "Com muitas categorias, as cores começam a se parecer. O guia britânico de cores em gráficos recomenda no máximo quatro num gráfico comum. Para cinco casas, pinte a que está em discussão e deixe as demais em cinza com o nome escrito, ou use um quadro por casa",
      },
      {
        id: "an-cor-e-acesso--cinza-e-impressao",
        text: "Cores de mesma claridade viram o mesmo cinza na impressão e na fotocópia. Antes de entregar, use a visualização de impressão em preto e branco, ou converta a imagem para tons de cinza, e veja se as séries continuam separáveis. Verde e vermelho médios são o par clássico que se apaga, inclusive para quem tem daltonismo",
      },
      {
        id: "an-cor-e-acesso--contraste",
        text: "Contraste tem número. Nas diretrizes WCAG, partes do desenho necessárias para entender, como linhas e bordas de barra, pedem ao menos 3 para 1 contra o que está ao lado, e texto pequeno pede 4,5 para 1 contra o fundo. Amarelo claro sobre branco e rótulo cinza apagado costumam reprovar: confira num verificador de contraste",
      },
      {
        id: "an-cor-e-acesso--alem-da-cor",
        text: "Dê um segundo sinal a cada distinção: nome escrito junto da linha, traço cheio contra tracejado, círculo contra quadrado, ordem das barras, sinal de mais e menos no desvio. A regra 1.4.1 das WCAG é essa: cor não pode ser o único meio de transmitir a informação",
      },
      {
        id: "an-cor-e-acesso--descricao-e-tabela",
        text: "Um gráfico precisa de duas coisas em texto: uma descrição curta que diz o que ele é, no campo de texto alternativo da imagem, e o que ele revela, escrito no corpo do documento. Com a tabela dos valores ao lado, quem não vê o desenho chega à mesma resposta, e quem vê consegue conferir",
      },
      {
        id: "an-cor-e-acesso--planilha-percorrivel",
        text: "Planilha entregue como anexo também se lê com teclado e leitor de tela: uma tabela por aba, cabeçalho na primeira linha, sem célula mesclada no meio dos dados, nome de aba que diz o conteúdo, texto alternativo no gráfico e nenhuma informação dada só pelo preenchimento da célula",
      },
      {
        id: "an-cor-e-acesso--simular-e-perguntar",
        text: "Simulador de daltonismo mostra uma aproximação; o ColorBrewer tem filtro para paletas seguras, para impressão e para fotocópia. Nada disso substitui mostrar a alguém que enxerga cores de outro jeito ou usa leitor de tela, quando houver quem aceite, e perguntar o que entendeu",
      },
    ],
    tools: [
      "ColorBrewer, para escolher paleta por função e marcar o filtro de daltonismo",
      "Visualização de impressão em preto e branco do editor de documentos",
      "Um verificador de contraste gratuito no navegador",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "W3C: alternativas em texto para imagens complexas",
        url: "https://www.w3.org/WAI/tutorials/images/complex/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "WCAG 2.2: entenda o critério 1.4.1, uso de cor",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: cores em gráficos",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-colours-in-charts/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "ColorBrewer: paletas por tipo de dado",
        url: "https://colorbrewer2.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente rascunha a descrição em texto a partir da tabela, e você confere valor por valor. Para contraste e cinza, confie na ferramenta que calcula e na impressão de teste, não na opinião dele sobre uma captura.",
      prompt:
        "Revise a acessibilidade de um gráfico que vai num documento.\n\nTipo e séries: [descreva]\nCores usadas, em código hexadecimal: [lista] sobre fundo [código]\nTabela dos valores, sem dado pessoal: [cole]\n\nDiga o papel de cada cor (categoria, ordem ou desvio), onde a informação depende só da cor e que segundo sinal acrescentar. Escreva a descrição curta e um resumo de três frases do que o gráfico revela, usando só os números da tabela. Não afirme razão de contraste sem mostrar o cálculo ou mandar que eu confira num verificador.",
    },
    challenge:
      "Pegue o gráfico reformado do tópico anterior e passe por quatro provas: imprimir ou converter em cinza, medir o contraste de linhas e rótulos, ler só o texto e a tabela sem olhar a imagem e navegar pela planilha apenas com o teclado. Conserte o que falhar e entregue o documento com o antes e o depois de cada falha.",
    mastery: [
      "Escolhe a escala de cor pelo papel que a cor cumpre.",
      "Entrega um gráfico que continua respondendo em tons de cinza.",
      "Escreve a alternativa em texto que leva à mesma conclusão do desenho.",
      "Deixa a planilha anexa percorrível por quem não usa mouse.",
    ],
    selfCheck: [
      {
        question:
          "As casas acima da meta estão em verde e as abaixo em vermelho. O que acrescentar?",
        answer:
          "Um sinal que não seja cor: a palavra acima ou abaixo no rótulo, a diferença com sinal de mais ou menos, a linha da meta desenhada e as barras partindo dela para lados opostos. Também vale trocar o par por tons de claridades bem diferentes e conferir em cinza. A tabela ao lado traz o número e a meta.",
      },
      {
        question: "Colar o título do gráfico no texto alternativo resolve?",
        answer:
          "Não resolve sozinho. O título diz o assunto ou a conclusão, mas quem não vê o desenho fica sem os valores, a comparação e a tendência. O texto alternativo curto identifica a imagem, o resumo do que ela revela fica no corpo, visível para todos, e a tabela ao lado permite consultar cada número.",
      },
    ],
  }),
  defineTopic("an-mapa-sem-armadilha", {
    summary:
      "Quando um mapa responde e quando uma barra responde melhor: taxa em vez de contagem, o efeito dos cortes de faixa, círculo pela área, ponto que entrega endereço e a junção de um dado aberto com a malha pelo código do município.",
    why: "Mapa impressiona, e o olho dá mais peso ao pedaço maior de papel. Um município enorme e pouco povoado domina a figura; uma cidade densa, com muito mais gente, vira um ponto. Se a rede de ferramentas quiser abrir uma casa nova olhando um mapa de pedidos em número absoluto, pode mirar no lugar errado. E um ponto exato no endereço de quem pediu expõe uma pessoa que não autorizou isso.",
    subtopics: [
      {
        id: "an-mapa-sem-armadilha--mapa-ou-barra",
        text: "O mapa ajuda quando a resposta está na posição: vizinhos parecidos, um eixo ao longo de um rio, um buraco sem cobertura. Para “qual bairro tem a maior taxa?”, barras ordenadas respondem na hora. Teste as duas com alguém antes; muitas vezes o documento leva a barra e o mapa fica de apoio",
      },
      {
        id: "an-mapa-sem-armadilha--territorio-nao-e-gente",
        text: "Pintar área faz o tamanho do território pesar na leitura, ainda que o número seja sobre gente. Onde as áreas têm tamanhos muito diferentes, compare com a alternativa de um mapa em que cada região é um quadrado igual, ou com um círculo por região, e veja se a impressão geral muda",
      },
      {
        id: "an-mapa-sem-armadilha--taxa-nao-contagem",
        text: "Em mapa de faixas de cor, use taxa ou densidade, como pedidos por mil moradores. A contagem bruta costuma desenhar o mapa da população: onde há mais gente, há mais de quase tudo. Procure a população no IBGE, anote o ano dela e trate com cuidado a taxa de lugar muito pequeno, que salta com um caso",
      },
      {
        id: "an-mapa-sem-armadilha--cortes-de-faixa",
        text: "Os mesmos valores com três cortes contam três histórias. Intervalos iguais podem deixar quase todos numa cor; quantis põem o mesmo número de áreas em cada faixa, mesmo que os valores sejam próximos; cortes escolhidos à mão podem ter um motivo, como a meta. No QGIS são modos do estilo graduado: experimente e declare o escolhido",
      },
      {
        id: "an-mapa-sem-armadilha--circulo-pela-area",
        text: "No mapa de círculos, a área do círculo é proporcional ao valor, e não o raio. Para quatro vezes mais pedidos, o raio dobra. Quem usa o valor como raio faz o círculo ter dezesseis vezes a área. Confira na legenda com dois valores conhecidos antes de publicar",
      },
      {
        id: "an-mapa-sem-armadilha--ponto-revela-endereco",
        text: "Um ponto na porta de cada sócio é uma lista de endereços desenhada, mesmo sem nome. Agregue por bairro, não publique área com menos de cinco pessoas (mínimo escolhido pela casa, e não regra oficial) e não entregue o arquivo com latitude e longitude junto da figura",
      },
      {
        id: "an-mapa-sem-armadilha--malha-e-codigo",
        text: "A malha é o arquivo com o contorno das áreas: a de municípios se procura no IBGE; a dos bairros do Recife está no conjunto Área urbana do portal da Prefeitura, em GeoJSON. Junte a tabela a ela pelo código do município, de sete dígitos (para bairro, pelo código que o arquivo traz), lido como texto, e não pelo nome, que tem acento, abreviação e homônimos em outros estados. Depois conte: quantas linhas acharam área, quantas sobraram de cada lado e quais",
      },
      {
        id: "an-mapa-sem-armadilha--exemplo-aberto",
        text: "Para praticar, use um portal aberto com licença declarada, como o da Prefeitura do Recife, escolhendo um conjunto que já venha por bairro e não descreva pessoas. Registre a fonte, a licença e a data do download no rodapé, e escreva o que o mapa não mostra, como registro sem bairro preenchido",
      },
    ],
    tools: [
      "QGIS, gratuito, para juntar a tabela à malha e testar os cortes",
      "Planilha, para calcular a taxa antes de pintar",
      "ColorBrewer, para escolher a escala de um tom",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "QGIS: uma breve introdução aos sistemas de informação geográfica",
        url: "https://docs.qgis.org/latest/pt_BR/docs/gentle_gis_introduction/index.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Claus Wilke: dados sobre mapas",
        url: "https://clauswilke.com/dataviz/geospatial-data.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "ColorBrewer: escalas de cor para mapa",
        url: "https://colorbrewer2.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Dados abertos da Prefeitura do Recife",
        url: "https://dados.recife.pe.gov.br/dataset",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para planejar a junção e listar armadilhas, com nomes de coluna e linhas inventadas. Os cortes e a taxa você calcula; se ele sugerir um arquivo de malha ou um número de população, ache a fonte oficial antes de usar.",
      prompt:
        "Vou decidir se faço um mapa ou um gráfico de barras.\n\nPergunta: [frase]\nUnidade do mapa: [bairro ou município] e quantas áreas\nColunas que tenho, com duas linhas inventadas: [cole]\nDenominador disponível: [população ou outro, com o ano]\n\nDiga se uma barra ordenada responderia melhor e por quê. Se o mapa fizer sentido, proponha a taxa, dois modos de cortar as faixas e o que cada um esconderia, como conferir a junção pelo código e que informação pode revelar uma pessoa.",
    },
    challenge:
      "Com um conjunto aberto que tenha bairro ou município, calcule uma taxa e faça o mesmo mapa com três cortes de faixa, mais um gráfico de barras ordenadas. Mostre os quatro a uma pessoa e pergunte onde está o pior lugar. Entregue as imagens, a contagem de linhas sem área, a licença e a escolha justificada.",
    mastery: [
      "Argumenta se a pergunta pede mapa ou barra.",
      "Calcula a taxa antes de pintar e mostra o denominador.",
      "Demonstra como o corte das faixas muda a leitura e declara o que escolheu.",
      "Confere a junção com a malha contando quem ficou sem par.",
      "Recusa publicar ponto ou área que permita achar uma pessoa.",
    ],
    selfCheck: [
      {
        question:
          "O mapa de pedidos mostra o maior município em vermelho escuro. O que verificar antes de concluir que lá está a maior procura?",
        answer:
          "Se a cor representa contagem ou taxa, e qual foi o corte das faixas. Com contagem, o município pode liderar só por ter mais moradores. Com taxa, veja o tamanho do denominador, porque lugar pequeno oscila muito. Lembre também que a área grande chama mais atenção que o número e compare com barras ordenadas.",
      },
      {
        question: "Por que juntar pelo código, e não pelo nome do município?",
        answer:
          "Porque o nome varia em acento, hífen e abreviação, e há nomes repetidos em estados diferentes. A junção por nome pode deixar áreas vazias sem aviso ou ligar o valor ao lugar errado. O código identifica um município só; lido como texto, não perde dígitos, e a contagem de sobras mostra o que não casou.",
      },
    ],
  }),
];
