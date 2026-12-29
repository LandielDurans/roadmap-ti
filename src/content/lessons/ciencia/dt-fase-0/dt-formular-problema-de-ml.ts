import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-formular-problema-de-ml",
  opening:
    "Um protótipo de previsão de geada da Rede Serra Clara atingiu 96% de acerto nos testes internos, mas falhou na primeira madrugada fria em produção. Ao abrir o código, a equipe descobriu dois defeitos de formulação: uma coluna de entrada só chegava às 6h da manhã seguinte, e o alerta era disparado com apenas 15 minutos de antecedência, tarde demais para acionar os aquecedores nos talhões.",
  goal: "No fim você traduz um pedido operacional em alvo mensurável, unidade de previsão e horizonte com antecedência, identifica colunas com vazamento temporal, calcula custo assimétrico de erros e escreve em Python puro filtros de disponibilidade e uma regra heurística avaliada contra o alvo real.",
  chapters: [
    {
      id: "alvo-observavel-e-proxy",
      title: "Do objetivo de negócio ao alvo observável",
      covers: ["dt-formular-problema-de-ml--variavel-alvo-e-proxy"],
      blocks: [
        {
          k: "texto",
          text: "Pedidos reais chegam em linguagem ampla: reduzir perdas de safra, proteger os pomares ou melhorar a eficiência da irrigação. Um algoritmo supervisionado não consegue otimizar uma frase vaga; ele precisa de uma variável alvo (label) numérica ou categórica, observável e auditável em cada registro histórico.",
        },
        {
          k: "texto",
          text: "Na Rede Serra Clara, o objetivo ideal é evitar danos aos frutos por congelamento. Medir o dano exato em cada ramo na manhã seguinte é caro e lento, pois o laudo agronômico só sai dias depois. Por isso, a equipe define um alvo observável direto nos sensores: `geada = 1` se a temperatura mínima registrada na madrugada seguinte for menor ou igual a `2.0` graus Celsius, e `0` caso contrário. Esse alvo substituto é chamado de proxy. Além de estar disponível logo pela manhã para avaliar o modelo sem esperar semanas, ele segue a mesma régua física em todos os talhões.",
        },
        {
          k: "comparacao",
          left: {
            title: "Proxy desalinhado",
            verdict: "evite",
            text: "Usar como alvo 'o produtor ligou o aquecedor naquela noite'. O modelo aprende o hábito antigo da equipe (incluindo alarmes falsos e esquecimentos), e não o risco físico de geada.",
          },
          right: {
            title: "Alvo físico auditável",
            verdict: "prefira",
            text: "Usar `min_temp_madrugada <= 2.0` medido pelo sensor calibrado do talhão. O evento é objetivo, independe de quem estava no plantão e pode ser conferido na manhã seguinte.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Todo proxy tem uma margem de desalinhamento",
          text: "Temperatura abaixo de 2 graus perto do solo indica alto risco, mas o dano real depende também da fase de floração e da duração do frio. Documente explicitamente a diferença entre o objetivo ideal e o proxy escolhido para revisá-lo ao final da safra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt02-proxy-desalinhado",
            title: "O perigo de treinar no histórico de ações antigas",
            level: "aquecimento",
            prompt:
              "Uma equipe propõe usar como variável alvo do modelo de geada a coluna `aquecedor_acionado` (1 se o operador ligou naquela noite, 0 se não ligou), já que ela está pronta no sistema. Qual é o principal problema desse proxy?",
            options: [
              {
                text: "O modelo passa a imitar erros e atrasos dos operadores em vez de prever o evento físico de frio.",
                correct: true,
                feedback:
                  "Exato. Se um operador esqueceu de ligar em uma noite de geada severa, o modelo aprende que aquela noite era segura e repete a falha.",
              },
              {
                text: "Variáveis binárias com valores 0 e 1 não podem ser usadas como alvo em problemas de classificação.",
                correct: false,
                feedback:
                  "Alvos binários 0 e 1 são o formato padrão da classificação binária. O problema aqui não é o formato, mas o significado desalinhado do rótulo.",
              },
              {
                text: "O sensor de temperatura deixaria de gravar dados históricos se o alvo fosse baseado em acionamento.",
                correct: false,
                feedback:
                  "O sensor continua gravando normalmente; o defeito é conceitual, pois o rótulo mede a reação humana e não o fenômeno climático.",
              },
              {
                text: "Usar ações passadas como alvo impede a divisão entre treino e validação em Python.",
                correct: false,
                feedback:
                  "A divisão funciona normalmente no código, mas o modelo validará se consegue imitar o operador antigo, e não se protege o pomar.",
              },
            ],
            hints: [
              "Pense no que acontece quando houve geada de verdade, mas ninguém percebeu a tempo de ligar o aquecedor.",
            ],
            explain:
              "Treinar sobre decisões humanas passadas cristaliza os erros antigos. Sempre que existir medição física confiável do evento de interesse, prefira o fenômeno real como alvo.",
          },
        },
      ],
    },
    {
      id: "unidade-e-horizonte",
      title: "Unidade de previsão e horizonte de ação",
      covers: [
        "dt-formular-problema-de-ml--unidade-de-previsao",
        "dt-formular-problema-de-ml--horizonte-e-antecedencia",
      ],
      blocks: [
        {
          k: "texto",
          text: "A unidade de previsão (ou grão do exemplo) responde o que representa exatamente uma linha da sua tabela de modelagem. Se a cooperativa decide ligar ou não os aquecedores separadamente em cada talhão no fim da tarde, a unidade natural é `(talhao_id, data)` avaliada às 18h. Prever a média mensal da cooperativa inteira não serve para acionar o aquecedor do talhão `T-04` hoje à noite.",
        },
        {
          k: "texto",
          text: "Junto com a unidade, você define o horizonte de previsão e o tempo de reação da operação. Mobilizar a equipe de campo e aquecer os talhões leva cerca de 2 horas. Um modelo que só dispara alerta às 3h45 para uma geada às 4h00 pode ter métricas ótimas no papel, mas utilidade zero no campo. O instante de corte (quando o modelo roda) precisa anteceder o evento com folga suficiente para a ação acontecer.",
        },
        {
          k: "texto",
          text: "A escolha do grão também define o tamanho real da sua base de treino. Com 20 talhões medidos durante 90 noites de inverno, a unidade `(talhao_id, data)` gera 1.800 exemplos por safra. Se você agregasse tudo para a média da cooperativa inteira, restariam apenas 90 linhas e o modelo perderia a diferença de microclima entre o fundo do vale e o topo da serra.",
        },
        {
          k: "diagrama",
          caption: "Linha do tempo da decisão de geada na Rede Serra Clara",
          diagram: {
            type: "linha-do-tempo",
            events: [
              {
                label: "Até 18h00",
                text: "Leituras de sensores permitidas como entrada do modelo",
              },
              { label: "18h00", text: "Instante de corte: modelo gera a previsão por talhão" },
              {
                label: "18h00 a 20h00",
                text: "Janela de reação: equipe posiciona e liga aquecedores",
              },
              {
                label: "00h00 a 06h00",
                text: "Horizonte do alvo: temperatura mínima da madrugada",
              },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt02-grao-e-acao",
            title: "Ligue cada decisão operacional à unidade certa",
            level: "aquecimento",
            prompt:
              "Na Rede Serra Clara, cada decisão pede um grão diferente na tabela de modelagem. Associe cada ação à unidade de previsão compatível.",
            pairs: [
              {
                left: "Acionar aquecedores térmicos na noite seguinte em áreas específicas",
                right: "Um talhão por dia às 18h",
              },
              {
                left: "Contratar caminhões refrigerados para escoar a colheita do mês",
                right: "Uma cooperativa por semana",
              },
              {
                left: "Enviar técnico para recalibrar equipamento que travou na leitura",
                right: "Um sensor por hora",
              },
              {
                left: "Separar caixas com maior risco de amadurecimento rápido no galpão",
                right: "Um lote colhido por despacho",
              },
            ],
            hints: [
              "Olhe para quem sofre a ação (talhão, sensor, lote ou cooperativa inteira) e com que frequência ela é decidida.",
              "Manutenção de aparelho travado acontece por equipamento e em ritmo horário.",
            ],
            explain:
              "Quando a unidade de previsão coincide com a unidade da ação, o escore do modelo vira decisão direta sem precisar inventar rateios manuais depois.",
          },
        },
      ],
    },
    {
      id: "entradas-e-vazamento-temporal",
      title: "Disponibilidade das entradas no instante da inferência",
      covers: ["dt-formular-problema-de-ml--disponibilidade-das-entradas"],
      blocks: [
        {
          k: "texto",
          text: "No banco histórico, passado e futuro moram lado a lado na mesma tabela. Um registro de 14 de julho já contém a temperatura às 18h, a umidade às 18h, a temperatura mínima da madrugada e até o laudo de perda preenchido três dias depois. Se você alimentar o modelo com qualquer coluna que só fica pronta depois das 18h, comete vazamento temporal (data leakage): o desempenho no treino parece extraordinário, mas o modelo quebra assim que roda às 18h de um dia real.",
        },
        {
          k: "texto",
          text: "Antes de escrever uma linha de modelagem, faça uma auditoria de relógio para cada coluna candidata: quando esse dado nasce, quanto tempo demora para chegar à tabela e se ele pode ser alterado retroativamente. Colunas que chegam às 18h15 ou dependem do fechamento do dia inteiro ficam proibidas para uma inferência marcada para as 18h00. Mesmo uma variável aparentemente inofensiva, como uma etiqueta de 'dia com manutenção no sensor' preenchida na manhã seguinte, contamina o treino se for misturada às leituras das 18h.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt02-achar-vazamento-colunas",
            title: "Ache as colunas proibidas às 18h",
            level: "pratica",
            prompt:
              "O modelo de geada da Rede Serra Clara roda todos os dias às 18h00. Leia o catálogo de colunas candidatas abaixo e marque as duas linhas que causam vazamento temporal por não estarem disponíveis no instante da previsão.",
            lang: "texto",
            code: `temp_18h: temperatura registrada pelo sensor as 17h55
umidade_18h: umidade relativa registrada as 17h55
queda_temp_3h: diferenca entre temperatura das 15h e das 18h
temp_media_dia_completo: media das 24 leituras horarias daquela data
altitude_talhao: altitude fixa do talhao em metros
laudo_dano_geada: nota de perda preenchida pelo agronomo no dia seguinte`,
            lines: [4, 6],
            hints: [
              "O corte da previsão acontece às 18h00. Alguma coluna usa medições posteriores às 18h00?",
              "Verifique quais campos dependem das horas finais do dia ou de uma vistoria feita no dia seguinte.",
            ],
            explain:
              "A média das 24 horas do dia (linha 4) inclui leituras entre 19h e 23h, que ainda não ocorreram às 18h. O laudo do agrônomo (linha 6) só nasce depois da geada. Ambas vazam o futuro e devem sair da matriz de entrada.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt02-py-filtrar-entradas",
            title: "Filtre as colunas disponíveis até o corte",
            level: "pratica",
            prompt:
              "Complete `colunas_disponiveis(candidatas, hora_corte)` em Python puro.\nEla recebe uma lista de dicionários no formato `{'nome': str, 'hora_disponivel': int | None}` e um inteiro `hora_corte` (de 0 a 23):\n- Ignore colunas com `hora_disponivel` igual a `None` ou fora do intervalo `0` a `23`.\n- Mantenha apenas as colunas com `hora_disponivel <= hora_corte`.\n- Devolva a lista com os nomes (`nome`) ordenados por `hora_disponivel` crescente e, em empate, pelo `nome` em ordem alfabética crescente.",
            starter: `def colunas_disponiveis(candidatas, hora_corte):
    permitidas = []
    for c in candidatas:
        if c["hora_disponivel"] < hora_corte:
            permitidas.append(c["nome"])
    return permitidas


print(colunas_disponiveis([{"nome": "temp_18h", "hora_disponivel": 18}], 18))
`,
            solution: `def colunas_disponiveis(candidatas, hora_corte):
    validas = []
    for c in candidatas:
        hora = c.get("hora_disponivel")
        if hora is None or hora < 0 or hora > 23:
            continue
        if hora <= hora_corte:
            validas.append((hora, c["nome"]))
    validas.sort(key=lambda item: (item[0], item[1]))
    return [nome for _, nome in validas]


print(colunas_disponiveis([{"nome": "temp_18h", "hora_disponivel": 18}], 18))
`,
            tests: [
              {
                name: "inclui coluna disponível exatamente na hora de corte e exclui posteriores",
                hint: "Use `<= hora_corte` para aceitar colunas prontas no instante exato do corte.",
                expr: `colunas_disponiveis([
                  {"nome": "temp_18h", "hora_disponivel": 18},
                  {"nome": "media_24h", "hora_disponivel": 23},
                  {"nome": "altitude", "hora_disponivel": 0},
                ], 18)`,
                expect: "['altitude', 'temp_18h']",
              },
              {
                name: "desempata por nome alfabético quando a hora é igual",
                hint: "Ordene pelo par `(hora, nome)`.",
                expr: `colunas_disponiveis([
                  {"nome": "vento_17h", "hora_disponivel": 17},
                  {"nome": "chuva_17h", "hora_disponivel": 17},
                  {"nome": "umidade_15h", "hora_disponivel": 15},
                ], 18)`,
                expect: "['umidade_15h', 'chuva_17h', 'vento_17h']",
              },
              {
                name: "ignora hora None ou fora de 0..23 sem erro",
                hint: "Verifique `hora is None or hora < 0 or hora > 23` antes de comparar.",
                expr: `colunas_disponiveis([
                  {"nome": "sem_horario", "hora_disponivel": None},
                  {"nome": "hora_negativa", "hora_disponivel": -1},
                  {"nome": "hora_25", "hora_disponivel": 25},
                  {"nome": "temp_16h", "hora_disponivel": 16},
                ], 18)`,
                expect: "['temp_16h']",
              },
              {
                name: "lista vazia devolve lista vazia",
                expr: "colunas_disponiveis([], 18)",
                expect: "[]",
              },
            ],
            hints: [
              "Cheque `hora is None` primeiro, pois `None < 0` lança `TypeError` em Python.",
              "Aceite `hora == 0` (por exemplo atributos estáticos já disponíveis o dia inteiro).",
              "Guarde `(hora, nome)` em uma lista, ordene com `sort()` e devolva só os nomes.",
            ],
            explain:
              "Automatizar a conferência de disponibilidade por carimbo de hora evita que uma coluna nova adicionada meses depois introduza vazamento temporal silencioso no pipeline de treino.",
          },
        },
      ],
    },
    {
      id: "escolher-tipo-de-tarefa",
      title: "Regressão, classificação, ranqueamento ou anomalia",
      covers: ["dt-formular-problema-de-ml--tipo-de-tarefa-de-ml"],
      blocks: [
        {
          k: "texto",
          text: "O mesmo fenômeno físico pode ser formulado de mais de um jeito matemático. A escolha depende diretamente da ação que o sistema precisa tomar e da qualidade do rótulo disponível.",
        },
        {
          k: "tabela",
          caption: "Formulações matemáticas comuns na Rede Serra Clara",
          head: ["Tarefa", "Saída do modelo", "Quando escolher"],
          rows: [
            [
              "Regressão",
              "Número contínuo (ex.: temperatura mínima prevista em graus Celsius)",
              "Quando a magnitude exata muda o planejamento (quantos quilos colher ou quanto combustível reservar).",
            ],
            [
              "Classificação binária",
              "Probabilidade ou classe 0/1 (ex.: chance de geada <= 2 graus)",
              "Quando a ação é liga/desliga e o limiar de decisão depende do custo de erro.",
            ],
            [
              "Ranqueamento",
              "Ordem de prioridade entre talhões",
              "Quando o recurso é limitado (ex.: só há equipe para visitar 4 de 20 talhões na noite).",
            ],
            [
              "Detecção de anomalias",
              "Escore de comportamento incomum sem rótulo prévio",
              "Quando falhas de sensor são raras, variadas e raramente rotuladas no histórico.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Muitas vezes a formulação mais simples abre caminho mais rápido. Se a cooperativa precisa apenas decidir entre ligar ou não ligar aquecedores, prever a temperatura exata até a segunda casa decimal pode exigir mais trabalho do que estimar a probabilidade de cruzar o limiar crítico. Por outro lado, se a equipe quer ajustar a potência do aquecedor conforme o frio previsto, a regressão entrega a informação necessária. Já quando existe limite rígido de equipe (por exemplo, só há operadores para proteger 5 dos 20 talhões na mesma noite), ranquear os talhões por risco esperado atende melhor do que uma classificação isolada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt02-tipo-de-tarefa",
            title: "Qual formulação combina com a operação?",
            level: "aquecimento",
            prompt:
              "A cooperativa precisa estimar com 10 dias de antecedência quantas toneladas de maçã cada pomar entregará na semana seguinte, para dimensionar caixas plásticas e espaço em câmara fria. Qual tipo de tarefa de ML representa diretamente essa necessidade?",
            options: [
              {
                text: "Regressão, pois a decisão depende de prever uma quantidade numérica contínua de toneladas.",
                correct: true,
                feedback:
                  "Correto. Dimensionar caixas e volume de câmara fria exige estimar um número contínuo (toneladas), o que define uma tarefa de regressão.",
              },
              {
                text: "Detecção de anomalias, pois cada safra anual tem comportamento imprevisível e sem histórico.",
                correct: false,
                feedback:
                  "A cooperativa tem histórico de entregas por semana e precisa prever um volume numérico, não sinalizar eventos raros sem rótulo.",
              },
              {
                text: "Classificação binária, respondendo apenas se haverá ou não alguma colheita no pomar.",
                correct: false,
                feedback:
                  "Saber apenas sim ou não deixa a logística sem saber se precisa de 5 ou 80 toneladas de espaço refrigerado.",
              },
              {
                text: "Agrupamento não supervisionado, separando os pomares em cores sem usar o histórico de colheita.",
                correct: false,
                feedback:
                  "Agrupamento descobre grupos semelhantes sem alvo, mas não produz uma previsão direta de toneladas para dimensionar a câmara fria.",
              },
            ],
            hints: [
              "Observe o que a equipe de logística precisa saber: uma categoria sim/não, uma ordem ou uma quantidade numérica?",
            ],
            explain:
              "A saída do modelo deve encaixar na decisão sem gambiarras. Quando a operação planeja capacidade em toneladas ou litros, regressão (com margem de erro) é a formulação natural.",
          },
        },
      ],
    },
    {
      id: "metrica-e-custo-assimetrico",
      title: "Métrica de avaliação e custo assimétrico",
      covers: ["dt-formular-problema-de-ml--metrica-offline-e-custo"],
      blocks: [
        {
          k: "texto",
          text: "No alerta de geada, nem todo erro pesa igual. Um falso positivo (FP) acontece quando o sistema dispara alerta e a geada não ocorre: a equipe gastou combustível e horas extras sem necessidade. Um falso negativo (FN) acontece quando o sistema fica em silêncio e a geada atinge o pomar: parte da safra se perde. Na Rede Serra Clara, um FN costuma custar várias vezes mais do que um FP.",
        },
        {
          k: "texto",
          text: "Avaliar um modelo apenas pela porcentagem geral de acertos trata FP e FN como se tivessem o mesmo peso. Quando o custo é assimétrico, você calcula o custo total dos erros ponderando cada tipo pelo seu impacto real: `custo_total = fp * custo_fp + fn * custo_fn`. Dois modelos com o mesmo número total de erros podem ter impactos completamente diferentes no caixa da cooperativa. Alinhar a métrica offline ao custo operacional desde a formulação garante que a seleção de regras e modelos futuros empurre o sistema na direção certa.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Comparando dois modelos pelo custo assimétrico",
          code: `custo_fp = 120
custo_fn = 1000

modelo_a = 4 * custo_fp + 1 * custo_fn
modelo_b = 1 * custo_fp + 3 * custo_fn
print(f"Modelo A: {modelo_a} | Modelo B: {modelo_b}")`,
          notes: [
            {
              from: 4,
              text: "O modelo A cometeu 5 erros no total (4 FP e 1 FN), mas custou 1.480 unidades.",
            },
            {
              from: 5,
              text: "O modelo B cometeu menos erros (4 no total), mas seus 3 FN elevaram o custo para 3.120.",
            },
          ],
          output: "Modelo A: 1480 | Modelo B: 3120",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt02-custo-erros-noite",
            title: "Calcule o custo total da regra no inverno",
            level: "pratica",
            prompt:
              "Durante um mês de validação, uma regra de alerta na Rede Serra Clara gerou 6 falsos positivos (cada um custa 100 unidades operacionais) e 2 falsos negativos (cada um custa 900 unidades operacionais). Verdadeiros positivos e verdadeiros negativos não entram como custo de erro nesta conta. Qual foi o custo total de erros no mês?",
            answer: 2400,
            tolerance: 0.1,
            unit: "unidades",
            hints: [
              "Multiplique os falsos positivos por 100 e os falsos negativos por 900.",
              "Some os dois resultados: `6 * 100 + 2 * 900`.",
            ],
            explain:
              "Mesmo tendo três vezes mais falsos positivos do que falsos negativos, os 2 falsos negativos responderam por 1.800 das 2.400 unidades de custo. Medir o custo assimétrico evita escolher o modelo errado olhando apenas para o total de erros.",
          },
        },
      ],
    },
    {
      id: "quando-regra-vence-ml",
      title: "Quando não usar ML e o contrato da linha de base",
      covers: [
        "dt-formular-problema-de-ml--quando-nao-usar-ml",
        "dt-formular-problema-de-ml--linha-de-base-como-contrato",
      ],
      blocks: [
        {
          k: "texto",
          text: "Aprendizado de máquina (ML, Machine Learning) traz custos permanentes: coletar rótulos, monitorar degradação, retreinar e explicar decisões para quem opera. Antes de aprovar um modelo, vale checar quatro situações em que uma regra determinística vence ML com folga:",
        },
        {
          k: "lista",
          items: [
            "Poucos exemplos rotulados: com 15 ou 20 noites registradas no histórico, algoritmos flexíveis memorizam ruído em vez de aprender padrões estáveis.",
            "Regra física ou contratual já conhecida: se o manual do equipamento exige desligar a bomba quando a pressão passa de um limite fixo, um `if` transparente resolve sem erro probabilístico.",
            "Custo de erro catastrófico sem supervisão humana: onde uma falha isolada compromete segurança, regras verificáveis ou revisão obrigatória vêm antes de automação estatística.",
            "Heurística simples já bate a meta: se uma regra de duas linhas baseada em temperatura às 18h e umidade atinge o nível de proteção desejado, a complexidade extra de ML não se paga.",
          ],
        },
        {
          k: "pense",
          question:
            "Uma regra heurística (`temp_18h <= 6.0`) acerta 88% das geadas com custo de erro de 2.400 unidades. Um modelo complexo reduz o custo para 2.350 unidades, mas exige manter três novos sensores e retreino semanal. Vale subir o modelo agora?",
          answer:
            "Provavelmente não. Um ganho de apenas 50 unidades pode ficar dentro da margem de variação aleatória da amostra e dificilmente cobre o custo operacional de manter sensores extras e pipelines de retreino.",
        },
        {
          k: "texto",
          text: "Por isso, a formulação termina com um contrato de linha de base: nenhum modelo entra em operação sem superar, na mesma fatia de validação e por margem relevante, tanto uma linha de base trivial quanto a regra heurística atual da equipe. Esse contrato mantém o foco em valor real em vez de sofisticação pela sofisticação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt02-quando-evitar-ml",
            title: "Quando uma regra simples é a melhor engenharia",
            level: "pratica",
            prompt:
              "A cooperativa abriu uma nova estufa experimental há duas semanas e tem apenas 14 noites medidas. O gerente quer treinar um modelo de ML imediatamente para controlar a ventilação. Qual recomendação é mais sólida?",
            options: [
              {
                text: "Começar com uma regra simples de limiar enquanto acumula histórico rotulado para validar ML depois.",
                correct: true,
                feedback:
                  "Exato. Com 14 noites não há amostra suficiente para treinar e validar um modelo com segurança. Uma regra transparente opera hoje e gera dados limpos para o futuro.",
              },
              {
                text: "Duplicar as 14 noites dez vezes no arquivo CSV para alcançar 140 exemplos e treinar o modelo hoje.",
                correct: false,
                feedback:
                  "Duplicar as mesmas linhas não cria informação nova sobre o clima; apenas engana a validação e mascara sobreajuste.",
              },
              {
                text: "Usar um modelo profundo com centenas de variáveis para compensar o pequeno número de noites.",
                correct: false,
                feedback:
                  "Aumentar a complexidade com poucos exemplos piora o sobreajuste: o modelo decora as 14 noites e falha na décima quinta.",
              },
              {
                text: "Desistir de coletar dados da estufa, pois ML só funciona quando existe mais de uma década de registros.",
                correct: false,
                feedback:
                  "Não é preciso uma década, mas é indispensável acumular diversidade suficiente de condições climáticas antes de trocar uma regra clara por ML.",
              },
            ],
            hints: [
              "Avalie se 14 noites representam a variação real do clima ao longo das estações.",
            ],
            explain:
              "Começar por uma regra simples não atrasa o projeto de ML; pelo contrário, coloca a operação para rodar rápido e cria o registro disciplinado de dados que permitirá treinar um modelo honesto no futuro.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "dt02-ordem-formulacao",
            title: "Monte a ficha de formulação na ordem lógica",
            level: "pratica",
            prompt:
              "Ordene os passos para fechar a especificação técnica de um problema preditivo antes de iniciar qualquer treinamento.",
            items: [
              "Definir a decisão operacional, a unidade de previsão e o horizonte de antecedência",
              "Especificar a variável alvo observável e mapear limites do proxy escolhido",
              "Auditar quais entradas estão disponíveis antes do instante de corte",
              "Escolher a formulação matemática e a métrica ponderada pelo custo dos erros",
              "Estabelecer a regra heurística mínima que o futuro modelo precisará superar",
            ],
            hints: [
              "Sem saber a ação, o grão e o horário de corte, você não consegue auditar quais colunas chegam a tempo.",
              "A régua mínima de aprovação fecha o contrato antes de testar algoritmos.",
            ],
            explain:
              "Cada etapa trava a seguinte: a ação define o grão e o corte, o corte filtra as entradas permitidas, e o custo do erro define a métrica que a linha de base vai inaugurar.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt02-py-avaliar-regra-geada",
    title: "Avalie a regra heurística contra o alvo de geada",
    level: "desafio",
    prompt:
      "Antes de treinar qualquer modelo, você precisa medir a regra heurística atual da Rede Serra Clara.\nComplete `avaliar_regra_geada(noites, limiar_temp)` em Python puro.\nCada item de `noites` é um dicionário `{'temp_18h': float | None, 'min_temp_madrugada': float | None}`:\n- Ignore qualquer noite em que `temp_18h` ou `min_temp_madrugada` seja `None`.\n- O alvo real é geada (`True`) quando `min_temp_madrugada <= 2.0`.\n- A regra dispara alerta (`True`) quando `temp_18h <= limiar_temp`.\n- Devolva um dicionário `{'vp': int, 'fp': int, 'fn': int, 'vn': int}` com as contagens de verdadeiros positivos, falsos positivos, falsos negativos e verdadeiros negativos.",
    starter: `def avaliar_regra_geada(noites, limiar_temp):
    contagem = {"vp": 0, "fp": 0, "fn": 0, "vn": 0}
    for n in noites:
        real = n["min_temp_madrugada"] < 2.0
        alerta = n["temp_18h"] < limiar_temp
        if real and alerta:
            contagem["vp"] += 1
    return contagem


amostra = [
    {"temp_18h": 5.0, "min_temp_madrugada": 1.0},
    {"temp_18h": 9.0, "min_temp_madrugada": 5.0},
]
print(avaliar_regra_geada(amostra, 6.0))
`,
    solution: `def avaliar_regra_geada(noites, limiar_temp):
    contagem = {"vp": 0, "fp": 0, "fn": 0, "vn": 0}
    for n in noites:
        t18 = n.get("temp_18h")
        tmin = n.get("min_temp_madrugada")
        if t18 is None or tmin is None:
            continue
        real = tmin <= 2.0
        alerta = t18 <= limiar_temp
        if real and alerta:
            contagem["vp"] += 1
        elif not real and alerta:
            contagem["fp"] += 1
        elif real and not alerta:
            contagem["fn"] += 1
        else:
            contagem["vn"] += 1
    return contagem


amostra = [
    {"temp_18h": 5.0, "min_temp_madrugada": 1.0},
    {"temp_18h": 9.0, "min_temp_madrugada": 5.0},
]
print(avaliar_regra_geada(amostra, 6.0))
`,
    tests: [
      {
        name: "classifica corretamente vp, fp, fn e vn",
        hint: "Confira os quatro casos da matriz: alerta+real (vp), alerta+sem geada (fp), silêncio+real (fn) e silêncio+sem geada (vn).",
        expr: `dict(avaliar_regra_geada([
          {"temp_18h": 4.5, "min_temp_madrugada": 0.5},
          {"temp_18h": 5.5, "min_temp_madrugada": 4.0},
          {"temp_18h": 8.0, "min_temp_madrugada": 1.5},
          {"temp_18h": 11.0, "min_temp_madrugada": 6.0},
        ], 6.0))`,
        expect: "{'vp': 1, 'fp': 1, 'fn': 1, 'vn': 1}",
      },
      {
        name: "trata os limites exatos 2.0 e limiar_temp com <= e aceita 0.0",
        hint: "Tanto o alvo (`<= 2.0`) quanto a regra (`<= limiar_temp`) incluem a igualdade, e `0.0` é temperatura válida.",
        expr: `dict(avaliar_regra_geada([
          {"temp_18h": 6.0, "min_temp_madrugada": 2.0},
          {"temp_18h": 0.0, "min_temp_madrugada": 0.0},
        ], 6.0))`,
        expect: "{'vp': 2, 'fp': 0, 'fn': 0, 'vn': 0}",
      },
      {
        name: "ignora noites com temp_18h ou min_temp_madrugada igual a None",
        hint: "Use `is None`, nunca `if not t18`, pois 0.0 graus é uma leitura válida.",
        expr: `dict(avaliar_regra_geada([
          {"temp_18h": None, "min_temp_madrugada": 1.0},
          {"temp_18h": 5.0, "min_temp_madrugada": None},
          {"temp_18h": 5.0, "min_temp_madrugada": 3.5},
        ], 6.0))`,
        expect: "{'vp': 0, 'fp': 1, 'fn': 0, 'vn': 0}",
      },
      {
        name: "lista vazia devolve todas as contagens zeradas",
        expr: "dict(avaliar_regra_geada([], 6.0))",
        expect: "{'vp': 0, 'fp': 0, 'fn': 0, 'vn': 0}",
      },
    ],
    hints: [
      "Valide `t18 is None or tmin is None` antes de comparar números.",
      "Use `<= 2.0` para o alvo real e `<= limiar_temp` para o alerta.",
      "Cubra os quatro ramos (`vp`, `fp`, `fn`, `vn`) com `if / elif / else`.",
    ],
    explain:
      "Com essa função curta em Python puro, você mede a regra atual da cooperativa sem depender de nenhuma biblioteca. Quando um modelo futuro entrar em cena, ele terá de superar essa contagem ponderada pelo custo real dos erros.",
  },
  recap: [
    "O alvo (label) precisa ser observável e auditável; proxies baseados em ações humanas antigas repetem erros do passado.",
    "Unidade de previsão e horizonte de antecedência precisam espelhar exatamente como e quando a operação age.",
    "Toda variável de entrada deve estar disponível antes do instante de corte para evitar vazamento temporal.",
    "Custos assimétricos exigem ponderar falsos positivos e falsos negativos em vez de olhar só para acertos totais.",
    "Regra heurística transparente vence ML quando há poucos dados, regra física clara ou ganho marginal irrelevante.",
  ],
};
