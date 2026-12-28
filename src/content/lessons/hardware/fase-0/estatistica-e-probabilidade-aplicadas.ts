import type { Lesson } from "@/domain/lesson";

// Simulações e quartis executados em CPython 3 com a biblioteca padrão. Cerca de 1,5 IQR e fator t
// de 2,26 (10 leituras, 95%) conforme o NIST/SEMATECH e-Handbook. O formato "% da leitura mais
// dígitos" é o dos manuais de multímetro; os valores do exercício são de exemplo.
export const lesson: Lesson = {
  topicId: "estatistica-e-probabilidade-aplicadas",
  opening:
    'Ontem, dez leituras do termômetro deram média de 25,31 °C. Você mexeu no filtro do firmware, o programa gravado dentro do aparelho, e hoje dez leituras deram 25,18. A referência marca 25,00. O colega já escreveu no grupo: "o erro caiu quase pela metade". Caiu mesmo, ou o sensor daria isso sozinho, sem você ter mexido em nada?',
  goal: "No fim você separa leitura estranha de leitura normal, calcula a chance de um alarme ser verdadeiro, decide quantas medidas bastam para acreditar numa mudança e calibra um sensor dizendo o erro que sobrou.",
  chapters: [
    {
      id: "um-numero-para-muitas-leituras",
      title: "Um número para muitas leituras",
      covers: [
        "estatistica-e-probabilidade-aplicadas--estatistica-descritiva",
        "estatistica-e-probabilidade-aplicadas--outliers",
      ],
      blocks: [
        {
          k: "texto",
          text: "Dez respostas de um dispositivo, em milissegundos: 12, 13, 12, 14, 13, 12, 250, 13, 14, 12. A média é 36,5 ms, um tempo que não aconteceu nenhuma vez. A mediana, o valor do meio depois de pôr em ordem, é 13. Um único pico arrastou a média e nem mexeu na mediana.",
        },
        {
          k: "texto",
          text: 'Use a média quando todas as leituras contam igual e nenhuma é absurda, como ruído em volta de um valor. Use a mediana quando há picos raros. E não esconda os picos: percentil é a marca abaixo da qual fica uma dada parte dos casos. "Mediana de 13 ms, percentil 99 de 240" conta as duas histórias. A moda, o valor mais frequente, serve mais para categorias, como o código de erro que mais aparece.',
        },
        {
          k: "texto",
          text: "Falta dizer o quanto as leituras se espalham. A variância é a média dos quadrados das distâncias até a média, e a raiz dela é o desvio-padrão, na mesma unidade da medida. O Python traz tudo pronto no módulo `statistics`: `mean`, `median`, `stdev` e `quantiles`. O `stdev` divide por N − 1, e não por N, para compensar o fato de a média ter saído das mesmas leituras.",
        },
        {
          k: "texto",
          text: "Para achar leitura suspeita há uma cerca combinada, a do gráfico de caixa. Corte os dados em quatro partes iguais: `q1` é a marca de 25% e `q3` a de 75%. A distância entre elas é o intervalo interquartil, `IQR`. Fica sob suspeita o que passa de 1,5 × IQR abaixo de `q1` ou acima de `q3`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-cerca-dos-suspeitos",
            title: "A cerca dos suspeitos",
            level: "pratica",
            prompt:
              "A função `suspeitas(leituras)` devolve as leituras fora da cerca, mas a cerca está apertada demais: acusa um quarto dos dados de cada lado. Corrija só as linhas de `baixo` e `alto`, para que a cerca fique a 1,5 × IQR de `q1` e de `q3`. Leitura exatamente em cima da cerca não é suspeita.",
            starter: `import statistics


def suspeitas(leituras):
    q1, q2, q3 = statistics.quantiles(leituras, n=4)
    iqr = q3 - q1
    baixo = q1
    alto = q3
    return [x for x in leituras if x < baixo or x > alto]


print(suspeitas([12, 13, 12, 14, 13, 12, 250, 13, 14, 12]))
print(suspeitas([4, 10, 11, 12, 13, 14, 20]))
`,
            solution: `import statistics


def suspeitas(leituras):
    q1, q2, q3 = statistics.quantiles(leituras, n=4)
    iqr = q3 - q1
    baixo = q1 - 1.5 * iqr
    alto = q3 + 1.5 * iqr
    return [x for x in leituras if x < baixo or x > alto]


print(suspeitas([12, 13, 12, 14, 13, 12, 250, 13, 14, 12]))
print(suspeitas([4, 10, 11, 12, 13, 14, 20]))
`,
            tests: [
              {
                name: "o pico de 250 ms é o único suspeito",
                expr: "suspeitas([12, 13, 12, 14, 13, 12, 250, 13, 14, 12])",
                expect: "[250]",
              },
              {
                name: "em cima da cerca ainda não é suspeita",
                expr: "suspeitas([4, 10, 11, 12, 13, 14, 20])",
                expect: "[]",
                hint: "Aqui q1 é 10, q3 é 14 e o IQR é 4. A cerca vai de 4 a 20.",
              },
              {
                name: "um passo além da cerca, dos dois lados, já é",
                expr: "suspeitas([3, 10, 11, 12, 13, 14, 21])",
                expect: "[3, 21]",
                hint: "A cerca de baixo desce a partir de `q1`, e a de cima sobe a partir de `q3`.",
              },
              {
                name: "leituras comportadas não acusam ninguém",
                expr: "suspeitas([25.1, 25.2, 25.0, 25.3, 25.2, 25.1, 25.2])",
                expect: "[]",
              },
            ],
            hints: [
              "A cerca precisa ser mais larga que a caixa. Para que lado cada limite anda?",
              "`baixo = q1 - 1.5 * iqr`. O outro é o espelho.",
            ],
            explain:
              "Suspeita não é condenação. Antes de apagar o 250, descubra o que houve naquele instante: o Wi-Fi reconectou, a tela travou? Se descartar, escreva no caderno o critério e quantas saíram. Quem apaga leitura até o gráfico ficar bonito está desenhando, não medindo.",
          },
        },
      ],
    },
    {
      id: "a-forma-do-acaso",
      title: "A forma do acaso",
      covers: ["estatistica-e-probabilidade-aplicadas--distribuicoes"],
      blocks: [
        {
          k: "texto",
          text: "Junte mil leituras do sensor parado e conte quantas caem em cada faixa: é um histograma. O desenho costuma ser um sino, porque o ruído é a soma de muitas perturbações pequenas. Essa é a distribuição normal, e ela tem uma régua fácil: 68% das leituras ficam a até 1 desvio-padrão da média, 95% a até 2, e 99,7% a até 3.",
        },
        {
          k: "texto",
          text: "Outras origens têm outras formas. Se todo valor de uma faixa tem a mesma chance, a distribuição é uniforme. Se você repete N vezes uma tentativa que dá certo ou errado e conta os errados, é binomial. Se conta acontecimentos num intervalo de tempo, sem limite de quantos cabem, é Poisson. Nela, quem espera três falhas por dia ainda tem 5% de chance de passar um dia sem nenhuma: um dia bom não prova conserto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "de-onde-vem-o-acaso",
            title: "De onde vem o acaso?",
            level: "aquecimento",
            prompt: "Ligue cada situação da bancada à distribuição que a descreve melhor.",
            pairs: [
              {
                left: "Erro de arredondar a tensão para o degrau mais próximo do conversor",
                right: "Uniforme",
              },
              {
                left: "Ruído de uma leitura, somado de centenas de efeitos minúsculos",
                right: "Normal",
              },
              {
                left: "Peças ruins numa caixa de 50, cada uma com 2% de chance",
                right: "Binomial",
              },
              {
                left: "Reinícios inesperados por semana numa frota inteira",
                right: "Poisson",
              },
            ],
            hints: [
              "Duas contam coisas inteiras. Numa há um total que não dá para passar; na outra, não.",
              "Num arredondamento, algum valor dentro do degrau é mais provável que outro?",
            ],
            explain:
              "A forma diz que pergunta fazer. Reinício por semana é Poisson, então semanas com zero e com cinco cabem na mesma média de dois, e só uma sequência longa mostra mudança. Olhe sempre o histograma antes da média: dois morros separados quase sempre são duas situações misturadas.",
          },
        },
      ],
    },
    {
      id: "o-alarme-que-quase-sempre-mente",
      title: "O alarme que quase sempre mente",
      covers: ["estatistica-e-probabilidade-aplicadas--probabilidade-e-bayes"],
      blocks: [
        {
          k: "texto",
          text: 'Probabilidade condicional é a chance de uma coisa sabendo de outra, e a ordem importa. "Dado que há defeito, o alarme toca" e "dado que o alarme tocou, há defeito" são números diferentes. O manual do sensor traz o primeiro. Quem acorda de madrugada quer o segundo. O teorema de Bayes leva de um ao outro.',
        },
        {
          k: "texto",
          text: "O jeito que não falha é contar casos em vez de multiplicar porcentagens. Um detector acha 90% dos defeitos e apita à toa em 5% das peças boas. De 1.000 peças, 10 têm defeito. Ele apita para 9 delas, e para 5% das 990 boas: uns 50 apitos falsos. São 59 apitos e só 9 verdadeiros, 15%. O sensor é bom. O defeito é que é raro.",
        },
        {
          k: "texto",
          text: "Mais uma peça: dois eventos são independentes quando saber de um não muda a chance do outro. Só nesse caso as chances se multiplicam. Duas placas com 1% de chance de falhar no mês falham as duas em 0,01% dos meses, se cada uma tem a sua fonte. Ligadas na mesma fonte, um surto leva as duas juntas, e a multiplicação dá uma tranquilidade falsa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "vazamento-de-madrugada",
            title: "Vazamento de madrugada",
            level: "pratica",
            prompt:
              "Um sensor avisa vazamento de água numa casa de máquinas. Há vazamento em 1 de cada 200 noites. Quando há, ele avisa em 95% das vezes. Nas noites secas, avisa à toa em 3%. O alarme tocou agora. Qual é a chance de haver água, em porcentagem? Uma casa decimal.",
            answer: 13.73,
            tolerance: 0.35,
            unit: "%",
            hints: [
              "Imagine 20.000 noites. Em quantas há vazamento?",
              "São 100 com água e 19.900 secas. Conte os alarmes de cada grupo.",
              "95 alarmes verdadeiros e 597 falsos: 95 em 692.",
            ],
            explain:
              "Perto de 14%. O sensor acerta 95% dos vazamentos, e mesmo assim seis em cada sete alarmes são falsos. Um segundo sensor muda tudo, se errar por motivo diferente: a chance de os dois apitarem à toa na mesma noite cai para 3% de 3%. Se os dois estão na mesma tomada com mau contato, eles não são independentes, e a conta não vale.",
          },
        },
      ],
    },
    {
      id: "errar-igual-errar-diferente",
      title: "Errar sempre igual, errar cada vez de um jeito",
      covers: [
        "estatistica-e-probabilidade-aplicadas--incerteza-de-medicao",
        "estatistica-e-probabilidade-aplicadas--media-de-amostras",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma balança que mostra sempre 300 g a mais é precisa e nada exata: repete bem e erra sempre. Esse é o erro sistemático. Outra que dança em volta do valor certo é exata na média e imprecisa: erro aleatório. Olhando só as leituras, sem uma referência, o segundo aparece e o primeiro se esconde.",
        },
        {
          k: "texto",
          text: "A resolução é outra coisa ainda. Um conversor de 12 bits numa faixa de 3,3 V tem 4.096 degraus de 0,8 mV, e não enxerga menos que isso. Mas degrau fino não garante valor certo. O manual do instrumento diz o quanto confiar, quase sempre assim: ± (porcentagem da leitura + dígitos). Um dígito é uma unidade da última casa do visor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-que-o-visor-promete",
            title: "O que o visor promete",
            level: "pratica",
            prompt:
              "O multímetro mostra `4.985` V. No manual, essa escala tem exatidão de ± (0,8% da leitura + 3 dígitos). Quanto o valor verdadeiro pode estar longe do visor, em milivolts?",
            answer: 42.88,
            tolerance: 0.6,
            unit: "mV",
            hints: [
              "Quanto vale um dígito neste visor? É a última casa que ele mostra.",
              "0,8% de 4,985 V, mais 3 vezes 1 mV.",
            ],
            explain:
              'São 39,9 mV mais 3 mV: 43 mV para cada lado. O visor tem três casas, e a segunda já é duvidosa. Dizer "a fonte está em 4,985 V" promete mais do que o aparelho sabe; "4,99 V, mais ou menos 0,04" é a verdade. Serve para uma fonte de 5 V, e não para conferir uma referência de precisão.',
          },
        },
        {
          k: "texto",
          text: "Contra o erro aleatório existe um remédio barato: a média. Os sorteios para cima e para baixo se cancelam, e o desvio-padrão da média de N leituras independentes é `σ / √N`. A média móvel faz isso o tempo todo com as últimas N leituras, e cobra atraso: quanto maior o N, mais ela demora a perceber uma mudança real.",
        },
        {
          k: "texto",
          text: "Isso supõe que exista ruído. Se ele é menor que um degrau do conversor, as mil leituras saem iguais, e a média de mil números iguais é o mesmo número, com o mesmo erro de arredondamento. Um pouco de ruído, maior que o degrau, ajuda: ele espalha as leituras entre dois degraus, e a proporção de cada lado revela o valor do meio.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-que-a-media-nao-conserta",
            title: "O que a média não conserta",
            level: "pratica",
            prompt:
              "Um sensor tem ruído de 0,2 °C de desvio-padrão e marca sempre 0,4 °C a mais. O programa mostra, para cada quantidade de leituras: a quantidade, o ruído que sobra na média e o erro fixo. `n ** 0.5` é a raiz quadrada de `n`. O que ele escreve? São três linhas, com os números separados por espaço.",
            lang: "python",
            code: `ruido = 0.2
fixo = 0.4
for n in (1, 4, 100):
    print(n, ruido / n ** 0.5, fixo)`,
            accept: ["1 0.2 0.4\n4 0.1 0.4\n100 0.02 0.4", "1 0,2 0,4\n4 0,1 0,4\n100 0,02 0,4"],
            hints: [
              "O `for` roda três vezes, com `n` valendo 1, depois 4, depois 100.",
              "As raízes são 1, 2 e 10. A última coluna muda?",
            ],
            explain:
              "Cem leituras deixam o ruído dez vezes menor, e o 0,4 continua lá, agora com cara de certeza. Média melhora a precisão; só calibração melhora a exatidão. Há outro limite: se as leituras não são independentes, como as que pegam todas o mesmo ponto da oscilação da rede, a média não limpa nada.",
          },
        },
      ],
    },
    {
      id: "dez-leituras-bastam",
      title: "Dez leituras bastam?",
      covers: ["estatistica-e-probabilidade-aplicadas--amostras-e-confianca"],
      blocks: [
        {
          k: "texto",
          text: "De volta à abertura. A média foi de 25,31 para 25,18, uma diferença de 0,13 °C. Sozinha ela não diz nada. A pergunta certa: se o filtro novo não fizesse diferença nenhuma, com que frequência dois grupos de dez leituras dariam uma diferença desse tamanho? Dá para responder sorteando.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Dez mil dias em que nada mudou",
          code: `import random

random.seed(7)

def media_de_dez():
    return sum(random.gauss(25.2, 0.2) for _ in range(10)) / 10

parecidos = 0
for dia in range(10000):
    if abs(media_de_dez() - media_de_dez()) >= 0.13:
        parecidos = parecidos + 1
print(parecidos / 10000)`,
          notes: [
            { from: 3, text: "Fixa o sorteio, para você ver o mesmo resultado que nós." },
            {
              from: 6,
              text: "`random.gauss` sorteia uma leitura do mesmo sensor: centro em 25,2 e ruído de 0,2 °C.",
            },
            {
              from: 10,
              text: "As duas médias vêm do mesmo sensor. Qualquer diferença é puro acaso.",
            },
          ],
          output: "0.1474",
        },
        {
          k: "texto",
          text: "Em 15% dos dias o acaso faz isso sozinho, um em cada sete. O colega comemorou cedo. Não quer dizer que o filtro não funcione: quer dizer que dez leituras não respondem.",
        },
        {
          k: "texto",
          text: "Para dizer o quanto uma média pode estar errada, dê uma faixa: média ± `2 × σ / √N`. Repetindo o experimento muitas vezes, faixas assim pegam o valor certo em cerca de 95% delas. É o intervalo de confiança. Com poucas leituras o próprio σ é um chute, e o fator cresce: com dez, sobe para 2,26. Decida o N antes de medir. Parar quando o resultado agrada é outra forma de sortear.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-leituras-pedir",
            title: "Quantas leituras pedir?",
            level: "pratica",
            prompt:
              "O ruído do termômetro tem desvio-padrão de 0,2 °C. Você quer que a média de cada versão do firmware tenha margem de ± 0,04 °C, usando `2 × σ / √N`. Quantas leituras são precisas por versão?",
            answer: 100,
            tolerance: 0.5,
            unit: "leituras",
            hints: [
              "Isole a raiz: `√N = 2 × σ / margem`.",
              "0,4 / 0,04 dá 10. E N é o quadrado disso.",
            ],
            explain:
              "Cem, e com as dez de ontem a margem era três vezes maior. O custo da certeza é esse: para cortar a margem pela metade, quatro vezes mais leituras. Quando ficar caro demais, reduza o ruído na origem. Um capacitor no lugar certo pode valer mais que mil leituras.",
          },
        },
      ],
    },
    {
      id: "a-reta-que-conserta-o-sensor",
      title: "A reta que conserta o sensor",
      covers: ["estatistica-e-probabilidade-aplicadas--correlacao-e-regressao"],
      blocks: [
        {
          k: "texto",
          text: "Se o erro é sempre o mesmo, dá para descontar. Ponha o sensor em alguns pontos conhecidos, anote o que ele marca e trace a reta que passa mais perto de todos. A regressão linear acha essa reta pelos mínimos quadrados: a que deixa a menor soma dos quadrados das distâncias. A inclinação é o ganho; onde ela cruza o zero é o offset.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Cinco pontos de um sensor de pressão, em kPa",
          code: `import statistics

leituras = [2.1, 11.8, 21.9, 31.7, 41.6]
referencias = [0, 10, 20, 30, 40]

reta = statistics.linear_regression(leituras, referencias)
print(round(reta.slope, 3), round(reta.intercept, 3))

erros = [reta.slope * x + reta.intercept - r for x, r in zip(leituras, referencias)]
print(round(max(abs(e) for e in erros), 2))`,
          notes: [
            {
              from: 6,
              text: "Primeiro o que você tem, a leitura; depois o que você quer, a referência. `slope` é o ganho e `intercept` é o offset.",
            },
            {
              from: 9,
              text: "`zip` anda nas duas listas ao mesmo tempo. Para cada par, valor corrigido menos o verdadeiro: é o resíduo.",
            },
            { from: 10, text: "`abs` tira o sinal: errar para baixo também é errar." },
          ],
          output: "1.011 -2.062\n0.13",
        },
        {
          k: "texto",
          text: "Sem correção o sensor errava até 2,1 kPa; corrigido, erra no máximo 0,13 kPa nesses pontos. Diga sempre esse número, com a unidade, e a faixa em que calibrou: fora dela a reta é palpite. E olhe os resíduos em ordem. Se começam negativos, ficam positivos no meio e voltam a negativos, a relação é curva, e nenhuma reta serve.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Andar junto não é causar",
          text: "O dispositivo reinicia mais nos dias em que o ventilador da sala é usado. O ventilador causa os reinícios? Talvez seja o calor, que liga o ventilador e derruba a placa. A correlação mede só o quanto duas coisas andam juntas, de −1 a 1, e diz onde investigar. Para saber a causa, mude uma coisa só e veja: ligue o ventilador num dia frio.",
        },
      ],
    },
    {
      id: "passou-nos-testes",
      title: "Passou nos testes. E daí?",
      covers: ["estatistica-e-probabilidade-aplicadas--testes-e-ml"],
      blocks: [
        {
          k: "texto",
          text: "Um teste que falha uma vez em cada vinte, sem ninguém mexer em nada, é intermitente. Você muda uma linha, roda cinco vezes e passa. Consertou? Um teste que falha 5% das vezes passa cinco vezes seguidas em 77% das tentativas: `0,95⁵`. Rodar pouco e comemorar é o jeito mais comum de devolver o defeito para a semana que vem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-vezes-sem-falhar",
            title: "Quantas vezes sem falhar?",
            level: "pratica",
            prompt:
              "O teste falhava 1 vez em cada 20. Você só vai aceitar o conserto se a chance de ter sido sorte for menor que 5%. Qual é o menor número de rodadas seguidas sem falha que basta?",
            answer: 59,
            tolerance: 0,
            unit: "rodadas",
            hints: [
              "A chance de passar N vezes por sorte é `0,95^N`. Você quer isso abaixo de 0,05.",
              "O logaritmo tira o N do expoente: `N = log10(0,05) / log10(0,95)`.",
              "Dá 58,4. Com 58 a chance ainda é de 5,1%.",
            ],
            explain:
              'São 59. Existe um atalho para guardar: sem nenhuma falha em N tentativas, a taxa real pode chegar a uns 3/N. Vale para o "nunca deu problema" também. Dez placas testadas sem defeito são compatíveis com uma linha que estraga uma em cada quatro.',
          },
        },
        {
          k: "texto",
          text: "Modelos de aprendizado de máquina se avaliam com a mesma desconfiança. Separe os dados antes: uma parte treina, outra só entra na prova. Modelo que decora o treino e vai mal na prova está sobreajustado. E uma porcentagem de acerto não basta: a matriz de confusão separa os quatro casos. Esta é a do detector do terceiro capítulo.",
        },
        {
          k: "tabela",
          caption: "Matriz de confusão: 1.000 peças, 10 com defeito",
          head: ["O detector", "Peça com defeito", "Peça boa"],
          rows: [
            ["Apitou", "9: defeito pego", "50: alarme falso"],
            ["Ficou quieto", "1: defeito que escapou", "940: acerto silencioso"],
          ],
        },
        {
          k: "texto",
          text: "Leia por linha e por coluna, porque são perguntas diferentes. Na primeira coluna está quanto ele pega: 9 em 10. Na primeira linha está quanto dá para confiar no apito: 9 em 59. O acerto geral, 949 em 1.000, mistura tudo e perde para um detector desligado, que acertaria 990.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-modelo-vai-para-a-linha",
            title: "Qual modelo vai para a linha?",
            level: "pratica",
            prompt:
              "Uma câmera inspeciona peças de freio. A prova teve 1.000 peças, 20 delas defeituosas. Peça barrada passa por uma pessoa, que confere em um minuto. Peça ruim aprovada vai para um carro.\n- Modelo A: aprova todas. Acerta 98,0%.\n- Modelo B: pega 18 das 20 ruins e barra 49 boas. Acerta 94,9%.\n- Modelo C: pega 8 das 20 ruins e barra 5 boas. Acerta 98,3%.\nQual você põe na linha?",
            options: [
              {
                text: "O A, porque acerta 98% e não atrasa ninguém",
                correct: false,
                feedback:
                  "Ele não inspeciona nada. Acerta 98% porque 98% das peças são boas: é a nota de quem responde sempre a mesma coisa.",
              },
              {
                text: "O B, mesmo com o menor acerto",
                correct: true,
                feedback:
                  "Deixa escapar 2 peças ruins, contra 12 do C e 20 do A, e cobra 67 minutos de conferência. O erro caro é o que ele menos comete.",
              },
              {
                text: "O C, que tem o maior acerto e poucos alarmes falsos",
                correct: false,
                feedback:
                  "Doze das vinte peças ruins vão para os carros. O acerto alto vem das boas, que são quase todas.",
              },
              {
                text: "Nenhum: só serve um modelo que acerte 100%",
                correct: false,
                feedback:
                  "Na prova de 1.000 peças, 100% também teria margem de erro. A decisão é qual erro custa menos, e quem confere depois.",
              },
            ],
            hints: [
              "Conte, para cada modelo, quantas peças ruins chegam ao carro.",
              "Que nota teria um modelo que nem olha a peça?",
            ],
            explain:
              "Com 20 defeitos em 1.000, o acerto geral quase só mede as peças boas. Escreva o custo de cada tipo de erro antes de olhar os modelos. E desconfie até do B: 18 em 20 é amostra pequena, e a taxa verdadeira pode ser bem pior que 90%.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "calibre-e-diga-o-erro",
    title: "Calibre e diga o erro que sobrou",
    level: "desafio",
    prompt:
      "Transforme o exemplo do sensor de pressão em três funções que servem para qualquer sensor.\n- `ajustar(leituras, referencias)` devolve o par `(ganho, offset)` da reta que leva da leitura ao valor verdadeiro.\n- `corrigir(leitura, ganho, offset)` devolve o valor corrigido de uma leitura.\n- `pior_erro(leituras, referencias)` ajusta a reta e devolve o maior resíduo, sem sinal. O esqueleto dela já está pronto, mas deixa passar um tipo de erro.\nNão arredonde nada.",
    starter: `import statistics


def ajustar(leituras, referencias):
    # Falta a reta.
    return 1, 0


def corrigir(leitura, ganho, offset):
    return leitura


def pior_erro(leituras, referencias):
    ganho, offset = ajustar(leituras, referencias)
    erros = [corrigir(x, ganho, offset) - r for x, r in zip(leituras, referencias)]
    return max(erros)


print(ajustar([2.1, 11.8, 21.9, 31.7, 41.6], [0, 10, 20, 30, 40]))
print(pior_erro([2.1, 11.8, 21.9, 31.7, 41.6], [0, 10, 20, 30, 40]))
`,
    solution: `import statistics


def ajustar(leituras, referencias):
    reta = statistics.linear_regression(leituras, referencias)
    return reta.slope, reta.intercept


def corrigir(leitura, ganho, offset):
    return ganho * leitura + offset


def pior_erro(leituras, referencias):
    ganho, offset = ajustar(leituras, referencias)
    erros = [corrigir(x, ganho, offset) - r for x, r in zip(leituras, referencias)]
    return max(abs(e) for e in erros)


print(ajustar([2.1, 11.8, 21.9, 31.7, 41.6], [0, 10, 20, 30, 40]))
print(pior_erro([2.1, 11.8, 21.9, 31.7, 41.6], [0, 10, 20, 30, 40]))
`,
    tests: [
      {
        name: "sensor em volts vira graus: ganho 10 e offset −5",
        expr: "[round(n, 4) for n in ajustar([0.5, 1.5, 2.5], [0, 10, 20])]",
        expect: "[10.0, -5.0]",
        hint: "A leitura vem primeiro em `linear_regression`, e a referência depois. Trocadas, a reta sai ao contrário.",
      },
      {
        name: "erro só de offset dá ganho 1",
        expr: "[round(n, 4) for n in ajustar([10, 20, 30], [12, 22, 32])]",
        expect: "[1.0, 2.0]",
      },
      {
        name: "corrigir usa ganho e offset, nessa ordem",
        expr: "round(corrigir(2.0, 10, -5), 4) == 15",
        expect: "True",
        hint: "Primeiro multiplica pelo ganho, depois soma o offset.",
      },
      {
        name: "pontos numa reta perfeita não deixam erro",
        expr: "abs(pior_erro([1, 2, 3, 4], [3, 5, 7, 9])) < 1e-9",
        expect: "True",
      },
      {
        name: "o maior erro conta mesmo quando é para baixo",
        expr: "round(pior_erro([0, 1, 2, 3], [0, -1, -2, -7]), 4)",
        expect: "1.6",
        hint: "Os resíduos aqui são 0,8, −0,4, −1,6 e 1,2. O `max` sozinho escolhe qual?",
      },
      {
        name: "o sensor do exemplo fica com 0,13 de erro",
        expr: "round(pior_erro([2.1, 11.8, 21.9, 31.7, 41.6], [0, 10, 20, 30, 40]), 2)",
        expect: "0.13",
      },
      {
        name: "nenhuma função arredonda: quem mostra é que escolhe as casas",
        expr: "[round(pior_erro([2.1, 11.8, 21.9, 31.7, 41.6], [0, 10, 20, 30, 40]), 5), round(corrigir(1.2345, 2, 0.1), 4)]",
        expect: "[0.13117, 2.569]",
        hint: "Tire o `round` de dentro das funções. Arredondar no meio da conta joga fora informação.",
      },
    ],
    hints: [
      "`ajustar` são duas linhas: a chamada de `linear_regression`, como no exemplo, e o `return` com `slope` e `intercept`.",
      "`corrigir` é a equação da reta, `a·x + b`.",
      "Em `pior_erro`, tire o sinal de cada erro antes de escolher o maior: `max(abs(e) for e in erros)`.",
    ],
    explain:
      "O `max` sem `abs` é um defeito silencioso: a função diria que o sensor erra 1,2 quando ele erra 1,6. No firmware você guarda só o ganho e o offset de cada placa, e corrige com uma multiplicação e uma soma. No relatório vai a frase inteira: calibrado de 0 a 40 kPa, com cinco pontos, erro residual de até 0,13 kPa.",
  },
  recap: [
    "Mediana e percentil resistem a picos raros; a média, não. Investigue o ponto estranho antes de descartar.",
    "Alarme de coisa rara erra mais do que acerta. Conte casos em vez de multiplicar porcentagens.",
    "A média corta o ruído com a raiz de N e não toca no erro fixo. Esse sai com calibração.",
    "Antes de comemorar uma diferença, pergunte com que frequência o acaso faria igual.",
    "Zero falhas em N tentativas ainda permite uma taxa perto de 3/N.",
    "Calibração vem com três dados: ganho e offset, faixa e o erro que sobrou.",
  ],
};
