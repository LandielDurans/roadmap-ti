import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ------------------------------------------------ dt-estatistica-e-probabilidade (7)
  {
    id: "dt-bayes-prevalencia-baixa",
    category: "dt-estatistica-e-probabilidade",
    level: "junior",
    question:
      "Um detector de fraude acerta 95% das fraudes reais e só gera falso alarme em 2% das transações legítimas. Se a fraude ocorre em 0,2% das transações, por que a taxa de falsos alarmes entre os alertas disparados continua altíssima?",
    answer: [
      "Pelo teorema de Bayes, a precisão do alerta depende diretamente da prevalência (taxa base). Em 100.000 transações, há cerca de 200 fraudes reais (o modelo pega 190) e 99.800 legítimas (2% viram 1.996 falsos alarmes). Assim, apenas 190 em 2.186 alertas — menos de 9% — são fraudes verdadeiras.",
      "A armadilha prática é apresentar sensibilidade e especificidade isoladas para negócio e prometer que o modelo acerta 95% das vezes. Em eventos raros, é obrigatório reportar precisão, PR-AUC e volume absoluto de falsos alarmes na prevalência real antes de definir o limiar operacional.",
    ],
    followUps: [
      "Como o resultado muda se você aplicar um filtro prévio que eleve a prevalência da fila avaliada para 5%?",
      "Quando faz sentido usar a atualização bayesiana sequencial combinando dois sinais independentes?",
    ],
    topicIds: ["dt-probabilidade-e-condicionamento", "dt-classes-desbalanceadas-e-limiares"],
  },
  {
    id: "dt-pvalor-nao-e-probabilidade-h0",
    category: "dt-estatistica-e-probabilidade",
    level: "junior",
    question:
      "Num relatório interno, alguém escreveu que `p = 0,03` prova que há 97% de chance de a nova estratégia ser melhor. O que está errado nessa leitura e como você corrige a comunicação?",
    answer: [
      "O valor-p é a probabilidade de observar uma diferença pelo menos tão extrema quanto a medida, supondo que a hipótese nula seja verdadeira (`P(dados | H0)`). Ele não é `P(H0 | dados)` nem mede a chance de a alternativa estar certa; inverter essa condicional ignora a probabilidade prévia da hipótese.",
      "Além disso, um `p = 0,03` em amostra gigante pode corresponder a um efeito minúsculo e irrelevante para o negócio. A comunicação correta apresenta a estimativa pontual do efeito, o intervalo de confiança, o poder planejado e se a magnitude estimada supera o efeito mínimo prático que justifica o lançamento.",
    ],
    followUps: [
      "Em qual cenário um `p = 0,04` pode ainda representar alta probabilidade de falso positivo?",
      "Qual a diferença de interpretação entre um intervalo de confiança frequentista e um intervalo de credibilidade bayesiano?",
    ],
    topicIds: ["dt-testes-de-hipotese-e-poder", "dt-inferencia-bayesiana-pratica"],
  },
  {
    id: "dt-multiplas-comparacoes-fdr",
    category: "dt-estatistica-e-probabilidade",
    level: "pleno",
    question:
      "Uma equipe testou 25 segmentos de clientes com nível de significância de 5% e encontrou 2 segmentos com `p < 0,05`. Como você decide se esses achados são reais ou ruído, e qual correção escolheria?",
    answer: [
      "Com 25 testes independentes sob hipótese nula verdadeira, o número esperado de falsos positivos já é 1,25, e a chance de aparecer pelo menos um `p < 0,05` por puro acaso ultrapassa 72%. Celebrar os 2 segmentos sem ajuste é o erro clássico de garimpagem de significância.",
      "Para decisões em que qualquer falso positivo é caro (ex.: aprovar regra regulatória), aplica-se controle da taxa de erro familiar (como Bonferroni ou Holm). Em exploração de dezenas de hipóteses ou seleção de features, o procedimento de Benjamini-Hochberg controla a taxa de falsas descobertas (FDR) preservando muito mais poder estatístico.",
    ],
    followUps: [
      "Por que Bonferroni fica excessivamente conservador quando há centenas de testes correlacionados?",
      "Além de corrigir o valor-p, como o pré-registro de hipóteses protege a decisão?",
    ],
    topicIds: ["dt-testes-de-hipotese-e-poder"],
  },
  {
    id: "dt-bootstrap-dados-dependentes",
    category: "dt-estatistica-e-probabilidade",
    level: "pleno",
    question:
      "Você precisa calcular o intervalo de confiança de uma métrica sem assumir normalidade, mas as observações são leituras diárias do mesmo conjunto de sensores ao longo de 90 dias. Por que o bootstrap simples linha a linha falha aqui?",
    answer: [
      "O bootstrap padrão sorteia linhas com reposição assumindo observações independentes e identicamente distribuídas (i.i.d.). Quando há autocorrelação temporal ou múltiplas leituras por sensor, sortear linhas soltas destrói a estrutura de dependência e produz intervalos artificialmente estreitos, gerando falsa confiança.",
      "A solução depende da fonte de dependência: se o agrupamento principal for o sensor ou talhão, aplica-se cluster bootstrap sorteando unidades inteiras com reposição; se o foco for dependência temporal numa série, usa-se block bootstrap sorteando blocos contíguos de dias.",
    ],
    followUps: [
      "Quantas iterações de bootstrap são razoáveis para estabilizar os quantis das caudas (2,5% e 97,5%)?",
      "Quando o intervalo bootstrap BCa supera o método percentil simples?",
    ],
    topicIds: ["dt-bootstrap-e-permutacao", "dt-validacao-e-metricas-temporais"],
  },
  {
    id: "dt-glm-poisson-superdispersao",
    category: "dt-estatistica-e-probabilidade",
    level: "pleno",
    question:
      "Você ajustou um GLM Poisson para prever contagens diárias de chamados de suporte, mas a variância observada é quatro vezes maior do que a média. O que quebra nas inferências do modelo e como corrigir?",
    answer: [
      "A distribuição de Poisson pressupõe equidispersão (variância igual à média). Sob forte superdispersão, as estimativas pontuais dos coeficientes continuam consistentes, mas os erros-padrão ficam gravemente subestimados — produzindo valores-p artificialmente minúsculos e intervalos de previsão estreitos demais.",
      "O caminho técnico é verificar primeiro se falta alguma covariável importante ou termo de exposição (`offset`), e em seguida migrar para regressão Binomial Negativa (que introduz parâmetro explícito de dispersão) ou usar erros-padrão robustos / modelo quase-Poisson conforme o objetivo seja previsão probabilística completa ou apenas inferência nos coeficientes.",
    ],
    followUps: [
      "Por que usar regressão linear comum (OLS) em contagens pequenas com muitos zeros costuma gerar previsões inválidas?",
      "Qual o papel do `offset` quando cada unidade foi observada por durações diferentes?",
    ],
    topicIds: ["dt-modelos-lineares-generalizados", "dt-distribuicoes-de-probabilidade"],
  },
  {
    id: "dt-bayesiana-amostra-pequena",
    category: "dt-estatistica-e-probabilidade",
    level: "junior",
    question:
      "Um ponto de venda novo recebeu apenas 3 pedidos e teve 1 devolução (33%). Como a inferência bayesiana evita decisões precipitadas frente à taxa bruta observada?",
    answer: [
      "A taxa empírica de 1/3 tem variância enorme e não deve ser tratada no mesmo pé de uma loja com 300 devoluções em 900 pedidos. Com uma priori Beta informada pelo histórico das demais lojas (por exemplo, centrada em 5% de devolução), a atualização Beta-Binomial combina a evidência prévia com os 3 pedidos novos.",
      "O resultado é uma posteriori encolhida em direção à taxa global, acompanhada de um intervalo de credibilidade largo que explicita a baixa certeza atual. À medida que chegam dezenas de pedidos daquele ponto, a verossimilhança domina a priori e a estimativa converge para o comportamento real da loja.",
    ],
    followUps: [
      "Como escolher uma priori fracamente informativa sem viciar a conclusão quando há muitos dados?",
      "Em que situação uma priori mal especificada pode mascarar um defeito real logo no lançamento?",
    ],
    topicIds: ["dt-inferencia-bayesiana-pratica", "dt-estimacao-e-verossimilhanca"],
  },
  {
    id: "dt-mle-regularizacao-map",
    category: "dt-estatistica-e-probabilidade",
    level: "pleno",
    question:
      "Qual a ligação prática entre máxima verossimilhança (MLE), mínimos quadrados e regularização L2 (Ridge) quando você ajusta um modelo linear com muitas variáveis correlacionadas?",
    answer: [
      "Minimizar o erro quadrático médio (OLS) equivale exatamente a maximizar a verossimilhança supondo erros gaussianos com variância constante. Porém, quando há multicolinearidade ou número de atributos próximo ao de observações, o estimador MLE puro ganha variância explosiva e coeficientes com sinais instáveis.",
      "Adicionar penalidade L2 (Ridge) corresponde à estimação MAP (Máximo a Posteriori) com priori gaussiana centrada em zero sobre os pesos. Isso introduz um pequeno viés controlado em troca de uma queda drástica na variância das previsões fora da amostra.",
    ],
    followUps: [
      "A qual priori probabilística corresponde a regularização L1 (Lasso) e por que ela zera coeficientes?",
      "Por que é obrigatório padronizar as escalas das variáveis antes de aplicar Ridge ou Lasso?",
    ],
    topicIds: ["dt-estimacao-e-verossimilhanca", "dt-regressao-linear-e-regularizacao"],
  },

  // ------------------------------------------------ dt-ml-classico-e-validacao (7)
  {
    id: "dt-quando-nao-usar-ml",
    category: "dt-ml-classico-e-validacao",
    level: "junior",
    question:
      "Uma área de negócio pede um modelo de machine learning para aprovar reembolsos automaticamente. Quais sinais indicam que uma regra determinística simples deve vir antes de qualquer modelo?",
    answer: [
      "Se o critério de decisão já é conhecido e estável (ex.: valor abaixo de um teto e histórico sem disputa), se não existem rótulos históricos confiáveis ou se o custo de manter pipeline, monitoramento e retreino supera o ganho marginal sobre uma heurística, ML adiciona complexidade sem retorno.",
      "A prática saudável é construir primeiro a regra simples ou linha de base e medir o erro real dela em produção ou validação histórica. Só vale avançar para ML quando há padrões não triviais nos dados, volume suficiente de exemplos rotulados e ganho mensurável sobre a regra.",
    ],
    followUps: [
      "Como você define a unidade de previsão e o horizonte antes de extrair a primeira tabela SQL?",
      "O que fazer quando o rótulo histórico reflete apenas a política antiga da empresa e não o desfecho verdadeiro?",
    ],
    topicIds: ["dt-formular-problema-de-ml", "dt-primeira-linha-de-base"],
  },
  {
    id: "dt-vazamento-sql-janela-temporal",
    category: "dt-ml-classico-e-validacao",
    level: "junior",
    question:
      "Um cientista montou a tabela de treino em SQL usando `AVG(valor) OVER (PARTITION BY cliente_id)` e obteve AUC de 0,98 na validação, mas em produção o modelo despencou para 0,62. O que aconteceu?",
    answer: [
      "A cláusula `OVER (PARTITION BY cliente_id)` sem ordenação nem moldura de janela agrega toda a história do cliente — incluindo compras e eventos que ocorreram depois da data de referência da linha. Isso introduz vazamento temporal severo (data leakage), dando ao modelo acesso indireto ao futuro.",
      "A correção exige ordenar pelo tempo do evento e restringir explicitamente a janela ao passado estrito (`ORDER BY data_evento ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING` ou junção point-in-time com timestamp estritamente menor que o corte), além de validar em uma divisão temporal futura.",
    ],
    followUps: [
      "Por que `RANGE BETWEEN` e `ROWS BETWEEN` podem produzir resultados diferentes quando há dias sem registro?",
      "Como você audita automaticamente se alguma feature da tabela de treino vaza informação futura?",
    ],
    topicIds: ["dt-sql-para-tabelas-de-treino", "dt-vazamento-de-dados"],
  },
  {
    id: "dt-split-grupo-vs-aleatorio",
    category: "dt-ml-classico-e-validacao",
    level: "junior",
    question:
      "Você tem 50.000 exames de 1.200 pacientes (vários exames por pessoa) e precisa prever risco em pacientes novos. Por que `train_test_split` aleatório invalida a avaliação e qual estratégia substitui?",
    answer: [
      "Na divisão aleatória por linha, exames do mesmo paciente caem tanto no treino quanto no teste. O modelo acaba memorizando características fixas daquele indivíduo em vez de aprender padrões que generalizem para pessoas inéditas, inflando artificialmente a métrica de validação.",
      "O correto é usar `GroupKFold` ou `StratifiedGroupKFold` agrupando pelo identificador do paciente (ou combinar divisão por grupo com corte temporal se o comportamento mudar ao longo do tempo). A regra de ouro é que o esquema de validação deve espelhar exatamente como o modelo será usado em produção.",
    ],
    followUps: [
      "Se o objetivo em produção for prever o próximo exame de pacientes já conhecidos, o esquema de divisão muda?",
      "Por que você nunca deve ajustar `StandardScaler` ou `SimpleImputer` antes de rodar o `GroupKFold`?",
    ],
    topicIds: [
      "dt-separacao-treino-validacao-teste",
      "dt-validacao-cruzada-e-estratificacao",
      "dt-vazamento-de-dados",
    ],
  },
  {
    id: "dt-target-encoding-out-of-fold",
    category: "dt-ml-classico-e-validacao",
    level: "pleno",
    question:
      "Você tem uma coluna categórica com 4.000 códigos de município. One-hot encoding explode a dimensionalidade, mas calcular a média do alvo por município no dataset inteiro gera sobreajuste severo. Como aplicar target encoding com segurança?",
    answer: [
      "O target encoding deve ser calculado exclusivamente dentro de cada fold de treino (out-of-fold) usando suavização empírica (smoothing) que encolhe categorias raras em direção à média global do alvo. No `scikit-learn`, `TargetEncoder` já faz cross-fitting interno no conjunto de treino dentro do `Pipeline`.",
      "A armadilha é calcular a média do alvo antes do split ou sem suavização: municípios com 1 ou 2 linhas passam a copiar literalmente o rótulo daquela linha, levando o modelo a confiar numa feature que desaba em categorias pouco vistas ou inéditas no teste.",
    ],
    followUps: [
      "Como o pipeline deve codificar uma categoria que nunca apareceu durante o treino?",
      "Em quais modelos (lineares vs árvores) a codificação ordinal simples introduz viés artificial?",
    ],
    topicIds: ["dt-escalonamento-e-codificacao", "dt-pipelines-em-scikit-learn"],
  },
  {
    id: "dt-ausentes-mnar-indicador",
    category: "dt-ml-classico-e-validacao",
    level: "junior",
    question:
      "Num modelo de crédito ou monitoramento ambiental, 18% dos registros chegam com um campo numérico vazio. Por que simplesmente descartar essas linhas ou preencher com a mediana pode esconder um sinal valioso?",
    answer: [
      "Valores ausentes raramente são completamente aleatórios (MCAR). Em muitos domínios, o fato de o dado faltar é informativo (MNAR ou MAR): por exemplo, um sensor que falha justamente em tempestades extremas ou um solicitante sem histórico bancário. Descartar linhas introduz viés de seleção e quebra o modelo em produção quando novos vazios chegam.",
      "Dentro do `Pipeline`, a prática segura é imputar o valor usando apenas estatísticas do fold de treino e acrescentar uma coluna binária indicadora de ausência (`add_indicator=True`), permitindo que o modelo aproveite o sinal de falta de dado sem vazar informação.",
    ],
    followUps: [
      "Como árvores no LightGBM e XGBoost lidam nativamente com valores `NaN` durante as divisões?",
      "Em que caso a imputação iterativa (MICE) traz risco extra de custo ou instabilidade em produção?",
    ],
    topicIds: ["dt-valores-ausentes-e-imputacao", "dt-pipelines-em-scikit-learn"],
  },
  {
    id: "dt-curvas-aprendizado-diagnostico",
    category: "dt-ml-classico-e-validacao",
    level: "junior",
    question:
      "Seu modelo de Gradient Boosting está com erro de 0,04 no treino e 0,21 na validação. Outro colega sugere coletar mais features complexas. O que as curvas de aprendizado indicam fazer primeiro?",
    answer: [
      "A grande distância entre treino (0,04) e validação (0,21) caracteriza alta variância (sobreajuste). Adicionar ainda mais features complexas tende a piorar a memorização e ampliar essa lacuna.",
      "Antes de coletar mais colunas, convém olhar a curva de aprendizado com tamanho crescente de amostra: se a validação ainda melhora claramente conforme entram mais exemplos, mais dados ajudam; caso contrário, a prioridade é regularizar o modelo (reduzir `max_depth`, aumentar `min_child_samples`, aplicar subamostragem, reduzir taxa de aprendizado com parada antecipada ou podar features ruidosas).",
    ],
    followUps: [
      "Qual seria o diagnóstico e a ação se tanto o erro de treino quanto o de validação estacionassem altos em 0,22?",
      "Por que otimizar dezenas de hiperparâmetros com Optuna sem validação aninhada pode gerar sobreajuste na própria validação?",
    ],
    topicIds: [
      "dt-vies-variancia-e-curvas-de-aprendizado",
      "dt-gradient-boosting-xgboost-lightgbm",
      "dt-otimizacao-de-hiperparametros",
    ],
  },
  {
    id: "dt-random-forest-vs-gbdt",
    category: "dt-ml-classico-e-validacao",
    level: "pleno",
    question:
      "Em dados tabulares, por que Random Forest e Gradient Boosting (XGBoost/LightGBM) erram de formas diferentes, e quando você prefere um ao outro?",
    answer: [
      "Random Forest constrói árvores profundas e independentes via bootstrap (bagging) para reduzir variância pela média; ele costuma ser robusto a hiperparâmetros fora do ótimo e menos sensível a ruído moderado, mas mantém viés mais alto em relações complexas e gera arquivos pesados.",
      "Gradient Boosting constrói árvores rasas em sequência, cada uma ajustando os resíduos (gradientes) da anterior para reduzir viés. Em tabelas estruturadas ele frequentemente atinge menor erro e inferência mais rápida, mas exige regularização cuidadosa (taxa de aprendizado, profundidade, `min_child_weight` e parada antecipada) para não memorizar ruído ou outliers.",
    ],
    followUps: [
      "Por que a importância de variáveis baseada em redução de impureza (Gini) engana quando há variáveis contínuas ou de alta cardinalidade?",
      "Qual a diferença entre crescimento por nível (level-wise) e por folha (leaf-wise) no LightGBM?",
    ],
    topicIds: ["dt-bagging-e-random-forest", "dt-gradient-boosting-xgboost-lightgbm"],
  },

  // ------------------------------------------------ dt-avaliacao-calibracao-e-vies (7)
  {
    id: "dt-roc-auc-vs-pr-auc",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "junior",
    question:
      "Num problema de detecção de falhas raras (0,5% de positivos), o modelo A tem ROC-AUC de 0,96 e o modelo B tem 0,94, mas o B vence em PR-AUC. Qual você escolhe e por quê?",
    answer: [
      "Em classes muito desbalanceadas, a curva ROC coloca a taxa de falsos positivos (`FP / (FP + TN)`) no eixo horizontal. Como o número de verdadeiros negativos (`TN`) é gigantesco, milhares de falsos alarmes movem muito pouco essa taxa e deixam a ROC-AUC otimista.",
      "A curva Precision-Recall (PR-AUC) ignora os verdadeiros negativos e concentra o foco exatamente na qualidade dos alertas positivos. Se o negócio age sobre o topo da fila de alertas, o modelo B com maior PR-AUC entrega muito menos desperdício operacional para a mesma revocação.",
    ],
    followUps: [
      "Qual é o valor de linha de base de um classificador aleatório na ROC-AUC versus na PR-AUC?",
      "Quando uma alta PR-AUC ainda não basta e você precisa checar a calibração das probabilidades?",
    ],
    topicIds: ["dt-classes-desbalanceadas-e-limiares", "dt-metricas-de-erro-do-zero"],
  },
  {
    id: "dt-smote-distorce-calibracao",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "pleno",
    question:
      "Um colega aplicou SMOTE para deixar as classes 50/50 antes de treinar um classificador de risco e agora usa a saída `predict_proba` como probabilidade real de inadimplência. Qual é o problema oculto?",
    answer: [
      "Reamostrar o treino (oversampling, undersampling ou SMOTE) altera artificialmente a taxa base (priori) vista pelo modelo. Mesmo que a ordenação dos casos continue parecida, as probabilidades previstas ficam sistematicamente infladas e deixam de refletir a frequência real do evento na população.",
      "Além disso, aplicar SMOTE fora da validação cruzada vaza exemplos sintéticos parecidos entre treino e validação. Em decisões sensíveis a custo, geralmente é mais limpo treinar na distribuição original (ou calibrar a saída depois com Platt scaling/isotônica) e escolher o limiar ótimo diretamente pela matriz de custos.",
    ],
    followUps: [
      "Se você realmente usar reamostragem no treino, como recalibrar as probabilidades para a prevalência original?",
      "Por que mover o limiar de 0,5 para um valor derivado da matriz de custos resolve muitos casos sem tocar nos dados de treino?",
    ],
    topicIds: ["dt-classes-desbalanceadas-e-limiares", "dt-calibracao-de-probabilidades"],
  },
  {
    id: "dt-ordenacao-vs-calibracao",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "pleno",
    question:
      "Um modelo tem ROC-AUC excelente (0,92), mas o Brier score está ruim. Em quais decisões de negócio isso é inofensivo e em quais gera prejuízo direto?",
    answer: [
      "Se a única decisão for ordenar uma lista e ligar para os 100 primeiros casos do dia, a ordenação (AUC) pode bastar, pois qualquer transformação monotônica preserva o ranking. Porém, sempre que a probabilidade entra em contas de valor esperado — precificação de seguro, limite de crédito, reserva de estoque ou regra de custo `p * perda > custo_acao` — probabilidades descalibradas levam a decisões erradas.",
      "Para corrigir, avalia-se o diagrama de confiabilidade e aplica-se calibração pós-treino num conjunto separado daquele usado para ajustar o modelo: Platt scaling (sigmoide) quando há poucos dados e distorção monotônica suave, ou regressão isotônica quando há amostra grande o bastante para evitar sobreajuste.",
    ],
    followUps: [
      "Por que calibrar usando os mesmos dados em que o XGBoost foi treinado piora a calibração em produção?",
      "Qual a diferença entre Brier score e log-loss ao penalizar previsões muito confiantes e erradas?",
    ],
    topicIds: ["dt-calibracao-de-probabilidades"],
  },
  {
    id: "dt-shap-nao-e-causalidade",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "pleno",
    question:
      "O gráfico SHAP mostra que “número de ligações ao suporte” é o maior preditor de cancelamento. Um gestor propõe bloquear ligações ao suporte para reduzir churn. Onde está a falha de raciocínio?",
    answer: [
      "Valores SHAP explicam como o modelo combinou associações presentes nos dados para produzir uma pontuação; eles não medem o efeito causal de intervir numa variável. Clientes insatisfeitos ligam mais para o suporte antes de cancelar — a insatisfação (causa latente) gera tanto as ligações quanto o cancelamento.",
      "Bloquear o suporte não remove a causa do problema e tende a agravar o cancelamento. Para decidir intervenções no mundo real, é preciso modelagem causal (DAGs, experimentos A/B ou quase-experimentos), usando SHAP apenas para auditar o modelo, detectar vazamentos e explicar pontuações.",
    ],
    followUps: [
      "O que acontece com os valores SHAP quando duas variáveis de entrada são fortemente correlacionadas?",
      "Quando a importância por permutação na validação é mais informativa do que a importância interna das árvores?",
    ],
    topicIds: ["dt-interpretabilidade-shap-e-pdp", "dt-grafos-causais-e-confundimento"],
  },
  {
    id: "dt-analise-de-fatias-media-esconde",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "junior",
    question:
      "Seu classificador melhorou o F1 global de 0,81 para 0,85 após uma nova rodada de features. Por que você ainda não deve colocá-lo em produção sem fatiar os erros?",
    answer: [
      "Métricas globais são dominadas pelos subgrupos mais volumosos e escondem regressões graves em fatias menores e críticas — como regiões rurais, clientes novos, dispositivos antigos ou faixas extremas de valor. Um ganho de 4 pontos na média pode vir acompanhado de queda severa numa fatia prioritária.",
      "A análise sistemática de erros fatiando precisão, revocação, calibração e volume de falsos negativos por subgrupo revela onde o modelo realmente ganhou e onde precisa de mais dados, revisão de rótulo ou feature específica antes da publicação.",
    ],
    followUps: [
      "Como você diferencia um erro causado por falta de capacidade do modelo de um erro causado por rótulo ruidoso?",
      "Quais fatias você colocaria como portão obrigatório em testes automatizados antes do deploy?",
    ],
    topicIds: ["dt-analise-de-erros-e-fatias", "dt-testes-para-sistemas-de-ml"],
  },
  {
    id: "dt-predicao-conformal-cobertura",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "pleno",
    question:
      "Qual vantagem prática a predição conformal oferece frente a intervalos paramétricos clássicos ao quantificar a incerteza de um regressor em produção?",
    answer: [
      "Intervalos paramétricos assumem distribuições específicas para os resíduos (como normalidade e homoscedasticidade) que frequentemente falham em dados reais com caudas pesadas ou heteroscedasticidade. A predição conformal usa os resíduos absolutos (ou quantílicos) medidos num conjunto de calibração separado para construir intervalos com garantia de cobertura marginal em amostra finita, sem depender da família do modelo.",
      "A condição essencial é a permutabilidade (exchangeability) entre os dados de calibração e os novos dados. Quando há data drift ou mudança estrutural temporal, a cobertura empírica pode cair e precisa ser monitorada e recalibrada com dados recentes.",
    ],
    followUps: [
      "Por que a predição conformal baseada em regressão quantílica (CQR) lida melhor com incerteza variável entre regiões do espaço de entrada?",
      "Como a largura do intervalo conformal ajuda a decidir quando encaminhar um caso para revisão humana?",
    ],
    topicIds: ["dt-incerteza-e-predicao-conformal"],
  },
  {
    id: "dt-equidade-proxy-impossibilidade",
    category: "dt-avaliacao-calibracao-e-vies",
    level: "pleno",
    question:
      "Para evitar discriminação num modelo de crédito, a equipe simplesmente removeu a coluna de gênero e região da tabela de treino. Por que isso não garante equidade e qual dilema existe entre as métricas?",
    answer: [
      "Remover o atributo sensível (“cegueira de atributo”) não elimina o viés porque outras variáveis — como CEP, tipo de ocupação, padrão de consumo ou histórico de agência — funcionam como proxies altamente correlacionados. Além disso, o próprio rótulo histórico pode refletir decisões enviesadas do passado.",
      "Outro ponto crítico é o teorema da impossibilidade: quando as taxas base diferem entre grupos, não é matematicamente possível satisfazer simultaneamente calibração por grupo, paridade demográfica e igualdade de taxas de erro (FP e FN). A equipe precisa medir explicitamente as disparidades (por exemplo, com Fairlearn), escolher a métrica alinhada ao contexto legal e ético e documentar os trade-offs no Model Card.",
    ],
    followUps: [
      "Em que situação igualdade de oportunidades (mesma taxa de verdadeiros positivos) faz mais sentido do que paridade demográfica?",
      "Como auditar se um modelo treinado sem atributo sensível ainda gera impacto desproporcional entre subgrupos?",
    ],
    topicIds: ["dt-equidade-e-vies-algoritmico", "dt-governanca-privacidade-e-model-cards"],
  },

  // ------------------------------------------------ dt-series-e-nao-supervisionado (7)
  {
    id: "dt-serie-temporal-kfold-aleatorio",
    category: "dt-series-e-nao-supervisionado",
    level: "junior",
    question:
      "Um modelo LightGBM para previsão de demanda semanal foi validado com k-fold aleatório de 5 partes e atingiu erro baixíssimo, mas falhou nas primeiras semanas em produção. Por quê?",
    answer: [
      "Em séries temporais, o k-fold aleatório permite que o modelo use observações do futuro (ex.: semanas 12 e 14) para prever a semana 13, além de vazar médias móveis e tendências de períodos posteriores. O modelo aprende interpolação em vez de extrapolação para o futuro.",
      "A validação correta usa backtesting temporal com janela expansiva ou deslizante respeitando o horizonte real de previsão (e incluindo `gap` quando o rótulo demora para fechar), sempre comparando contra uma linha de base ingênua sazonal via MASE ou WAPE.",
    ],
    followUps: [
      "Quando você prefere janela deslizante em vez de janela expansiva no backtesting?",
      "Por que o MAPE explode ou fica indefinido em produtos com dias de venda zero, e o que usar no lugar?",
    ],
    topicIds: ["dt-validacao-e-metricas-temporais", "dt-ml-para-series-temporais"],
  },
  {
    id: "dt-ets-sarimax-vs-gbdt-global",
    category: "dt-series-e-nao-supervisionado",
    level: "pleno",
    question:
      "Você precisa prever a demanda diária de 5.000 itens com promoções, feriados e itens novos com pouco histórico. Quando escolher modelos estatísticos (ETS/SARIMAX) versus um modelo tabular global (LightGBM)?",
    answer: [
      "Modelos locais como ETS e SARIMAX ajustam uma série por vez: brilham quando há poucas séries longas, padrão sazonal limpo e necessidade de decomposição transparente ou intervalos paramétricos. Porém, falham em itens recém-lançados (sem histórico) e não compartilham padrões de promoção entre produtos.",
      "Um modelo global em LightGBM treina simultaneamente sobre os 5.000 itens usando lags seguros, variáveis de calendário, preço/promoção e atributos de categoria, aprendendo efeitos transversais e lidando melhor com partida a frio. Uma armadilha conhecida das árvores é não extrapolar tendências lineares fora da faixa vista no treino — o que pode exigir diferenciação ou remoção prévia de tendência.",
    ],
    followUps: [
      "Qual a diferença prática entre previsão multi-passo recursiva e previsão direta em GBDT?",
      "Como você testa se a série precisa de diferenciação antes de ajustar um ARIMA/SARIMAX?",
    ],
    topicIds: [
      "dt-suavizacao-exponencial-e-ets",
      "dt-estacionariedade-e-sarimax",
      "dt-ml-para-series-temporais",
    ],
  },
  {
    id: "dt-previsao-quantilica-vs-media",
    category: "dt-series-e-nao-supervisionado",
    level: "pleno",
    question:
      "Num sistema de reposição de estoque, faltar produto custa cinco vezes mais do que manter uma unidade parada por uma semana. Por que prever apenas a demanda média gera prejuízo sistemático?",
    answer: [
      "Prever a média minimiza o erro quadrático (MSE), que trata falta e excesso como igualmente custosos. Quando os custos são assimétricos, pedir exatamente a média leva a rupturas frequentes nos dias de pico.",
      "Usando regressão quantílica (pinball loss), você prevê diretamente o quantil alinhado à razão de custos — por exemplo, o quantil P83 (`5 / (5 + 1)`). Se houver hierarquia (loja, centro de distribuição e região), aplica-se reconciliação hierárquica para garantir que as previsões somem com coerência entre níveis.",
    ],
    followUps: [
      "O que é cruzamento de quantis (ex.: P90 menor que P50) e como evitar ou corrigir?",
      "Quando a reconciliação MinT costuma superar abordagens puramente bottom-up ou top-down?",
    ],
    topicIds: ["dt-previsao-probabilistica-e-hierarquica"],
  },
  {
    id: "dt-kmeans-armadilhas-escala-forma",
    category: "dt-series-e-nao-supervisionado",
    level: "junior",
    question:
      "Você rodou K-Means sobre uma tabela com idade (18 a 80) e faturamento anual (0 a 500.000) e encontrou grupos perfeitamente separados, mas só pelo faturamento. O que deu errado e quando K-Means deixa de servir?",
    answer: [
      "O K-Means minimiza a distância euclidiana quadrática aos centroides. Sem padronização prévia, a variável com maior magnitude (faturamento) domina completamente a distância e torna a idade irrelevante. Além disso, outliers extremos puxam centroides e distorcem clusters inteiros.",
      "Mesmo após escalonar (ou usar transformação log/robusta), o K-Means pressupõe grupos aproximadamente esféricos e de tamanho parecido e obriga todo ponto a pertencer a algum cluster. Para formas irregulares, densidades variáveis ou presença de ruído explícito, HDBSCAN ou modelos de mistura gaussiana (GMM) são escolhas mais adequadas.",
    ],
    followUps: [
      "Por que o índice de silhueta alto sozinho não prova que a segmentação faz sentido para o negócio?",
      "Como você usa BIC/AIC para escolher o número de componentes num GMM?",
    ],
    topicIds: ["dt-agrupamento-kmeans-e-hierarquico", "dt-agrupamento-por-densidade-e-misturas"],
  },
  {
    id: "dt-pca-vs-umap-tsne",
    category: "dt-series-e-nao-supervisionado",
    level: "junior",
    question:
      "Um colega usou t-SNE para reduzir 60 variáveis a 2 dimensões, mediu a distância entre dois grupos no gráfico para concluir que são muito diferentes e ainda colocou as 2 coordenadas como features fixas num modelo em produção. Quais dois erros foram cometidos?",
    answer: [
      "Primeiro, t-SNE e UMAP preservam vizinhanças locais, mas distorcem distâncias globais e tamanhos de clusters conforme hiperparâmetros como `perplexity` ou `n_neighbors`; medir distâncias entre ilhas separadas no gráfico produz conclusões falsas.",
      "Segundo, t-SNE não aprende uma função paramétrica estável para projetar novos dados em produção. Quando o objetivo é compressão reprodutível, remoção de colinearidade ou pré-processamento dentro de um `Pipeline`, PCA (ajustado só no treino) é determinístico, linear e aplicável a novas observações via `transform`.",
    ],
    followUps: [
      "Por que você precisa escalonar as variáveis antes de aplicar PCA?",
      "Como decidir quantos componentes principais manter usando variância explicada e desempenho na validação?",
    ],
    topicIds: ["dt-reducao-de-dimensionalidade", "dt-autovalores-e-decomposicao-svd"],
  },
  {
    id: "dt-deteccao-anomalias-sem-rotulo",
    category: "dt-series-e-nao-supervisionado",
    level: "pleno",
    question:
      "Você precisa detectar falhas em sensores industriais usando Isolation Forest sem ter milhares de falhas rotuladas. Como avalia se o detector realmente funciona antes de ativar alertas?",
    answer: [
      "Treinar um detector não supervisionado sem nenhuma avaliação leva facilmente a tempestades de falsos alarmes. Mesmo sem grande volume de rótulos para treino, é essencial construir um pequeno conjunto de validação rotulado combinando incidentes históricos confirmados e falhas sintéticas fisicamente realistas (sensor congelado, pico impossível, deriva).",
      "Com esse conjunto, mede-se PR-AUC e principalmente a precisão no volume diário de alertas que a equipe consegue investigar (ex.: top-k alertas por dia), além de revisar se o parâmetro de contaminação e o limiar de escore respeitam o orçamento de investigação da operação.",
    ],
    followUps: [
      "Qual a diferença entre detecção de anomalias (outliers misturados no treino) e detecção de novidade (treino apenas com comportamento normal)?",
      "Quando Local Outlier Factor (LOF) supera Isolation Forest?",
    ],
    topicIds: ["dt-deteccao-de-anomalias"],
  },
  {
    id: "dt-recomendacao-partida-a-frio-vies",
    category: "dt-series-e-nao-supervisionado",
    level: "pleno",
    question:
      "Um recomendador por filtragem colaborativa (fatoração de matrizes) tem ótimo NDCG offline nos itens populares, mas deixa itens recém-lançados invisíveis e falha para usuários novos. Como diagnosticar e resolver?",
    answer: [
      "A filtragem colaborativa pura depende de interações históricas; sem cliques ou compras, itens e usuários novos sofrem o problema de partida a frio (cold start). Além disso, métricas offline sobre logs históricos sofrem viés de popularidade e viés de posição: o modelo ganha pontos recomendando o que já aparecia no topo da página.",
      "Na prática, combina-se fatoração de matrizes com sinais de conteúdo (atributos do item/usuário ou modelos híbridos de duas torres/ranqueamento), aplica-se desponderação por propensão ou exploração controlada para itens novos e avalia-se cobertura de catálogo e novidade junto de Recall@k e NDCG@k.",
    ],
    followUps: [
      "Por que feedback implícito (cliques, visualizações) exige formulação diferente de notas explícitas de 1 a 5 estrelas?",
      "Qual a diferença entre abordagens pointwise, pairwise e listwise em Learning to Rank?",
    ],
    topicIds: ["dt-sistemas-de-recomendacao-classicos", "dt-ranqueamento-e-avaliacao-offline"],
  },

  // ------------------------------------------------ dt-deep-learning-e-nlp (6)
  {
    id: "dt-dl-vs-gbdt-tabular",
    category: "dt-deep-learning-e-nlp",
    level: "junior",
    question:
      "Você tem uma tabela estruturada com 40.000 linhas e 35 colunas numéricas e categóricas. Por que começar por uma rede neural densa (MLP) em PyTorch poucas vezes é a melhor primeira escolha?",
    answer: [
      "Em dados tabulares de tamanho pequeno ou médio, ensembles de árvores como LightGBM e XGBoost lidam nativamente com escalas heterogêneas, valores ausentes, limiares abruptos e interações não suaves, exigindo muito menos engenharia de arquitetura e tempo de ajuste para atingir desempenho forte.",
      "Redes neurais em PyTorch ganham vantagem clara quando os dados são não estruturados (imagens, texto, áudio), multimodais (texto + tabela juntos), em escala muito grande com aprendizado contínuo por mini-lotes ou quando a tarefa exige funções de perda e arquiteturas sob medida.",
    ],
    followUps: [
      "Se você decidir treinar uma MLP em dados tabulares, quais cuidados de pré-processamento são obrigatórios?",
      "Como combinar embeddings aprendidos de texto com features tabulares sem causar vazamento?",
    ],
    topicIds: ["dt-redes-neurais-e-backpropagation", "dt-gradient-boosting-xgboost-lightgbm"],
  },
  {
    id: "dt-pytorch-bugs-silenciosos",
    category: "dt-deep-learning-e-nlp",
    level: "junior",
    question:
      "Seu laço de treino em PyTorch roda sem erro de execução, mas a perda oscila de forma estranha e a métrica na validação muda a cada rodada mesmo com o modelo já salvo. Quais bugs silenciosos você verifica primeiro?",
    answer: [
      "Os três culpados mais frequentes no laço do PyTorch são: esquecer `optimizer.zero_grad()` (acumulando gradientes entre lotes), esquecer `model.eval()` na avaliação (deixando `Dropout` ativo e `BatchNorm` atualizando estatísticas de lote) e passar logits já transformados por `softmax` para `CrossEntropyLoss` (que aplica `log_softmax` internamente).",
      "Outro descuido comum é omitir `torch.no_grad()` na inferência/validação, desperdiçando memória ao construir o grafo computacional sem necessidade. Um teste de sanidade rápido — tentar sobreajustar intencionalmente um único mini-lote de 16 exemplos até perda próxima de zero — pega a maior parte desses bugs em segundos.",
    ],
    followUps: [
      "Como garantir reprodutibilidade razoável em PyTorch ao dividir lotes com `DataLoader`?",
      "Qual a diferença entre salvar `model.state_dict()` e serializar o objeto `model` inteiro com `torch.save`?",
    ],
    topicIds: ["dt-pytorch-tensores-e-laco-de-treino"],
  },
  {
    id: "dt-estabilidade-gradientes-dl",
    category: "dt-deep-learning-e-nlp",
    level: "pleno",
    question:
      "Durante o treino de uma rede neural profunda, a perda vira `NaN` na terceira época. Qual diagnóstico sistemático você segue para estabilizar o treino?",
    answer: [
      "Perda `NaN` costuma vir de explosão de gradientes, taxa de aprendizado alta demais, entrada com valores inválidos (`NaN`/`Inf` ou sem normalização) ou instabilidade numérica em logaritmos/divisões na função de perda.",
      "O diagnóstico verifica primeiro os dados de entrada, reduz a taxa de aprendizado com aquecimento (warmup) e agendador, aplica recorte de gradiente (`clip_grad_norm_`), confere inicialização adequada (He para ReLU, Xavier para tangente/sigmoide) e checa camadas de normalização (`BatchNorm`/`LayerNorm`) e `AdamW` com `weight_decay` desacoplado.",
    ],
    followUps: [
      "Por que `LayerNorm` costuma ser preferido a `BatchNorm` em sequências de texto e lotes muito pequenos?",
      "Qual é a diferença prática entre regularização L2 clássica no Adam e weight decay desacoplado no AdamW?",
    ],
    topicIds: ["dt-regularizacao-e-estabilidade-em-dl"],
  },
  {
    id: "dt-cnn-transfer-learning-poucas-imagens",
    category: "dt-deep-learning-e-nlp",
    level: "junior",
    question:
      "Você tem apenas 1.500 imagens rotuladas para classificar 6 tipos de defeito em peças. Por que treinar uma CNN grande do zero costuma fracassar e como conduzir transferência de aprendizado?",
    answer: [
      "Uma CNN profunda tem milhões de parâmetros; com 1.500 imagens, ela memoriza fundo, iluminação e ruído das fotos em vez de aprender bordas, texturas e formas generalizáveis.",
      "A estratégia padrão é partir de um backbone pré-treinado, congelar inicialmente as camadas convolucionais para treinar apenas a nova cabeça classificadora com aumento de dados realista (aplicado só no treino), e depois descongelar gradualmente os blocos finais com taxa de aprendizado bem menor para ajuste fino.",
    ],
    followUps: [
      "Que tipo de data augmentation pode destruir o rótulo da imagem em vez de ajudar?",
      "Como verificar se a CNN está olhando para o defeito real e não para uma marca d'água ou cor do fundo?",
    ],
    topicIds: ["dt-redes-convolucionais-e-visao"],
  },
  {
    id: "dt-tfidf-vs-encoder-transformer",
    category: "dt-deep-learning-e-nlp",
    level: "pleno",
    question:
      "Você precisa classificar 80.000 chamados técnicos curtos em português em 12 categorias com orçamento apertado de latência em CPU. Como decide entre TF-IDF + regressão logística e ajustar um encoder tipo BERT?",
    answer: [
      "Sempre começo medindo TF-IDF (com n-gramas de palavras ou caracteres para lidar com erros de digitação) + regressão logística ou SVM linear na mesma validação estratificada. Em classificação por assunto com vocabulário técnico distintivo, esse modelo treina em segundos, roda em milissegundos na CPU e já entrega um teto surpreendentemente alto.",
      "Só justifico ajustar um encoder Transformer pré-treinado (BERT/DeBERTa) quando a análise de erros mostra falhas ligadas a contexto, negação, paráfrase ou ambiguidade semântica que saco de palavras não captura — e mesmo assim comparo o ganho real de macro-F1 contra o custo de latência, memória e possível destilação/ONNX.",
    ],
    followUps: [
      "Por que `TfidfVectorizer` precisa estar dentro do `Pipeline` da validação cruzada e não ajustado no corpus inteiro?",
      "Em quais tarefas de NLP clássico n-gramas de caracteres superam n-gramas de palavras?",
    ],
    topicIds: [
      "dt-nlp-classico-e-representacoes-de-texto",
      "dt-transformers-para-classificacao-e-ajuste",
    ],
  },
  {
    id: "dt-ajuste-fino-encoder-sobreajuste",
    category: "dt-deep-learning-e-nlp",
    level: "pleno",
    question:
      "Ao ajustar um encoder Transformer pré-treinado num conjunto pequeno de 2.000 textos, a perda de treino cai a zero na segunda época enquanto a validação piora. Quais ajustes específicos de fine-tuning corrigem isso?",
    answer: [
      "Encoders pré-treinados têm alta capacidade e sofrem esquecimento catastrófico ou sobreajuste rápido com taxas de aprendizado típicas de treino do zero. O ajuste fino pede taxa de aprendizado bem menor (na faixa de `1e-5` a `5e-5`), warmup linear curto, poucas épocas (geralmente 2 a 4), `weight_decay` e avaliação frequente com seleção do melhor checkpoint.",
      "Também vale conferir se o truncamento de tokens (`max_length`) não está cortando a parte decisiva dos documentos e se há textos duplicados ou quase idênticos vazando entre treino e validação.",
    ],
    followUps: [
      "Quando congelar o encoder e treinar apenas um classificador sobre os embeddings extraídos é melhor do que ajustar todos os pesos?",
      "Como o desbalanceamento de classes deve ser tratado na perda do ajuste fino de classificação?",
    ],
    topicIds: [
      "dt-transformers-para-classificacao-e-ajuste",
      "dt-regularizacao-e-estabilidade-em-dl",
    ],
  },

  // ------------------------------------------------ dt-causalidade-e-experimentos (6)
  {
    id: "dt-srm-experimento-ab",
    category: "dt-causalidade-e-experimentos",
    level: "junior",
    question:
      "Um teste A/B configurado para divisão 50/50 terminou com 51.400 usuários no controle e 48.600 no tratamento, e a variante teve conversão 4% maior. Você recomenda o lançamento?",
    answer: [
      "Não antes de investigar o Sample Ratio Mismatch (SRM). Num sorteio justo 50/50 com 100.000 usuários, uma diferença de 2.800 usuários tem probabilidade praticamente nula por acaso (teste qui-quadrado com `p < 1e-18`), sinalizando erro na atribuição, perda seletiva de telemetria, redirecionamento quebrado ou bot filtrado só em um braço.",
      "Enquanto a causa do SRM não for encontrada e corrigida, qualquer estimativa de ganho de 4% é inválida porque os grupos deixaram de ser comparáveis. A checagem de SRM deve ser automática e anterior à leitura das métricas de negócio.",
    ],
    followUps: [
      "Quais são as causas de engenharia mais comuns para um SRM aparecer em experimentos web ou mobile?",
      "O que fazer se a métrica principal subir, mas uma métrica guardrail (como latência ou taxa de erro) degradar?",
    ],
    topicIds: ["dt-experimentos-ab-rigor-estatistico"],
  },
  {
    id: "dt-espiar-teste-ab-sequencial",
    category: "dt-causalidade-e-experimentos",
    level: "junior",
    question:
      "O gerente olha o painel do teste A/B todo dia e, no quarto dia, ao ver `p = 0,03`, pede para encerrar e lançar imediatamente. Qual erro estatístico ocorre e quais são as duas saídas corretas?",
    answer: [
      "Olhar repetidamente um teste de horizonte fixo e parar assim que `p < 0,05` (peeking) infla drasticamente a taxa real de falsos positivos, que pode facilmente passar de 5% para mais de 20% ao longo de duas semanas. Além disso, 4 dias não cobrem um ciclo semanal completo de comportamento.",
      "Há duas saídas válidas: manter o teste de horizonte fixo respeitando o tamanho amostral e o prazo mínimo calculados antes do início (pelo menos 1 a 2 ciclos semanais), ou adotar desde o desenho um teste sequencial sempre válido (como mSPRT ou fronteiras de gasto de alfa) que ajusta os limites para monitoramento contínuo.",
    ],
    followUps: [
      "Como o efeito novidade pode gerar um ganho inicial falso mesmo num experimento sem peeking?",
      "Quando a unidade de randomização precisa ser uma região ou loja (cluster) em vez do usuário individual?",
    ],
    topicIds: ["dt-experimentos-ab-rigor-estatistico", "dt-testes-de-hipotese-e-poder"],
  },
  {
    id: "dt-cuped-reducao-variancia",
    category: "dt-causalidade-e-experimentos",
    level: "pleno",
    question:
      "Seus experimentos A/B demoram cinco semanas para atingir poder estatístico suficiente. Como o CUPED acelera a detecção sem enviesar o experimento, e qual cuidado evita vazamento nele?",
    answer: [
      "O CUPED (Controlled-Experiment Using Pre-Experiment Data) usa uma covariável correlacionada com a métrica alvo — geralmente a própria métrica do usuário medida antes do início do teste — para subtrair a parcela de variação explicada pelo histórico individual (`Y_cuped = Y - theta * (X - media(X))`). Quanto maior a correlação pré/pós, menor a variância residual e menor a amostra necessária.",
      "A regra inviolável é que a covariável `X` não pode ter sido afetada pelo tratamento; usar qualquer variável coletada após a exposição enviesa o efeito estimado. Além disso, usuários novos sem histórico prévio devem receber tratamento consistente (ex.: imputação pela média global) igual nos dois braços.",
    ],
    followUps: [
      "Por que estimar `theta` usando os dados combinados de controle e tratamento (ou de forma cruzada) evita viés?",
      "Quando faz sentido usar multi-armed bandits (como Thompson Sampling) em vez de um teste A/B clássico?",
    ],
    topicIds: ["dt-reducao-de-variancia-e-bandits"],
  },
  {
    id: "dt-dag-colisor-mediador",
    category: "dt-causalidade-e-experimentos",
    level: "pleno",
    question:
      "Num estudo observacional para estimar o efeito de um curso de capacitação sobre a produtividade, alguém decidiu colocar todas as 40 colunas disponíveis como variáveis de controle na regressão. Por que controlar tudo pode piorar a estimativa causal?",
    answer: [
      "No arcabouço de grafos causais (DAGs), só devemos ajustar para confundidores que abrem caminhos backdoor entre tratamento e resultado. Controlar um mediador (uma variável causada pelo tratamento que leva ao resultado) bloqueia parte do efeito causal verdadeiro que você queria medir.",
      "Pior ainda, condicionar num colisor (efeito comum do tratamento e de outro fator que afeta o resultado, ou uma variável de seleção pós-tratamento) abre um caminho espúrio entre variáveis independentes e cria viés onde não existia. O conjunto de ajuste precisa sair do DAG do domínio, nunca de jogar todas as colunas na regressão.",
    ],
    followUps: [
      "Dê um exemplo cotidiano de viés de colisor (viés de seleção) em dados de produto ou saúde.",
      "O que muda quando existe um confundidor não observado que não está na sua base de dados?",
    ],
    topicIds: ["dt-grafos-causais-e-confundimento"],
  },
  {
    id: "dt-ipw-positividade-duplamente-robusto",
    category: "dt-causalidade-e-experimentos",
    level: "pleno",
    question:
      "Você estimou o efeito causal de um desconto usando ponderação por probabilidade inversa (IPW), mas alguns clientes receberam escore de propensão de 0,002 e os resultados explodiram. O que violou a suposição do método e como mitigar?",
    answer: [
      "Escores de propensão próximos de 0 ou 1 violam a suposição de positividade (sobreposição): há perfis de clientes que praticamente nunca recebem ou sempre recebem o tratamento. No IPW, dividir por `0,002` atribui peso 500 a uma única observação, fazendo a variância disparar e tornando a estimativa refém de poucos registros.",
      "A correção começa inspecionando a sobreposição das distribuições de propensão e restringindo a inferência à região de suporte comum (ou usando pesos estabilizados/aparados com transparência sobre a subpopulação estimada). Combinar modelo de propensão e modelo de resultado num estimador duplamente robusto (AIPW) traz proteção extra: basta um dos dois modelos estar bem especificado.",
    ],
    followUps: [
      "Como você verifica após o pareamento ou IPW se as covariáveis realmente ficaram balanceadas entre tratados e controles?",
      "Por que ter um modelo de propensão com AUC de 0,99 é má notícia em inferência causal?",
    ],
    topicIds: ["dt-pareamento-e-propensity-score"],
  },
  {
    id: "dt-did-tendencias-paralelas-uplift",
    category: "dt-causalidade-e-experimentos",
    level: "pleno",
    question:
      "Uma nova política foi ativada apenas no estado de Minas Gerais e você quer medir o impacto via Diferenças em Diferenças (DiD) usando São Paulo como controle. Qual suposição sustenta essa estimativa e como auditá-la?",
    answer: [
      "O DiD depende da suposição de tendências paralelas: na ausência da política, a trajetória média de Minas Gerais teria evoluído em paralelo à de São Paulo. Ela não exige que os dois estados tenham o mesmo nível inicial, mas falha se Minas já vinha crescendo em ritmo diferente ou se outra mudança simultânea afetou só um dos estados.",
      "Na prática, auditamos tendências pré-tratamento com um gráfico de estudo de evento (checando se os coeficientes antes da intervenção oscilam perto de zero) e rodamos testes de placebo em datas anteriores falsas. Se nenhum estado individual for um bom paralelo, o método de controle sintético combina vários estados não tratados para reproduzir a trajetória prévia.",
    ],
    followUps: [
      "Qual a diferença entre estimar o efeito médio (ATE) e modelar efeitos heterogêneos (CATE/uplift) para direcionar campanhas?",
      "Por que um modelo preditivo comum de churn não identifica automaticamente quem será retido por um cupom?",
    ],
    topicIds: [
      "dt-diferencas-em-diferencas-e-controle-sintetico",
      "dt-uplift-e-efeitos-heterogeneos",
    ],
  },

  // ------------------------------------------------ dt-mlops-e-sistemas (6)
  {
    id: "dt-training-serving-skew",
    category: "dt-mlops-e-sistemas",
    level: "junior",
    question:
      "Um modelo validado com excelente desempenho offline começou a gerar previsões absurdas na primeira hora após ir para a API de produção, embora os dados de entrada pareçam corretos. Como você investiga training-serving skew?",
    answer: [
      "Training-serving skew acontece quando as features calculadas no momento da inferência divergem daquelas usadas no treino — por exemplo, diferença na ordem de colunas, tratamento diferente de nulos, unidade trocada (metros vs centímetros), janela de agregação com fuso horário distinto ou pré-processamento reescrito manualmente fora do pipeline.",
      "Para investigar e prevenir, comparo linha a linha o vetor de features registrado em produção contra o vetor reconstruído offline para os mesmos eventos, empacoto pré-processamento e modelo no mesmo artefato (Pipeline/ONNX) e valido novos modelos em modo sombra antes de expor decisões reais.",
    ],
    followUps: [
      "Como um contrato de esquema estrito (ex.: Pydantic) na entrada da API reduz falhas silenciosas?",
      "Que tipo de teste unitário pega divergência entre a exportação ONNX e o modelo treinado em Python?",
    ],
    topicIds: [
      "dt-implantacao-segura-sombra-e-canario",
      "dt-empacotamento-e-servir-modelos",
      "dt-testes-para-sistemas-de-ml",
    ],
  },
  {
    id: "dt-data-drift-vs-concept-drift",
    category: "dt-mlops-e-sistemas",
    level: "junior",
    question:
      "Seu monitor disparou alerta de PSI alto numa variável de entrada (data drift), mas os rótulos verdadeiros só chegam 30 dias depois. Você dispara retreino automático imediatamente?",
    answer: [
      "Não automaticamente. Data drift significa mudança na distribuição das entradas `P(X)`, o que nem sempre degrada o desempenho (por exemplo, aumento sazonal esperado ou mudança numa feature pouco influente), enquanto concept drift é a mudança na relação `P(Y | X)`, que realmente invalida as fronteiras aprendidas.",
      "Antes de retreinar cegamente — o que pode piorar o modelo se a origem estiver quebrada —, investigo se houve bug no pipeline de dados, avalio o impacto na distribuição das pontuações previstas (prediction drift), acompanho métricas proxy rápidas e só aciono retreino com validação em portão de qualidade assim que houver rótulos representativos.",
    ],
    followUps: [
      "Qual a diferença entre PSI e teste KS para monitorar variáveis numéricas contínuas?",
      "Como monitorar calibração quando parte dos rótulos chega com atraso?",
    ],
    topicIds: ["dt-drift-e-monitoramento-de-modelos"],
  },
  {
    id: "dt-lote-vs-online-servir",
    category: "dt-mlops-e-sistemas",
    level: "junior",
    question:
      "Uma equipe quer colocar todos os seus modelos em APIs REST de baixa latência. Quais critérios determinam quando inferência em lote (batch) é muito superior a inferência online?",
    answer: [
      "Inferência em lote é mais simples, mais barata, mais fácil de auditar e elimina risco de indisponibilidade síncrona quando as previsões podem ser pré-calculadas periodicamente (ex.: risco diário de safra, recomendação de e-mail semanal, propensão mensal) e gravadas numa tabela ou cache de consulta rápida.",
      "Inferência online (ex.: FastAPI + ONNX Runtime) só se justifica quando a decisão depende de contexto gerado no exato instante da requisição — como antifraude no pagamento, ranqueamento de busca em tempo real ou alerta imediato de telemetria — e exige orçamento explícito de latência p95, fallback e monitoramento de serviço.",
    ],
    followUps: [
      "Por que exportar um modelo scikit-learn ou PyTorch para ONNX Runtime ajuda na inferência online?",
      "Qual fallback seguro você desenha caso a API de inferência online estoure o tempo limite?",
    ],
    topicIds: ["dt-empacotamento-e-servir-modelos", "dt-desenho-de-sistema-de-ml-no-quadro"],
  },
  {
    id: "dt-testes-comportamentais-ml",
    category: "dt-mlops-e-sistemas",
    level: "pleno",
    question:
      "Além de checar se a AUC no conjunto de teste não caiu, quais testes automatizados em `pytest` protegem um sistema de ML antes do deploy?",
    answer: [
      "Um sistema de ML precisa de quatro camadas de teste: contrato de esquema e faixas físicas nas entradas, teste de fumaça de treino (garantindo que o pipeline converge em amostra mínima sem `NaN`), testes comportamentais de invariância e direcionalidade (ex.: aumentar a temperatura ambiente não pode elevar a probabilidade prevista de geada) e portões de regressão por fatia crítica.",
      "Esses testes impedem que um bug sutil de feature ou regressão num subgrupo minoritário passe despercebido atrás de uma média global estável.",
    ],
    followUps: [
      "O que um teste de invariância verifica num modelo de classificação de texto ou crédito?",
      "Por que versionar dados (DVC) junto do código e do MLflow é indispensável para reproduzir falhas encontradas nesses testes?",
    ],
    topicIds: ["dt-testes-para-sistemas-de-ml", "dt-rastreamento-e-registro-de-experimentos"],
  },
  {
    id: "dt-feedback-loop-em-producao",
    category: "dt-mlops-e-sistemas",
    level: "pleno",
    question:
      "Seu modelo de fraude bloqueia automaticamente todas as transações com escore acima de 0,8. Seis meses depois, ao retreinar com os novos dados, o desempenho cai. Que mecanismo causou isso e como evitar?",
    answer: [
      "Trata-se de um feedback loop (viés de censura seletiva): como toda transação acima de 0,8 foi bloqueada, o sistema nunca observa se ela seria fraude ou legítima caso tivesse passado. O novo conjunto de treino fica enviesado apenas pelos casos que o modelo antigo deixou passar, criando pontos cegos crescentes.",
      "Para mitigar, reserva-se uma pequena fração controlada de tráfego exploratório ou revisão humana auditada para coletar rótulos verdadeiros na faixa limítrofe, registra-se explicitamente a política/ação aplicada em cada evento e aplica-se ponderação ou análise contrafactual antes de retreinar.",
    ],
    followUps: [
      "Como o modo sombra e a publicação canário ajudam a detectar esse tipo de efeito cedo?",
      "Como você explicaria esse risco de feedback loop numa entrevista de ML System Design?",
    ],
    topicIds: ["dt-implantacao-segura-sombra-e-canario", "dt-desenho-de-sistema-de-ml-no-quadro"],
  },
  {
    id: "dt-traduzir-metrica-em-impacto-lgpd",
    category: "dt-mlops-e-sistemas",
    level: "pleno",
    question:
      "Você tem um modelo novo que eleva a PR-AUC de 0,71 para 0,76, mas exige o dobro de infraestrutura e usa variáveis sensíveis de clientes. Como decide se ele deve ir para produção?",
    answer: [
      "Primeiro traduzo o ganho técnico de PR-AUC para impacto operacional usando a matriz de custos real e simulação da política de decisão: quantos falsos positivos a menos e quantos verdadeiros positivos a mais ocorrem no ponto de operação, e se esse ganho paga o custo extra de computação e manutenção.",
      "Em paralelo, verifico conformidade com a LGPD (minimização de dados, base legal e possibilidade de revisão de decisões automatizadas conforme o art. 20 da Lei 13.709/2018) e documento limites, fatias e riscos no Model Card. Se uma versão mais enxuta e auditável entrega quase o mesmo valor líquido sem expor dados sensíveis, ela vence na decisão de negócio.",
    ],
    followUps: [
      "O que um Model Card precisa conter para ser útil tanto para engenharia quanto para auditoria e negócio?",
      "Como você estrutura a resposta de uma pergunta aberta de ML System Design em 35 minutos?",
    ],
    topicIds: [
      "dt-traduzir-metrica-de-ml-em-impacto",
      "dt-governanca-privacidade-e-model-cards",
      "dt-desenho-de-sistema-de-ml-no-quadro",
    ],
  },
];
