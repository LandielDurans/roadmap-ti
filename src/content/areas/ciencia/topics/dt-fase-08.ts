import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_08: Topic[] = [
  defineTopic("dt-anatomia-e-decomposicao-temporal", {
    summary:
      "Dissecar séries temporais em tendência, múltiplas sazonalidades, ciclos e ruído usando decomposição STL e leitura formal de autocorrelação (ACF e PACF) antes de ajustar modelos.",
    why: "Ajustar modelos de previsão sem entender a estrutura temporal faz o algoritmo confundir variação diária com tendência ou ignorar duas sazonalidades sobrepostas (como ciclo diurno e anual nas estações da Rede Serra Clara). Decomposição e autocorrelação revelam que sinais existem e qual família de modelos faz sentido testar.",
    subtopics: [
      {
        id: "dt-anatomia-e-decomposicao-temporal--componentes-estruturais",
        text: "Componentes de uma série temporal: tendência (direção de longo prazo), sazonalidade (período fixo conhecido, como 24h ou 365 dias), ciclo (flutuação sem período fixo) e resíduo irregular",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--aditiva-vs-multiplicativa",
        text: "Estrutura aditiva (`Y = T + S + R`) versus multiplicativa (`Y = T * S * R`): identificar quando a amplitude sazonal cresce junto com o nível da série e quando aplicar logaritmo ou Box-Cox antes de decompor",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--decomposicao-stl",
        text: "Decomposição STL (Seasonal and Trend decomposition using Loess) no statsmodels: vantagens sobre a decomposição clássica por médias móveis (lida com sazonalidade que evolui no tempo, controla suavidade e é robusta a outliers com `robust=True`)",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--multiplas-sazonalidades",
        text: "Múltiplas sazonalidades em séries de alta frequência (horária ou diária): separar ciclo diurno, semanal e anual com MSTL (`MSTL` no statsmodels) em vez de forçar um único período",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--acf-e-pacf",
        text: "Função de autocorrelação (ACF) e autocorrelação parcial (PACF): medir dependência linear direta e indireta entre defasagens (lags), ler bandas de significância e reconhecer assinaturas de tendência e sazonalidade",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--ruido-branco-e-ljung-box",
        text: "Ruído branco e teste de Ljung-Box (`acorr_ljungbox`): verificar se os resíduos de uma decomposição ou de um modelo ainda carregam autocorrelação aproveitável ou se sobrou apenas ruído imprevisível",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--grade-temporal-e-lacunas",
        text: "Higiene da grade temporal em pandas: garantir índice monotônico com frequência explícita (`asfreq`), distinguir falta de medição de valor zero, lidar com horário de verão/UTC e evitar interpolação que usa o futuro no treino",
      },
      {
        id: "dt-anatomia-e-decomposicao-temporal--quebras-estruturais-e-outliers",
        text: "Quebras estruturais (troca de sensor ou recalibração na Rede Serra Clara) e anomalias pontuais: como um único pico ou degrau não tratado distorce a ACF e engana a estimativa de tendência",
      },
    ],
    tools: [
      "statsmodels (`STL`, `MSTL`, `plot_acf`, `plot_pacf`, `acorr_ljungbox`)",
      "pandas (`DatetimeIndex`, `asfreq`, `resample`, gráficos de sub-séries sazonais)",
      "Matplotlib e Seaborn para painéis de decomposição e correlogramas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "statsmodels: Seasonal-Trend decomposition using LOESS (STL)",
        url: "https://www.statsmodels.org/stable/examples/notebooks/generated/stl_decomposition.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title:
          "NIST/SEMATECH Engineering Statistics Handbook: Introduction to Time Series Analysis",
        url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc4.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: Time Series Analysis (STL, MSTL, ACF, PACF e Ljung-Box)",
        url: "https://www.statsmodels.org/stable/tsa.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas User Guide: Time series / date functionality",
        url: "https://pandas.pydata.org/docs/user_guide/timeseries.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a leitura combinada de decomposição STL e correlogramas (ACF/PACF) e listar checagens de fuso horário e lacunas antes da modelagem. Confirme sempre os picos nos lags diretamente nos gráficos gerados pelos dados.",
      prompt:
        "Ajude a interpretar o diagnóstico exploratório da série temporal abaixo antes de escolher um modelo de previsão.\n\nSérie: [ex.: evapotranspiração horária ou consumo hídrico diário em um talhão da Rede Serra Clara; sem dados pessoais].\nFrequência e extensão: [ex.: 3 anos de leituras diárias, lacunas de 1,2%].\nAchados da decomposição STL e ACF/PACF:\n[descreva comportamento da tendência, amplitude sazonal, picos na ACF/PACF e p-valor de Ljung-Box nos resíduos]\n\nTarefa:\n1. Diga se a série pede decomposição aditiva, multiplicativa (com log) ou múltiplas sazonalidades (MSTL).\n2. Interprete o que os lags significativos na ACF/PACF sugerem sobre memória da série.\n3. Liste três checagens de higiene de calendário/lacunas que evitam vazamento antes de avançar para a validação.\n\nRegras:\n- Não pule direto para ARIMA ou LightGBM sem comentar a qualidade dos resíduos da decomposição.\n- Sinalize se o tamanho do histórico for curto demais para estimar sazonalidade anual.",
    },
    challenge:
      "Gere uma série horária de 60 dias simulando demanda térmica da Rede Serra Clara com tendência leve, sazonalidade diurna (24h), sazonalidade semanal (168h), 3 picos espúrios de sensor e 12 horas faltantes. Normalize a grade temporal com `asfreq('h')`, aplique `MSTL(periods=(24, 168), stl_kwargs={'robust': True})`, plote ACF e PACF dos resíduos e rode `acorr_ljungbox`. Entregue os gráficos e uma nota comparando o que quebra quando `robust=False` é usado na presença dos picos.",
    mastery: [
      "Distingue estrutura aditiva de multiplicativa e aplica STL ou MSTL com proteção contra outliers.",
      "Lê gráficos ACF e PACF para identificar tendência, periodicidade sazonal e autocorrelação residual.",
      "Usa o teste de Ljung-Box para verificar se os resíduos ainda contêm sinal previsível.",
      "Prepara índices temporais regulares tratando lacunas e fusos horários sem introduzir informação do futuro.",
    ],
    selfCheck: [
      {
        question:
          "Na decomposição STL, por que habilitar `robust=True` importa quando há falhas pontuais de sensor?",
        answer:
          "Sem ponderação robusta, um único pico anômalo puxa localmente as curvas Loess de tendência e sazonalidade, contaminando períodos vizinhos. Com `robust=True`, o STL reduz o peso iterativamente de resíduos extremos, empurrando a falha para o componente irregular e preservando tendência e sazonalidade limpas.",
      },
      {
        question:
          "Você vê a ACF decaindo muito lentamente ao longo de dezenas de lags, mantendo-se bem acima da banda de confiança. O que isso normalmente indica?",
        answer:
          "Um decaimento lento e persistente na ACF é a assinatura clássica de não estacionariedade por tendência (ou raiz unitária): valores próximos no tempo permanecem parecidos porque o nível médio da série está se deslocando, o que pede diferenciação ou modelagem explícita de tendência.",
      },
    ],
  }),

  defineTopic("dt-validacao-e-metricas-temporais", {
    summary:
      "Avaliar modelos de previsão sem vazamento do futuro com backtesting em janela expansiva ou deslizante, horizontes multi-passo, linhas de base sazonais e métricas como MASE, WAPE e sMAPE.",
    why: "Um k-fold aleatório em série temporal treina com o dia seguinte para prever o dia anterior e produz erros minúsculos que desabam na primeira semana em produção. Além disso, escolher MAPE em séries com zeros ou demanda intermitente explode para infinito e distorce toda a seleção de modelos.",
    subtopics: [
      {
        id: "dt-validacao-e-metricas-temporais--origem-rolante-expansiva-deslizante",
        text: "Backtesting por origem rolante (rolling origin): janela expansiva (acumula todo o histórico disponível) versus janela deslizante (descarta passado remoto quando há mudança de regime)",
      },
      {
        id: "dt-validacao-e-metricas-temporais--horizonte-e-lacuna-gap",
        text: "Horizonte de previsão (`h`) e lacuna operacional (`gap` no `TimeSeriesSplit`): alinhar o corte de validação ao atraso real entre o fechamento dos dados e o momento em que a previsão será usada",
      },
      {
        id: "dt-validacao-e-metricas-temporais--linhas-de-base-temporais",
        text: "Linhas de base obrigatórias em séries temporais: ingênua (último valor observado), ingênua sazonal (mesma hora/dia do ciclo anterior) e drift linear; nenhum modelo complexo se justifica se não vencer essas réguas",
      },
      {
        id: "dt-validacao-e-metricas-temporais--mae-rmse-vies-erro",
        text: "MAE (otimiza a mediana condicional), RMSE (otimiza a média condicional e pune desvios grandes) e viés médio de previsão (ME / bias, para detectar subprevisão ou superprevisão sistemática)",
      },
      {
        id: "dt-validacao-e-metricas-temporais--armadilhas-do-mape-e-smape",
        text: "Armadilhas do MAPE (indefinido ou explosivo perto de zero e assimétrico contra superprevisões) e limites do sMAPE (continua assimétrico apesar do nome e instável quando real e previsto são próximos de zero)",
      },
      {
        id: "dt-validacao-e-metricas-temporais--wape-e-mase",
        text: "Métricas robustas de escala: WAPE (`soma(|erro|) / soma(|real|)`, pondera séries pelo volume total sem explodir em zeros) e MASE (razão entre o MAE do modelo e o MAE da linha de base ingênua sazonal no treino)",
      },
      {
        id: "dt-validacao-e-metricas-temporais--avaliacao-por-passo-do-horizonte",
        text: "Avaliar o erro por passo do horizonte (`h=1, 2, ..., H`): o erro médio agregado esconde se o modelo acerta amanhã mas degrada rapidamente no quinto dia de previsão de irrigação",
      },
      {
        id: "dt-validacao-e-metricas-temporais--vazamento-em-escalonamento-e-exogenas",
        text: "Vazamentos sutis em backtesting: normalizar a série inteira antes do split, usar médias móveis centradas ou alimentar o teste com valores reais futuros de clima em vez de previsões meteorológicas disponíveis na origem",
      },
    ],
    tools: [
      "scikit-learn (`TimeSeriesSplit` com `test_size` e `gap`, `mean_absolute_error`, `root_mean_squared_error`)",
      "NumPy e pandas para implementar backtesting por origem rolante, WAPE, sMAPE e MASE",
      "Matplotlib para curvas de erro por passo do horizonte e por corte temporal",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "NIST/SEMATECH Engineering Statistics Handbook: Time Series Analysis e avaliação de erros",
        url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc4.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: TimeSeriesSplit e validação cruzada temporal",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html#time-series-split",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Regression metrics (MAE, RMSE e MAPE)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html#regression-metrics",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para auditar o calendário de cortes do backtesting procurando vazamento em janelas, variáveis exógenas ou lacunas de latência. Implemente sempre MASE e linha de base ingênua sazonal no código para ter certeza de que o ganho é real.",
      prompt:
        "Audite o protocolo de validação temporal e a escolha de métrica abaixo.\n\nProblema: [ex.: prever consumo diário de água nos próximos 7 dias em 20 talhões da Rede Serra Clara; sem dados pessoais].\nCaracterísticas da série: [presença de zeros em dias de chuva, sazonalidade semanal/anual, atraso de 1 dia para chegada dos dados].\nProtocolo atual: [esquema de split, tamanho do horizonte, métrica principal e variáveis exógenas usadas].\n\nTarefa:\n1. Aponte qualquer vazamento temporal escondido no protocolo (lacuna de atraso, uso de exógenas realizadas no futuro, pré-processamento global).\n2. Diga se a métrica escolhida é segura diante dos zeros e da diferença de escala entre talhões, comparando MAPE, sMAPE, WAPE e MASE.\n3. Defina o desenho exato de origem rolante (nº de cortes, passo e linha de base sazonal) para avaliar o horizonte de 7 dias.\n\nRegras:\n- Exija reporte do erro separado por horizonte (`h=1` até `h=7`).\n- Não aceite MAPE se houver valores zero ou muito próximos de zero na série.",
    },
    challenge:
      "Implemente um motor reutilizável de backtesting por origem rolante (com modo expansivo e modo deslizante) sobre uma série diária de 2 anos da Rede Serra Clara com zeros em dias chuvosos. Calcule MAE, RMSE, WAPE, sMAPE e MASE para as linhas de base ingênua e ingênua sazonal (7 dias) em horizontes `h=1..7`, comparando os resultados em um gráfico de erro por horizonte e demonstrando numericamente por que o MAPE quebra nos dias de chuva.",
    mastery: [
      "Configura backtesting por origem rolante (expansivo e deslizante) com horizonte `h` e lacuna `gap` fiéis à operação.",
      "Implementa e usa linhas de base ingênua e ingênua sazonal como régua obrigatória antes de modelos complexos.",
      "Escolhe entre MAE, RMSE, WAPE, sMAPE e MASE conforme a presença de zeros, outliers e múltiplas escalas.",
      "Identifica e elimina vazamento de variáveis exógenas futuras e de pré-processamento fora da janela de treino.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo de previsão de irrigação obteve MASE = 1,12 na validação por origem rolante. O que esse número diz?",
        answer:
          "O MASE divide o MAE do modelo pelo MAE da linha de base ingênua (ou ingênua sazonal) no histórico de treino. Um MASE de 1,12 significa que o modelo errou 12% a mais do que simplesmente repetir o valor da estação/ciclo anterior; portanto, ele ainda perde para a linha de base trivial.",
      },
      {
        question:
          "Por que usar a temperatura real medida amanhã como variável de entrada durante o backtesting de previsão de demanda hídrica invalida o resultado?",
        answer:
          "Na hora em que o modelo roda em produção, a temperatura real de amanhã ainda não existe — só existe a previsão meteorológica, que tem erro próprio. Avaliar com o clima realizado no futuro injeta informação privilegiada (vazamento de exógenas) e superestima drasticamente a precisão real do sistema.",
      },
    ],
  }),

  defineTopic("dt-suavizacao-exponencial-e-ets", {
    summary:
      "Modelar nível, tendência amortecida e sazonalidade com suavização exponencial simples, Holt, Holt-Winters e a família de espaço de estados ETS, sabendo quando modelos clássicos enxutos vencem abordagens pesadas.",
    why: "Séries curtas ou médias de estações individuais frequentemente não têm dados suficientes para modelos tabulares complexos ou redes neurais. A família ETS entrega previsões rápidas, interpretáveis, com intervalos analíticos e forte desempenho em padrões de nível, tendência e sazonalidade estáveis.",
    subtopics: [
      {
        id: "dt-suavizacao-exponencial-e-ets--medias-moveis-e-ses",
        text: "De médias móveis simples à suavização exponencial simples (SES): atribuir pesos decrescentes exponencialmente via `alpha` (`0 < alpha < 1`) para séries sem tendência nem sazonalidade",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--holt-e-tendencia-amortecida",
        text: "Método linear de Holt e tendência amortecida (damped trend, parâmetro `phi`): por que extrapolar uma reta indefinidamente explode em horizontes médios e longos e como o amortecimento estabiliza a previsão",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--holt-winters-aditivo-multiplicativo",
        text: "Holt-Winters aditivo e multiplicativo (`ExponentialSmoothing` no statsmodels): equações recursivas de nível (`alpha`), tendência (`beta`) e sazonalidade (`gamma`) com inicialização de estados",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--taxonomia-ets-espaco-de-estados",
        text: "Família ETS (Error, Trend, Seasonal) em espaço de estados (`ETSModel`): formalizar o termo de erro (aditivo `A` ou multiplicativo `M`) para permitir estimação por máxima verossimilhança e intervalos de previsão consistentes",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--selecao-por-aicc",
        text: "Seleção de especificação ETS via AICc (Critério de Informação de Akaike corrigido para amostras pequenas) combinada a backtesting temporal, evitando combinações multiplicativas instáveis",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--restricoes-de-positividade",
        text: "Restrições de dados em modelos multiplicativos: componentes multiplicativos (`M`) exigem série estritamente positiva; zeros ou valores negativos quebram a formulação e pedem modelo aditivo ou transformação",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--diagnostico-de-residuos-ets",
        text: "Diagnóstico pós-ajuste em ETS: conferir resíduos de um passo à frente (média próxima de zero, ausência de autocorrelação no Ljung-Box e variância estável) antes de confiar nos intervalos",
      },
      {
        id: "dt-suavizacao-exponencial-e-ets--limites-da-familia-ets",
        text: "Quando ETS deixa de bastar: presença de múltiplas sazonalidades simultâneas, variáveis exógenas importantes (chuva prevista, feriados) ou milhares de séries curtas que se beneficiam de aprendizado compartilhado",
      },
    ],
    tools: [
      "statsmodels (`ETSModel`, `ExponentialSmoothing`, `SimpleExpSmoothing`)",
      "pandas e NumPy para backtesting temporal comparando especificações ETS",
      "Matplotlib para inspecionar nível, tendência, sazonalidade e bandas de previsão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "statsmodels: Exponential Smoothing (SES, Holt e Holt-Winters)",
        url: "https://www.statsmodels.org/stable/examples/notebooks/generated/exponential_smoothing.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: Exponential Smoothing e ETSModel",
        url: "https://www.statsmodels.org/stable/tsa.html#exponential-smoothing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH Engineering Statistics Handbook: Exponential Smoothing",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar especificações candidatas da família ETS (aditiva versus multiplicativa, tendência amortecida versus livre) com base nas características da série e para revisar a sintaxe do `ETSModel` no statsmodels. Escolha sempre pelo backtesting e pelo diagnóstico de resíduos.",
      prompt:
        "Ajude a escolher e diagnosticar especificações ETS para a série temporal abaixo.\n\nSérie: [ex.: volume mensal de colheita ou consumo elétrico de câmara fria na Rede Serra Clara, 48 meses; sem dados pessoais].\nCaracterísticas observadas: [presença de tendência, sazonalidade de 12 meses, amplitude crescente ou fixa, existência de zeros].\nResultados do ajuste inicial (`ETSModel`):\n[cole AICc, parâmetros alpha/beta/gamma/phi, MASE no backtesting e Ljung-Box dos resíduos]\n\nTarefa:\n1. Liste de 3 a 4 combinações ETS(E,T,S) tecnicamente válidas para este dado e explique por que descartar as inválidas.\n2. Avalie se a tendência amortecida (`damped_trend=True`) reduz o risco de extrapolação no horizonte desejado.\n3. Indique o que os resíduos e os valores extremos de `alpha`/`gamma` (perto de 0 ou 1) revelam sobre a estabilidade da série.\n\nRegras:\n- Não sugira componente multiplicativo se a série contiver zeros ou valores negativos.\n- Compare sempre o desempenho contra a linha de base ingênua sazonal.",
    },
    challenge:
      "Em uma série mensal de 60 meses de consumo energético das câmaras frias da Rede Serra Clara (com tendência positiva que desacelera e sazonalidade anual), compare no backtesting de origem rolante (horizonte de 6 meses): ingênua sazonal, `ETSModel` aditivo sem amortecimento, `ETSModel` com tendência amortecida (`damped_trend=True`) e `ETSModel` multiplicativo. Entregue a tabela com AICc, MASE por horizonte e diagnóstico Ljung-Box dos resíduos do vencedor.",
    mastery: [
      "Explica o papel dos parâmetros `alpha`, `beta`, `gamma` e do amortecimento `phi` nas equações de suavização exponencial.",
      "Ajusta e compara especificações `ETSModel` no statsmodels usando AICc e backtesting temporal.",
      "Respeita a restrição de positividade para modelos multiplicativos e evita extrapolações explosivas com tendência amortecida.",
      "Reconhece os limites do ETS frente a variáveis exógenas e múltiplas sazonalidades.",
    ],
    selfCheck: [
      {
        question:
          "Por que a tendência amortecida (`damped_trend=True`) costuma superar o método linear de Holt sem amortecimento em horizontes mais longos?",
        answer:
          "O método de Holt sem amortecimento projeta a taxa de crescimento atual como uma linha reta indefinidamente no futuro, superestimando (ou subestimando) fortemente a série quando o crescimento desacelera. O fator de amortecimento `phi < 1` reduz gradualmente a inclinação passo a passo, gerando previsões mais conservadoras e precisas em horizontes médios e longos.",
      },
      {
        question:
          "Em um modelo de suavização exponencial simples ajustado, o parâmetro `alpha` convergiu para `0,99`. O que esse modelo está fazendo na prática?",
        answer:
          "Com `alpha` muito próximo de 1, quase todo o peso vai para a observação mais recente e o passado remoto é esquecido imediatamente. Na prática, o modelo está se comportando quase igual à linha de base ingênua (passeio aleatório), sinalizando que a série muda rapidamente de nível.",
      },
    ],
  }),

  defineTopic("dt-estacionariedade-e-sarimax", {
    summary:
      "Diagnosticar estacionariedade com testes ADF e KPSS, aplicar diferenciação e transformações de variância e ajustar modelos ARIMA e SARIMAX incorporando variáveis exógenas sem regressão espúria.",
    why: "Regredir uma série temporal com tendência sobre outra gera correlações altíssimas puramente espúrias. A família ARIMA/SARIMAX trata sistematicamente dependência temporal, sazonalidade e covariáveis externas dentro de um arcabouço estatístico verificável.",
    subtopics: [
      {
        id: "dt-estacionariedade-e-sarimax--estacionariedade-fraca",
        text: "Estacionariedade fraca (média constante, variância constante e autocovariância dependente apenas da defasagem): por que modelos ARMA exigem série estacionária e o perigo da regressão espúria entre passeios aleatórios",
      },
      {
        id: "dt-estacionariedade-e-sarimax--diferenciacao-e-box-cox",
        text: "Estabilizar variância e média: transformações logarítmica e Box-Cox primeiro (para variância), depois diferenciação ordinária (`d`) para tendência e diferenciação sazonal (`D`) para ciclo fixo, evitando superdiferenciação",
      },
      {
        id: "dt-estacionariedade-e-sarimax--testes-adf-e-kpss",
        text: "Uso conjunto dos testes Augmented Dickey-Fuller (ADF, hipótese nula: existe raiz unitária / não estacionária) e KPSS (hipótese nula: série é estacionária) para resolver casos ambíguos",
      },
      {
        id: "dt-estacionariedade-e-sarimax--componentes-ar-i-ma",
        text: "Componentes `AR(p)` (autorregressivo), `I(d)` (integração/diferenciação) e `MA(q)` (médias móveis sobre erros passados) e como cortes na PACF e na ACF orientam escolhas iniciais de `p` e `q`",
      },
      {
        id: "dt-estacionariedade-e-sarimax--sarima-sazonal",
        text: "Extensão sazonal `SARIMA(p,d,q)(P,D,Q,s)`: combinar dinâmica de curto prazo com dinâmica entre ciclos sazonais (por exemplo, `s=12` em séries mensais ou `s=7` em séries diárias)",
      },
      {
        id: "dt-estacionariedade-e-sarimax--sarimax-e-variaveis-exogenas",
        text: "SARIMAX (`SARIMAX` no statsmodels): regressão dinâmica com erros ARIMA para incluir variáveis exógenas (como previsão de chuva ou temperatura na Rede Serra Clara), lembrando que exógenas precisam existir para todo o horizonte futuro",
      },
      {
        id: "dt-estacionariedade-e-sarimax--selecao-ordens-e-aicc",
        text: "Seleção de ordens `(p,d,q)(P,D,Q,s)`: comparar AICc apenas entre modelos com as mesmas ordens de diferenciação `(d, D)` (pois diferenciar muda a série modelada) e confirmar sempre no backtesting",
      },
      {
        id: "dt-estacionariedade-e-sarimax--diagnostico-residuos-sarimax",
        text: "Diagnóstico completo pós-ajuste (`plot_diagnostics`): verificar se os resíduos padronizados se aproximam de ruído branco (ACF limpa, Ljung-Box sem rejeição, heterocedasticidade e normalidade aproximada para intervalos)",
      },
      {
        id: "dt-estacionariedade-e-sarimax--custo-e-limites-sarimax",
        text: "Limites práticos do SARIMAX: períodos sazonais longos (`s=365` ou `s=168`) tornam a estimação lenta ou instável — nesses casos, substituir o componente sazonal por termos de Fourier como exógenas (regressão harmônica dinâmica)",
      },
    ],
    tools: [
      "statsmodels (`SARIMAX`, `adfuller`, `kpss`, `acorr_ljungbox`)",
      "SciPy (`boxcox`, `inv_boxcox`) e NumPy para termos de Fourier em sazonalidades longas",
      "Matplotlib para painéis de `plot_diagnostics` e comparação de horizontes",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "statsmodels: Stationarity and detrending (ADF/KPSS)",
        url: "https://www.statsmodels.org/stable/examples/notebooks/generated/stationarity_detrending_adf_kpss.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: State Space Models e SARIMAX",
        url: "https://www.statsmodels.org/stable/statespace.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: Stationarity and detrending (ADF e KPSS)",
        url: "https://www.statsmodels.org/stable/tsa.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para cruzar os resultados dos testes ADF e KPSS (os quatro cenários possíveis) e para estruturar termos de Fourier quando o período sazonal for alto. Nunca aceite comparação de AIC entre modelos com valores diferentes de `d` ou `D`.",
      prompt:
        "Revise a identificação de estacionariedade e a especificação SARIMAX abaixo.\n\nSérie: [ex.: umidade média do solo diária em um talhão da Rede Serra Clara com precipitação prevista como exógena; sem dados pessoais].\nTestes na série original e após 1ª diferença: [p-valores de ADF e KPSS].\nModelos candidatos e diagnósticos:\n[cole ordens (p,d,q)(P,D,Q,s), AICc, avisos de convergência e p-valor de Ljung-Box nos resíduos]\n\nTarefa:\n1. Interprete a combinação de ADF e KPSS para confirmar se a ordem de diferenciação `(d, D)` está adequada ou se há superdiferenciação.\n2. Verifique se a comparação de AICc entre os candidatos é válida (mesma série diferenciada).\n3. Aponte riscos no uso da variável exógena no horizonte futuro e diga se termos de Fourier seriam preferíveis a um `s` alto.\n\nRegras:\n- Alerte caso haja sinais de raiz unitária não tratada ou autocorrelação restante nos resíduos.\n- Não recomende `s=365` direto no SARIMAX.",
    },
    challenge:
      "Modele uma série diária de 2 anos de umidade do solo da Rede Serra Clara influenciada por precipitação (exógena) e ciclo anual. Rode `adfuller` e `kpss` antes e depois da diferenciação, compare um `SARIMAX` com termos de Fourier (para o ciclo anual de 365 dias) sem exógena contra o mesmo modelo incluindo precipitação (usando previsão ruidosa no teste para simular a operação real). Entregue os diagnósticos (`plot_diagnostics`), MASE no backtesting e verificação de que os resíduos passaram no Ljung-Box.",
    mastery: [
      "Interpreta os resultados combinados de ADF e KPSS e aplica transformações de variância antes da diferenciação.",
      "Especifica modelos ARIMA, SARIMA e SARIMAX no statsmodels e usa termos de Fourier quando o período sazonal é longo.",
      "Evita o erro de comparar AIC/AICc entre modelos com diferentes ordens de diferenciação `(d, D)`.",
      "Audita os resíduos via `plot_diagnostics` e Ljung-Box e valida o uso realista de variáveis exógenas futuras.",
    ],
    selfCheck: [
      {
        question:
          "Por que você não pode usar o AICc para decidir diretamente entre um `ARIMA(1,0,1)` e um `ARIMA(1,1,1)`?",
        answer:
          "A diferenciação (`d=1`) transforma a variável alvo em `y_t - y_{t-1}` e remove a primeira observação, alterando o espaço amostral sobre o qual a verossimilhança é calculada. Como o AICc depende da log-verossimilhança dos dados modelados, valores de AICc só são comparáveis entre modelos com os mesmos `d` e `D`; a escolha de `d` vem dos testes de raiz unitária e do backtesting.",
      },
      {
        question:
          "O teste ADF deu p = 0,22 e o teste KPSS deu p = 0,01. O que esses dois resultados juntos indicam?",
        answer:
          "O ADF não rejeitou a hipótese nula de raiz unitária (não estacionariedade) e o KPSS rejeitou a hipótese nula de estacionariedade. Os dois testes concordam que a série não é estacionária e precisa de diferenciação (ou remoção de tendência) antes de ajustar os termos AR e MA.",
      },
    ],
  }),

  defineTopic("dt-ml-para-series-temporais", {
    summary:
      "Formular previsão temporal como aprendizado supervisionado tabular com GBDT (LightGBM/XGBoost), criando defasagens, janelas móveis sem vazamento, séries globais e estratégias multi-passo.",
    why: "Quando a Rede Serra Clara precisa prever dezenas ou centenas de talhões com múltiplas sazonalidades, variáveis climáticas, tipo de solo e eventos de calendário, modelos univariados isolados não compartilham aprendizado. Transformar séries em tabelas de lags permite treinar um único modelo global rápido e flexível — desde que as armadilhas de extrapolação e recursão sejam controladas.",
    subtopics: [
      {
        id: "dt-ml-para-series-temporais--conversao-tabular-lags",
        text: "Engenharia de atributos temporais sem vazamento: defasagens (`shift(1)`, `shift(7)`, `shift(365)`) alinhadas ao horizonte mínimo disponível no momento da previsão, evitando usar `lag_1` quando o sistema prevê `t+7` de uma só vez",
      },
      {
        id: "dt-ml-para-series-temporais--janelas-moveis-e-ewm",
        text: "Estatísticas em janelas móveis e exponenciais (`shift(1).rolling(w).mean()`, desvio padrão, mínimo/máximo e `ewm`): sempre aplicar `shift` antes do `rolling` para que o valor alvo atual nunca entre na própria feature",
      },
      {
        id: "dt-ml-para-series-temporais--calendario-e-fourier",
        text: "Atributos de calendário e codificação cíclica: dia da semana, semana do ano, feriados, senos e cossenos de Fourier (para continuidade entre dezembro e janeiro) e indicadores de eventos agronômicos",
      },
      {
        id: "dt-ml-para-series-temporais--estrategias-multipasso",
        text: "Previsão multi-passo (`h = 1..H`): estratégia recursiva (alimenta a própria previsão como lag do passo seguinte, sujeita a acúmulo de erro) versus estratégia direta (um modelo por horizonte, sem acúmulo mas mais custosa) versus direta-recursiva",
      },
      {
        id: "dt-ml-para-series-temporais--modelos-globais-cross-learning",
        text: "Modelos globais (cross-learning): treinar um único LightGBM ou XGBoost sobre centenas de séries empilhadas usando `id_talhao` e atributos estáticos (altitude, cultivar, solo) para compartilhar padrões sazonais entre séries curtas",
      },
      {
        id: "dt-ml-para-series-temporais--extrapolacao-de-tendencia-em-arvores",
        text: "Tendência em modelos baseados em árvores: árvores não extrapolam níveis nunca vistos; quando há tendência forte, prever a diferença (`y_t - y_{t-1}`), a razão em relação a uma janela recente ou combinar tendência linear + GBDT nos resíduos",
      },
      {
        id: "dt-ml-para-series-temporais--exogenas-conhecidas-vs-previstas",
        text: "Separação rigorosa de covariáveis: atributos conhecidos no futuro (calendário, altitude), covariáveis apenas passadas (umidade medida) e previsões futuras incertas (boletim meteorológico para `t+h`)",
      },
      {
        id: "dt-ml-para-series-temporais--validacao-global-em-painel",
        text: "Backtesting em painel de múltiplas séries: cortar todas as séries na mesma data de corte temporal (`cutoff_date`), evitando que informações de uma estação vizinha no futuro vazem padrões climáticos para o treino",
      },
      {
        id: "dt-ml-para-series-temporais--comparacao-estatistico-vs-gbdt",
        text: "Critério prático de escolha: ETS/SARIMAX para poucas séries limpas com tendência forte; GBDT global quando há muitas séries correlacionadas, não linearidades, interações com clima e calendário complexo",
      },
    ],
    tools: [
      "LightGBM (`LGBMRegressor`) e XGBoost (`XGBRegressor`)",
      "pandas ou Polars (`shift`, `rolling`, `ewm`, agrupamento por `id_serie` ordenado por data)",
      "Matplotlib para auditar previsões multi-passo e curvas de erro frente ao ETS",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Time-related feature engineering (lags, calendário e Fourier)",
        url: "https://scikit-learn.org/stable/auto_examples/applications/plot_cyclical_feature_engineering.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas User Guide: Windowing operations (rolling, expanding e ewm)",
        url: "https://pandas.pydata.org/docs/user_guide/window.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LightGBM Documentation: Regression e parâmetros para dados tabulares",
        url: "https://lightgbm.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "XGBoost Documentation: Get Started e controle de sobreajuste",
        url: "https://xgboost.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o código de geração de lags e janelas móveis por grupo (`groupby('talhao_id')`), procurando qualquer deslocamento errado que misture séries ou leia o valor atual. Teste a previsão em uma série sintética com tendência crescente para conferir se o modelo extrapola.",
      prompt:
        "Audite o pipeline de engenharia de features temporais e previsão multi-passo abaixo.\n\nProblema: [ex.: modelo global LightGBM prevendo consumo hídrico para os próximos 7 dias em 40 talhões da Rede Serra Clara; sem dados pessoais].\nCódigo de criação de features:\n[cole o trecho com groupby, shift, rolling e merges de clima]\nEstratégia multi-passo escolhida: [recursiva ou direta] e alvo: [nível bruto ou diferença].\n\nTarefa:\n1. Verifique se alguma janela móvel ou agregação mistura linhas de talhões diferentes ou inclui o próprio instante `t`.\n2. Confira se todos os lags usados existem realmente disponíveis no momento da previsão para o horizonte `h=7`.\n3. Avalie o risco de incapacidade de extrapolação caso o consumo suba acima do máximo histórico e proponha uma transformação do alvo se necessário.\n\nRegras:\n- Sinalize qualquer vazamento por data de corte diferente entre séries.\n- Compare o custo de manutenção entre estratégia direta e recursiva para `H=7`.",
    },
    challenge:
      "Construa um painel sintético de 30 talhões da Rede Serra Clara com 2 anos de leituras diárias, atributos estáticos (altitude, área, solo) e uma tendência crescente leve. Treine um `LGBMRegressor` global para prever o horizonte `h=1..7` comparando estratégia direta sobre nível bruto versus estratégia direta prevendo a diferença em relação à média móvel de 7 dias, e confronte ambos com a linha de base ingênua sazonal no mesmo backtesting de origem rolante. Entregue o código e a tabela de WAPE e MASE por horizonte.",
    mastery: [
      "Cria lags e janelas móveis por grupo (`groupby` + `shift` antes de `rolling`) sem vazamento entre séries ou do futuro.",
      "Escolhe entre estratégia recursiva e direta para previsão multi-passo entendendo acúmulo de erro e custo.",
      "Treina modelos globais em LightGBM/XGBoost aproveitando atributos estáticos e séries correlacionadas.",
      "Contorna a limitação de extrapolação de árvores em séries com tendência usando diferenciação do alvo ou modelos híbridos.",
    ],
    selfCheck: [
      {
        question:
          "Qual o erro grave em calcular `df['media_7d'] = df.groupby('talhao')['consumo'].rolling(7).mean().reset_index(level=0, drop=True)` para prever `consumo` na mesma linha?",
        answer:
          "Sem um `.shift(1)` antes do `.rolling(7)`, a média móvel inclui o próprio valor de `consumo` do dia alvo `t`. Isso cria vazamento direto do alvo: o modelo parece quase perfeito no treino e na validação histórica, mas falha em produção onde o valor do dia `t` ainda não foi observado.",
      },
      {
        question:
          "Por que um modelo LightGBM treinado no nível bruto da série falha sistematicamente quando um pomar jovem cresce 20% ao ano?",
        answer:
          "Árvores de decisão e ensembles de árvores preveem constantes dentro de regiões observadas no treino e não conseguem produzir valores acima do máximo histórico das folhas. Prever a variação (`y_t - y_{t-7}`) ou remover a tendência linear antes de ajustar o GBDT resolve a extrapolação.",
      },
    ],
  }),

  defineTopic("dt-previsao-probabilistica-e-hierarquica", {
    summary:
      "Produzir previsões probabilísticas calibradas (regressão quantílica e pinball loss), tratar séries intermitentes com muitos zeros e reconciliar previsões hierárquicas (bottom-up, top-down e MinT) para manter coerência entre níveis.",
    why: "Planejar reservatórios, câmaras frias e logística na Rede Serra Clara exige saber não só a média esperada, mas o cenário de pico (quantil 90) e garantir que a soma das previsões dos talhões bata exatamente com a previsão da cooperativa inteira.",
    subtopics: [
      {
        id: "dt-previsao-probabilistica-e-hierarquica--previsao-por-quantis-pinball",
        text: "Previsão probabilística por quantis: função de perda pinball (quantile loss) assimétrica e avaliação conjunta via CRPS (Continuous Ranked Probability Score) ou média de pinball loss em múltiplos quantis (q10, q50, q90)",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--cobertura-e-cruzamento-em-series",
        text: "Avaliar intervalos temporais: checar cobertura empírica por horizonte `h`, detectar estreitamento artificial em horizontes longos e evitar cruzamento de quantis (reordenamento pós-treino ou modelos multi-quantil)",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--predicao-conformal-temporal",
        text: "Predição conformal adaptada a séries temporais (EnbPI e blocos sequenciais no MAPIE): atualizar resíduos conforme o tempo avança para lidar com perda de permutabilidade e dependência serial",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--demanda-intermitente",
        text: "Séries intermitentes com predominância de zeros (como peças de reposição de estações ou chuvas de granizo): por que MAE puxa a previsão para zero puro e como separar probabilidade de ocorrência da magnitude condicional (método de Croston / SBA ou modelo em dois estágios)",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--coerencia-hierarquica",
        text: "Problema da coerência em séries hierárquicas e agrupadas (talhão -> microbacia -> cooperativa inteira): modelos independentes por nível geram somas incoerentes que travam decisões operacionais",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--bottom-up-e-top-down",
        text: "Reconciliação clássica: bottom-up (prevê a base e soma para cima, preserva detalhes mas acumula ruído de séries muito esparsas) versus top-down (prevê o agregado e rateia por proporções, perde dinâmica local)",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--reconciliacao-otima-mint",
        text: "Reconciliação ótima (OLS e MinT, Minimum Trace): ajustar todas as previsões base usando a matriz de estrutura `S` e a covariância dos erros dos níveis para produzir previsões coerentes com menor variância total",
      },
      {
        id: "dt-previsao-probabilistica-e-hierarquica--decisao-sob-estoque-e-capacidade",
        text: "Ligar quantil previsto à decisão assimétrica (problema do jornaleiro / newsvendor): quando faltar água custa 4 vezes mais do que sobrar, o alvo operacional ótimo é o quantil 80 (`4 / (4 + 1)`), não a média",
      },
    ],
    tools: [
      "LightGBM (`objective='quantile'`) e scikit-learn (`mean_pinball_loss`)",
      "MAPIE (`MapieTimeSeriesRegressor` para intervalos conformais sequenciais)",
      "NumPy para matriz de soma `S` e reconciliação bottom-up, top-down e OLS/MinT",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "scikit-learn: Prediction Intervals for Gradient Boosting Regression (Quantile Loss)",
        url: "https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MAPIE Documentation: Time Series Conformal Prediction",
        url: "https://mapie.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Pinball loss (`mean_pinball_loss`) para avaliação de quantis",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html#pinball-loss",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para verificar a construção da matriz de soma hierárquica `S` e para traduzir custos assimétricos de falta versus sobra no quantil alvo correto. Confira sempre em código se a soma dos níveis inferiores após reconciliação fecha exatamente com o topo.",
      prompt:
        "Revise a estratégia de previsão probabilística e reconciliação hierárquica abaixo.\n\nHierarquia: [ex.: Cooperativa Serra Clara -> 3 microbacias -> 12 talhões; sem dados pessoais].\nComportamento dos dados: [ex.: nível agregado é suave, mas 4 talhões têm consumo intermitente com muitos zeros].\nCusto operacional: [custo de subestimar vs custo de superestimar] e método de reconciliação pretendido.\n\nTarefa:\n1. Calcule o quantil alvo ideal a partir dos custos informados e explique por que a mediana ou a média seria subótima.\n2. Compare bottom-up, top-down e reconciliação ótima (OLS/MinT) considerando o ruído nos talhões intermitentes.\n3. Liste três testes automatizados para validar coerência exata entre níveis, cobertura empírica dos quantis e ausência de cruzamento (`q10 <= q50 <= q90`).\n\nRegras:\n- Não use apenas MAPE ou MAE para avaliar séries intermitentes com predominância de zeros.\n- Deixe clara a diferença entre coerência de médias e coerência de quantis.",
    },
    challenge:
      "Monte uma hierarquia de 3 níveis na Rede Serra Clara (1 cooperativa -> 2 microbacias -> 6 talhões) com previsões independentes por série usando LightGBM (média e quantis `q10`, `q50`, `q90`). Implemente em NumPy a reconciliação bottom-up e a reconciliação ótima OLS (`S (S^T S)^{-1} S^T y_hat`), verificando que a soma dos filhos iguala o pai com erro menor que `1e-9`. Entregue a tabela comparando WAPE em todos os níveis antes e depois da reconciliação, além da pinball loss média e da cobertura empírica do intervalo `[q10, q90]`.",
    mastery: [
      "Treina e avalia previsões por quantis com pinball loss, verificando cobertura empírica e ausência de cruzamento.",
      "Identifica séries intermitentes e explica por que métricas como MAE e MAPE falham frente a predominância de zeros.",
      "Implementa reconciliação bottom-up e ótima (OLS/MinT) garantindo coerência matemática entre todos os níveis da hierarquia.",
      "Traduz custos assimétricos de falta e excesso diretamente no quantil operacional ótimo.",
    ],
    selfCheck: [
      {
        question:
          "Em uma série intermitente onde 85% dos dias têm demanda igual a zero, o que acontece com um modelo treinado para minimizar MAE?",
        answer:
          "O MAE é minimizado pela mediana condicional. Como a mediana de uma distribuição com 85% de zeros é exatamente zero, um preditor trivial que prevê zero todos os dias obtém MAE excelente enquanto falha completamente em prever os dias de demanda. É necessário avaliar previsões probabilísticas, média/RMSE ou modelos em dois estágios (ocorrência e tamanho).",
      },
      {
        question:
          "Se você tem previsões para os quantis `q90` de cada um dos 6 talhões, somar os seis valores de `q90` dá o `q90` da cooperativa inteira?",
        answer:
          "Não. A soma de médias é igual à média da soma, mas quantis não são aditivos (a menos que os talhões sejam perfeitamente correlacionados). Somar os `q90` individuais superestima o pico agregado porque os extremos não acontecem em todos os talhões exatamente no mesmo dia; reconciliar distribuições exige simular trajetórias conjuntas ou modelar a covariância dos erros.",
      },
    ],
  }),
];
