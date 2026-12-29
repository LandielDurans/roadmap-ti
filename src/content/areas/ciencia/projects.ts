import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS: Project[] = [
  defineProject("dt-p01-linha-de-base-geada", {
    summary:
      "A primeira campanha da Rede Serra Clara: construir em SQLite uma tabela de treino de alertas de geada com corte temporal estrito e implementar em Python puro uma linha de base honesta (persistência e regra climática) avaliada por MAE, RMSE, precisão, revocação e F1.",
    extraTopicIds: [
      "dt-python-cientifico-do-zero",
      "dt-arquivos-e-tabelas-em-python",
      "dt-ambiente-cadernos-e-reprodutibilidade",
      "dt-separacao-treino-validacao-teste",
    ],
    components: [
      "Python 3 com ambiente virtual (`venv`), Git e biblioteca padrão (`csv`, `math`, `statistics`, `random`, `sqlite3`)",
      "Base sintética de leituras horárias das estações agroclimáticas da Rede Serra Clara (temperatura, umidade, vento, altitude e registro de geada)",
      "Consulta SQL em SQLite com funções de janela (`ROWS BETWEEN`) montando uma linha por `(talhao_id, data_referencia)` sem incluir o dia do evento",
      "Módulo Python puro de divisão temporal/por talhão e cálculo de métricas de regressão e classificação com sementes isoladas",
    ],
    withoutHardware:
      "Roda em qualquer computador com Python 3 e terminal, usando apenas a biblioteca padrão e `sqlite3` embutido, sem instalar pacotes externos nem usar conta em nuvem.",
    architecture: [
      "A unidade de previsão é `(talhao_id, data_referencia)` às 18h, prevendo se a temperatura mínima da madrugada seguinte cai abaixo de `2.0` °C; colunas medidas depois das 18h ficam proibidas na entrada.",
      "A tabela de treino é gerada por uma consulta SQL usando `ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING` para resumir os últimos três dias sem vazar a própria madrugada.",
      "A separação reserva os últimos dois meses do calendário exclusivamente para teste e isola um subconjunto de talhões inéditos para checar generalização espacial.",
      "Duas linhas de base em Python puro (persistência da madrugada anterior e regra simples de temperatura + umidade) estabelecem a régua mínima antes de qualquer modelo complexo.",
    ],
    deliverables: [
      {
        id: "tabela-treino-sql",
        text: "Script SQL que constrói a tabela de treino da Rede Serra Clara com corte temporal documentado e prova de unicidade da chave `(talhao_id, data_referencia)`.",
      },
      {
        id: "limpeza-python-puro",
        text: "Script em Python puro (`csv.DictReader`) descartando leituras fora da faixa física (`-20` a `55` °C) e tratando valores ausentes sem usar bibliotecas externas.",
      },
      {
        id: "divisor-e-metricas-zero",
        text: "Funções puras de divisão temporal e por talhão, mais implementação própria de MAE, RMSE, precisão, revocação e F1 tratando divisão por zero.",
      },
      {
        id: "relatorio-linha-de-base",
        text: "Tabela comparativa entre as linhas de base no conjunto de validação mostrando por que acurácia alta pode esconder revocação zero em noites raras de geada.",
      },
    ],
    proves:
      "Que você formula um problema preditivo sem vazar o futuro, constrói tabelas de treino em SQL e mede uma linha de base reproduzível em Python puro.",
    stretchGoals: [
      "Implementar a atualização bayesiana do alerta de geada para mostrar como a taxa de falsos alarmes varia entre inverno (alta prevalência) e primavera (baixa prevalência).",
      "Adicionar um verificador automático de integridade que falha a execução se qualquer atributo tiver data posterior à referência.",
    ],
  }),

  defineProject("dt-p02-otimizador-e-diagnostico-climatico", {
    summary:
      "Implementação vetorizada da descida do gradiente em NumPy para modelar o balanço térmico noturno das estações da Rede Serra Clara, acompanhada de preparação eficiente em pandas/Polars e painéis diagnósticos de resíduos e convergência.",
    extraTopicIds: [
      "dt-derivadas-gradientes-e-regra-da-cadeia",
      "dt-autovalores-e-decomposicao-svd",
    ],
    components: [
      "Python 3 com NumPy, pandas, Polars, Matplotlib e Seaborn em ambiente virtual versionado",
      "Conjunto sintético de séries horárias de radiação, vento, altitude e queda térmica noturna em 40 estações da Serra Clara",
      "Otimizador de regressão escrito em NumPy (lote inteiro e mini-lotes) com verificação numérica de gradiente",
      "Caderno diagnóstico gerando curvas de perda por taxa de aprendizado, gráficos de resíduos e QQ-plots",
    ],
    withoutHardware:
      "Executa em poucos segundos em qualquer máquina local com 4 GB de RAM, sem GPU nem serviços externos.",
    architecture: [
      "A preparação da matriz de features compara o consumo de memória e o tempo de execução entre pandas com tipos otimizados e avaliação preguiçosa em Polars.",
      "O gradiente analítico da função de perda quadrática é validado contra diferenças finitas numéricas antes de iniciar o treino.",
      "As atualizações de pesos usam operações matriciais vetorizadas e broadcasting no NumPy, medindo o ganho de tempo frente a uma versão equivalente com laços em Python.",
      "Os gráficos diagnósticos inspecionam resíduos por altitude, hora do dia e estação do ano para localizar onde o modelo linear falha sistematicamente.",
    ],
    deliverables: [
      {
        id: "preparacao-pandas-polars",
        text: "Comparativo medido de tempo e uso de memória ao montar a matriz climática em pandas (tipos reduzidos) e Polars (modo lazy).",
      },
      {
        id: "gradiente-verificado-numpy",
        text: "Implementação vetorizada da descida do gradiente (batch e SGD) validada por teste numérico de gradiente e benchmark contra laços Python.",
      },
      {
        id: "experimento-taxa-aprendizado",
        text: "Gráfico comparando convergência lenta, convergência estável e divergência para três taxas de aprendizado distintas.",
      },
      {
        id: "diagnostico-residuos",
        text: "Conjunto de figuras em Matplotlib/Seaborn (resíduos versus previsto, QQ-plot e distribuição condicional por altitude) com leitura escrita das falhas encontradas.",
      },
    ],
    proves:
      "Que você domina o cálculo numérico e a vetorização por trás do ajuste de parâmetros e sabe diagnosticar visualmente erros sistemáticos de um modelo.",
    stretchGoals: [
      "Aplicar decomposição SVD na matriz de sensores climáticos para medir quanto da variância é preservada com aproximação de posto baixo.",
      "Implementar busca de linha simples ou decaimento da taxa de aprendizado e comparar o número de iterações até convergir.",
    ],
  }),

  defineProject("dt-p03-inferencia-e-glm-agroclimatico", {
    summary:
      "Modelagem estatística da contagem mensal de ocorrências de pragas nos pomares da Rede Serra Clara usando testes de hipótese, reamostragem bootstrap, atualização bayesiana e modelos lineares generalizados (Poisson e Binomial Negativa).",
    extraTopicIds: ["dt-estimacao-e-verossimilhanca", "dt-testes-de-hipotese-e-poder"],
    components: [
      "Python 3 com SciPy, `statsmodels`, PyMC (ou implementação conjugada em NumPy/SciPy), NumPy e pandas",
      "Registro sintético de armadilhas de monitoramento por talhão, contagem de ocorrências, temperatura acumulada, chuva e área exposta (offset)",
      "Módulo de reamostragem bootstrap (percentil e BCa) e testes de permutação com semente fixa e 10.000 iterações",
      "Caderno de comparação entre regressão linear comum, GLM Poisson e GLM Binomial Negativa sob superdispersão",
    ],
    withoutHardware:
      "Roda localmente em CPU comum; o modelo bayesiano conjugado (Gama-Poisson) e cadeias curtas no PyMC executam em poucos minutos sem GPU.",
    architecture: [
      "As contagens por talhão incluem o logaritmo da área monitorada como `offset`, modelando corretamente a taxa de incidência por hectare.",
      "A hipótese de equidispersão (média igual à variância) do GLM Poisson é testada explicitamente; diante de superdispersão, o projeto compara Poisson contra Binomial Negativa.",
      "Diferenças entre manejos de pomares são avaliadas com teste de permutação, intervalos bootstrap e correção de Benjamini-Hochberg para múltiplas comparações.",
      "Um modelo bayesiano Gama-Poisson atualiza a taxa esperada de um talhão recém-plantado à medida que novas semanas de coleta chegam.",
    ],
    deliverables: [
      {
        id: "escolha-distribuicao-mle",
        text: "Ajuste por máxima verossimilhança comparando distribuições candidatas (Poisson, Binomial Negativa e Gama) com diagnóstico de aderência.",
      },
      {
        id: "bootstrap-e-permutacao",
        text: "Rotina com 10.000 reamostragens (semente documentada e validada com segunda semente) gerando intervalos de confiança e valores-p sem exigir normalidade.",
      },
      {
        id: "glm-superdispersao",
        text: "Comparação no `statsmodels` entre OLS, GLM Poisson e GLM Binomial Negativa mostrando erros-padrão, deviance e previsões válidas não negativas.",
      },
      {
        id: "atualizacao-bayesiana",
        text: "Curvas de priori e posteriori com intervalos de credibilidade mostrando o encolhimento da incerteza em talhões com poucas semanas de histórico.",
      },
    ],
    proves:
      "Que você escolhe modelos probabilísticos adequados ao processo gerador dos dados e quantifica incerteza inferencial sem depender de suposições frágeis.",
    stretchGoals: [
      "Calcular curvas de poder estatístico para definir quantos talhões seriam necessários para detectar uma redução de 20% na incidência de pragas.",
      "Ajustar um modelo hierárquico simples no PyMC compartilhando informação entre talhões da mesma faixa de altitude.",
    ],
  }),

  defineProject("dt-p04-pipeline-sem-vazamento", {
    summary:
      "Auditoria de um fluxo propositalmente contaminado por vazamento de dados nos sensores de solo da Rede Serra Clara e reconstrução em um `Pipeline` + `ColumnTransformer` do scikit-learn validado com `GroupKFold` e `TimeSeriesSplit`.",
    extraTopicIds: ["dt-valores-ausentes-e-imputacao", "dt-escalonamento-e-codificacao"],
    components: [
      "Python 3 com scikit-learn, pandas/Polars e `pytest` para verificar ausência de vazamento",
      "Base sintética de sensores de umidade do solo da Serra Clara contendo ausências MAR/MNAR, categorias de alta cardinalidade (cultivares/estações) e um vazamento deliberado",
      "Fluxo encapsulado com `Pipeline`, `ColumnTransformer` e transformador customizado (`BaseEstimator`, `TransformerMixin`)",
      "Rotina de validação cruzada aninhada comparando esquemas de split (aleatório, por grupo e temporal)",
    ],
    withoutHardware: "Roda integralmente em CPU local com scikit-learn em menos de dois minutos.",
    architecture: [
      "O projeto parte de um baseline contaminado (imputação e target encoding feitos antes do split + atributo que vaza o alvo) para medir o quanto a métrica estava inflada artificialmente.",
      "Toda imputação (com indicador binário de ausência), escalonamento robusto e codificação categórica out-of-fold é movida para dentro de um `ColumnTransformer` ajustado exclusivamente no fold de treino.",
      "Features cíclicas de calendário (seno/cosseno do dia do ano) e razões físicas de umidade/temperatura entram como transformador customizado compatível com `fit`/`transform`.",
      "A seleção de atributos mede estabilidade entre folds para descartar variáveis ruidosas que só ajudam em uma partição específica.",
    ],
    deliverables: [
      {
        id: "relatorio-auditoria-vazamento",
        text: "Diagnóstico comparando a métrica ilusória do fluxo contaminado com a métrica real após corrigir fuga de alvo, fuga temporal e pré-processamento fora do fold.",
      },
      {
        id: "pipeline-columntransformer",
        text: "Pipeline único em scikit-learn unindo imputação com indicador de ausência, escalonamento, codificação e transformador customizado serializável.",
      },
      {
        id: "comparativo-splits",
        text: "Experimento mostrando a diferença de erro estimado entre k-fold aleatório, `GroupKFold` por talhão e `TimeSeriesSplit` no mesmo conjunto.",
      },
      {
        id: "estabilidade-features",
        text: "Relatório de seleção de atributos demonstrando quais features mantêm ganho consistente entre folds e o impacto real de remover variáveis instáveis.",
      },
    ],
    proves:
      "Que você identifica formas sutis de data leakage e constrói pipelines de pré-processamento reproduzíveis e blindados contra contaminação.",
    stretchGoals: [
      "Implementar validação cruzada aninhada para separar a escolha de features da estimativa final do erro de generalização.",
      "Adicionar um teste automatizado que embaralha o alvo (`y`) e confirma que o pipeline cai para o desempenho aleatório esperado.",
    ],
  }),

  defineProject("dt-p05-previsao-safra-e-geada", {
    summary:
      "Modelagem supervisionada dupla para a Rede Serra Clara: um classificador calibrado de geada severa (evento raro) com escolha de limiar por matriz de custos e um regressor de produtividade de safra com XGBoost/LightGBM, Optuna, SHAP, predição conformal e auditoria por fatia.",
    extraTopicIds: [
      "dt-regressao-linear-e-regularizacao",
      "dt-vies-variancia-e-curvas-de-aprendizado",
      "dt-bagging-e-random-forest",
      "dt-otimizacao-de-hiperparametros",
      "dt-analise-de-erros-e-fatias",
      "dt-incerteza-e-predicao-conformal",
      "dt-equidade-e-vies-algoritmico",
    ],
    components: [
      "Python 3 com scikit-learn, XGBoost, LightGBM, Optuna, SHAP, MAPIE e Fairlearn",
      "Tabelas de treino da Rede Serra Clara para classificação desbalanceada de geada severa e regressão de produtividade (toneladas por hectare)",
      "Estudo Optuna com poda de tentativas e validação temporal sem tocar no conjunto de teste",
      "Caderno de calibração (Platt e isotônica), explicabilidade (SHAP/PDP) e auditoria de erros por faixa de altitude e porte do pomar",
    ],
    withoutHardware:
      "Roda localmente em CPU comum com 8 GB de RAM; o estudo Optuna usa orçamento enxuto de tentativas com parada antecipada.",
    architecture: [
      "Modelos lineares regularizados (Ridge/Lasso e regressão logística) e Random Forest servem como degraus de comparação antes de avançar para XGBoost e LightGBM.",
      "No classificador de geada severa, o modelo é avaliado por PR-AUC e Brier score, calibrado em conjunto dedicado e convertido em alerta usando o limiar que minimiza o custo esperado de aquecimento versus perda de safra.",
      "No regressor de produtividade, intervalos de predição conformal (MAPIE) garantem cobertura empírica sobre os resíduos fora da amostra.",
      "A análise por fatias e Fairlearn verifica se pomares pequenos ou de altitudes extremas sofrem taxas desproporcionais de falsos negativos.",
    ],
    deliverables: [
      {
        id: "escada-de-modelos",
        text: "Tabela comparando linha de base, modelo linear regularizado, Random Forest, XGBoost e LightGBM na mesma validação temporal.",
      },
      {
        id: "calibracao-e-limiar-custo",
        text: "Diagramas de confiabilidade e Brier score antes e depois da calibração, acompanhados da curva de custo esperado definindo o limiar ótimo.",
      },
      {
        id: "shap-e-analise-fatias",
        text: "Relatório de importância por permutação, gráficos PDP e valores SHAP locais para casos errados, mais tabela de desempenho por subgrupo (altitude e porte).",
      },
      {
        id: "intervalos-conformais",
        text: "Avaliação da cobertura empírica e largura média dos intervalos conformais de produtividade no conjunto de teste intocado.",
      },
    ],
    proves:
      "Que você conduz modelagem tabular de ponta a ponta com calibração rigorosa, limiar orientado a custo, interpretabilidade responsável e auditoria de subgrupos.",
    stretchGoals: [
      "Comparar pesos de classe contra SMOTE dentro do fold e provar por que a reamostragem distorce a calibração das probabilidades previstas.",
      "Simular uma mudança na razão de custos entre falso alarme e geada perdida mostrando como o limiar ótimo se ajusta sem retreinar o modelo.",
    ],
  }),

  defineProject("dt-p06-zoneamento-anomalias-e-recomendacao", {
    summary:
      "Três problemas sem rótulo abundante na Rede Serra Clara: zoneamento microclimático de talhões com HDBSCAN e GMM, detector de sensores travados com Isolation Forest e LOF, e recomendador de cultivares por talhão avaliado com NDCG e Recall@k.",
    extraTopicIds: ["dt-agrupamento-kmeans-e-hierarquico", "dt-ranqueamento-e-avaliacao-offline"],
    components: [
      "Python 3 com scikit-learn (K-Means, HDBSCAN/DBSCAN, GMM, PCA, Isolation Forest, LOF) e UMAP",
      "Perfis climáticos e de solo de 250 talhões da Serra Clara, séries com falhas injetadas de sensores (travamento, deriva e picos) e histórico de desempenho por cultivar",
      "Módulo de fatoração de matrizes (SVD/ALS) e avaliação offline de listas ranqueadas (`Precision@k`, `Recall@k`, `MAP` e `NDCG`)",
      "Visualizações em PCA e UMAP com validação de estabilidade dos agrupamentos",
    ],
    withoutHardware:
      "Executa inteiramente em máquina local comum sem GPU, com dados sintéticos versionados no repositório.",
    architecture: [
      "O zoneamento microclimático compara K-Means, agrupamento hierárquico, HDBSCAN e GMM (selecionado por BIC) após padronização, tratando explicitamente talhões atípicos como ruído em vez de forçá-los num grupo.",
      "PCA comprime variáveis climáticas correlacionadas preservando variância explicada, enquanto UMAP é usado apenas para inspeção exploratória sem atribuir significado métrico a distâncias globais.",
      "O detector de anomalias combina Isolation Forest e LOF avaliados num pequeno conjunto rotulado de falhas injetadas via PR-AUC.",
      "O recomendador de cultivares compara popularidade global (linha de base) contra fatoração de matrizes sob partida a frio de talhões novos.",
    ],
    deliverables: [
      {
        id: "zoneamento-microclimatico",
        text: "Comparativo entre K-Means, HDBSCAN e GMM (silhueta, BIC e perfil físico de cada zona) demonstrando interpretações agronômicas válidas.",
      },
      {
        id: "pca-e-umap-critico",
        text: "Análise de variância explicada e cargas do PCA contrastada com projeções UMAP sob duas sementes distintas para ilustrar limites de interpretação.",
      },
      {
        id: "detector-sensores-travados",
        text: "Avaliação de Isolation Forest e LOF sobre falhas reais simuladas (sensor congelado, pico impossível e deriva lenta) com taxa de falsos alarmes controlada.",
      },
      {
        id: "recomendador-cultivares",
        text: "Avaliação offline (`Recall@3`, `MAP@3`, `NDCG@3`) comparando recomendação por popularidade contra fatoração de matrizes e estratégia de partida a frio.",
      },
    ],
    proves:
      "Que você extrai estrutura de dados sem rótulos, detecta anomalias avaliando falsos alarmes e mede sistemas de recomendação com métricas de ranqueamento.",
    stretchGoals: [
      "Adicionar um estágio de ranqueamento (Learning to Rank com LightGBM) usando atributos de solo e clima para resolver partida a frio de cultivares novas.",
      "Avaliar a estabilidade do zoneamento por reamostragem bootstrap dos talhões usando o índice de Rand ajustado (ARI).",
    ],
  }),

  defineProject("dt-p07-previsao-hidrica-e-termica", {
    summary:
      "Sistema de previsão multi-horizonte (7 e 14 dias) da demanda hídrica e temperatura mínima da Rede Serra Clara, comparando ETS, SARIMAX com variáveis climáticas exógenas e LightGBM global com lags, quantis probabilísticos e reconciliação hierárquica.",
    extraTopicIds: ["dt-anatomia-e-decomposicao-temporal", "dt-suavizacao-exponencial-e-ets"],
    components: [
      "Python 3 com `statsmodels`, LightGBM, NumPy, pandas e Matplotlib",
      "Série diária sintética de 4 anos para 18 talhões agrupados em 3 microbacias da Serra Clara, com sazonalidade anual, semanal e choques de frente fria",
      "Motor de backtesting com janela expansiva e deslizante sobre 8 origens temporais e cálculo de MASE, WAPE e sMAPE",
      "Módulo de regressão quantílica (P10, P50, P90) e reconciliação hierárquica bottom-up e MinT",
    ],
    withoutHardware:
      "Roda localmente em CPU comum em poucos minutos; não exige cluster nem serviços pagos.",
    architecture: [
      "A fase exploratória aplica decomposição STL, gráficos ACF/PACF e testes ADF/KPSS para separar tendência, sazonalidade e necessidade de diferenciação.",
      "Todo modelo é avaliado exatamente nas mesmas origens de backtesting contra a linha de base ingênua sazonal, evitando qualquer fuga de médias ou lags futuros.",
      "O modelo LightGBM global treina simultaneamente sobre os 18 talhões usando lags seguros, médias móveis deslocadas, termos de Fourier e estratégia direta por horizonte.",
      "As previsões em quantis (pinball loss) fornecem faixas de risco hídrico e a reconciliação garante que a soma dos talhões bata com a previsão da microbacia e da cooperativa.",
    ],
    deliverables: [
      {
        id: "decomposicao-e-estacionariedade",
        text: "Diagnóstico STL, ACF/PACF e testes ADF/KPSS documentando as componentes das séries da Serra Clara antes da escolha dos modelos.",
      },
      {
        id: "backtesting-multi-origem",
        text: "Tabela de MASE, WAPE e sMAPE em 8 janelas temporais comparando ingênuo sazonal, ETS, SARIMAX e LightGBM global em horizontes de 7 e 14 dias.",
      },
      {
        id: "previsao-quantilica",
        text: "Avaliação de pinball loss e cobertura empírica dos intervalos P10–P90 para dimensionar reserva de irrigação sem depender só da média.",
      },
      {
        id: "reconciliacao-hierarquica",
        text: "Comparativo de erro agregado e desagregado entre previsões independentes, bottom-up e reconciliação coerente entre talhões, microbacias e cooperativa.",
      },
    ],
    proves:
      "Que você constrói e valida sistemas reais de previsão temporal, escolhendo entre estatística clássica e ML global com incerteza calibrada e coerência hierárquica.",
    stretchGoals: [
      "Comparar previsão recursiva contra previsão direta no LightGBM ao longo dos 14 dias de horizonte e medir o acúmulo de erro passo a passo.",
      "Simular uma falha de 5 dias na telemetria de um talhão e testar a robustez do modelo global com lags ausentes.",
    ],
  }),

  defineProject("dt-p08-visao-e-laudos-em-pytorch", {
    summary:
      "Dois modelos de deep learning sob medida em PyTorch para a Rede Serra Clara: uma CNN com aprendizado por transferência para classificar padrões foliares sintéticos/abertos e uma comparação honesta entre TF-IDF linear e encoder Transformer ajustado na triagem de laudos agronômicos em português.",
    extraTopicIds: ["dt-redes-neurais-e-backpropagation", "dt-regularizacao-e-estabilidade-em-dl"],
    components: [
      "Python 3 com PyTorch, torchvision, scikit-learn e Hugging Face Transformers",
      "Conjunto aberto ou sintético de imagens foliares rotuladas por condição e corpus sintético de laudos técnicos agronômicos em português (zero dado pessoal)",
      "Laço de treino próprio em PyTorch (`Dataset`, `DataLoader`, `AdamW`, scheduler, recorte de gradiente, `train`/`eval`, checkpoints e sementes fixas)",
      "Benchmark reproduzível comparando latência, tamanho em disco e macro-F1 entre TF-IDF + regressão logística e encoder Transformer pequeno",
    ],
    withoutHardware:
      "Roda em CPU local usando imagens redimensionadas, backbone leve (como ResNet-18 ou MobileNet) e encoder compacto em subconjunto reduzido; GPU local ou ambiente gratuito em nuvem apenas acelera as épocas.",
    architecture: [
      "O projeto escreve o laço de treino explícito em PyTorch com `torch.no_grad()` na validação, registro de norma de gradiente e parada antecipada para diagnosticar sobreajuste ou instabilidade.",
      "Na tarefa de visão, o aumento de dados (rotação, brilho e recorte) é aplicado exclusivamente no conjunto de treino, comparando treino do zero contra transferência de aprendizado.",
      "Na triagem de laudos em português, TF-IDF com n-gramas e classificador linear estabelece uma linha de base veloz antes de justificar o custo computacional de um encoder pré-treinado.",
      "Um relatório final confronta ganho de macro-F1 contra latência de inferência em CPU e memória consumida para decidir qual modelo compensa em produção.",
    ],
    deliverables: [
      {
        id: "laco-treino-pytorch",
        text: "Código modular em PyTorch com `Dataset`/`DataLoader`, sementes fixas, agendamento de taxa de aprendizado, checkpoint do melhor modelo e curvas de perda treino/validação.",
      },
      {
        id: "cnn-transfer-learning",
        text: "Comparativo medido entre CNN treinada do zero e transferência de aprendizado com aumento de dados, incluindo matriz de confusão e exemplos de erros visuais.",
      },
      {
        id: "triagem-laudos-nlp",
        text: "Experimento comparando TF-IDF + regressão logística contra ajuste fino de encoder pré-treinado sobre o mesmo split estratificado de laudos em português.",
      },
      {
        id: "decisao-custo-latencia",
        text: "Tabela de decisão confrontando macro-F1, latência por laudo em CPU e tamanho de artefato entre o modelo linear e o Transformer.",
      },
    ],
    proves:
      "Que você treina e estabiliza redes neurais em PyTorch sem caixa-preta e avalia com sobriedade quando deep learning realmente supera linhas de base clássicas.",
    stretchGoals: [
      "Testar o efeito de desligar `model.eval()` ou esquecer `optimizer.zero_grad()` em um experimento controlado documentando o sintoma exato nas curvas.",
      "Extrair embeddings da penúltima camada do encoder ajustado e usá-los para detectar laudos fora de distribuição.",
    ],
  }),

  defineProject("dt-p09-experimento-e-efeito-causal-irrigacao", {
    summary:
      "Avaliação causal da adoção de irrigação por gotejamento na Rede Serra Clara combinando três frentes: experimento A/B com detecção de SRM e redução de variância via CUPED, estudo observacional com DAGs, IPW e Diferenças em Diferenças (DiD), e modelagem de uplift (CATE) por perfil de talhão.",
    extraTopicIds: ["dt-grafos-causais-e-confundimento", "dt-pareamento-e-propensity-score"],
    components: [
      "Python 3 com SciPy, `statsmodels`, DoWhy e scikit-learn/LightGBM para meta-aprendizes de uplift",
      "Simulador determinístico (processo gerador conhecido) dos talhões da Serra Clara permitindo confrontar cada estimador contra o efeito causal verdadeiro",
      "Módulo de auditoria de experimentos (teste qui-quadrado de SRM, métricas guardrail, ajuste CUPED e simulação de Thompson Sampling)",
      "Caderno causal com DAG explícito, balanço de covariáveis, IPW/AIPW, verificação de tendências paralelas (DiD) e curva Qini",
    ],
    withoutHardware:
      "Executa localmente em CPU comum em menos de dois minutos usando dados gerados por simulador determinístico aberto.",
    architecture: [
      "No experimento aleatorizado por talhão (evitando interferência entre árvores vizinhas), o script checa SRM antes de olhar o resultado, aplica CUPED com a produtividade da safra anterior e mede a redução do erro-padrão.",
      "No cenário observacional (onde talhões mais secos adotaram gotejamento antes), o DAG identifica confundidores e colisores; o projeto prova numericamente como controlar um colisor distorce o efeito estimado.",
      "A estimação observacional compara regressão ingênua, IPW, estimador duplamente robusto (AIPW) e Diferenças em Diferenças com teste de tendências pré-tratamento.",
      "Um T-learner/X-learner estima o CATE por talhão e a curva Qini mostra quanto ganho se obtém priorizando os talhões que realmente respondem à irrigação.",
    ],
    deliverables: [
      {
        id: "auditoria-ab-e-cuped",
        text: "Relatório de experimento A/B com teste de SRM, checagem de guardrails e comparação da largura do intervalo de confiança antes e depois do CUPED.",
      },
      {
        id: "dag-e-armadilha-colisor",
        text: "DAG documentado no DoWhy com experimento provando o erro introduzido ao omitir um confundidor ou ao condicionar num colisor.",
      },
      {
        id: "ipw-did-observacional",
        text: "Comparativo entre efeito verdadeiro do simulador e estimativas obtidas por regressão ingênua, IPW/AIPW (com gráfico de balanço) e DiD com estudo de evento.",
      },
      {
        id: "uplift-e-curva-qini",
        text: "Modelo de uplift (CATE) avaliado por curva Qini/AUUC definindo qual fração dos talhões maximiza retorno por metro cúbico de água.",
      },
    ],
    proves:
      "Que você separa associação estatística de efeito causal tanto em experimentos controlados quanto em dados observacionais, validando cada suposição antes de recomendar ação.",
    stretchGoals: [
      "Implementar o método de controle sintético para estimar o efeito de uma mudança climática aplicada a apenas uma microbacia.",
      "Comparar teste A/B de horizonte fixo com um bandit de Thompson Sampling medindo o arrependimento acumulado ao longo de 12 semanas.",
    ],
  }),

  defineProject("dt-p10-servico-mlops-e-monitoramento-drift", {
    summary:
      "Operacionalização do modelo calibrado de geada da Rede Serra Clara com rastreamento de experimentos em MLflow, versionamento de dados com DVC, serviço HTTP em FastAPI + ONNX Runtime, suíte de testes comportamentais em pytest, monitor de drift com Evidently e Model Card completo.",
    extraTopicIds: ["dt-implantacao-segura-sombra-e-canario"],
    components: [
      "Python 3 com MLflow, DVC, ONNX Runtime, FastAPI, Pydantic, `pytest` e Evidently",
      "Pipeline de treino versionado gerando artefato ONNX com hash de dados, parâmetros, métricas e estágio registrado no MLflow Model Registry",
      "Serviço HTTP FastAPI com validação de esquema de entrada, endpoint de previsão em lote/online e medição de latência p95",
      "Gerador de cenários de degradação (mudança de estação, sensor descalibrado e concept drift) para acionar relatórios do Evidently",
    ],
    withoutHardware:
      "Roda integralmente em máquina local (`127.0.0.1`) com MLflow em SQLite/arquivos locais, DVC em diretório local e FastAPI sem necessidade de nuvem paga.",
    architecture: [
      "DVC versiona os arquivos de treino e teste enquanto o MLflow registra parâmetros, métricas por fatia e o artefato exportado em ONNX, garantindo linhagem reproduzível.",
      "O modelo exportado para ONNX Runtime é validado contra o modelo original garantindo equivalência numérica dentro de tolerância explícita antes da publicação.",
      "A suíte `pytest` executa testes de contrato de entrada, fumaça de treino, invariância, direcionalidade física (temperatura menor não pode reduzir risco de geada) e portão de regressão de Brier score.",
      "O monitor Evidently calcula PSI/KS nas features e acompanha a degradação de calibração quando rótulos atrasados chegam, definindo gatilhos objetivos de retreino.",
    ],
    deliverables: [
      {
        id: "rastreamento-mlflow-dvc",
        text: "Fluxo reproduzível com DVC e MLflow registrando versão do dataset, hiperparâmetros, métricas de validação e promoção de modelo candidato.",
      },
      {
        id: "servico-fastapi-onnx",
        text: "API FastAPI servindo o modelo via ONNX Runtime com validação Pydantic, teste de equivalência numérica contra o treino e latência p95 medida.",
      },
      {
        id: "suite-testes-ml",
        text: "Suíte `pytest` cobrindo esquema de entrada, teste direcional físico, invariância, determinismo e bloqueio automático em caso de regressão de métrica.",
      },
      {
        id: "monitor-drift-e-model-card",
        text: "Relatório Evidently sobre cenário simulado de data drift e concept drift, acompanhado de um Model Card com limites de uso, riscos e revisão LGPD.",
      },
    ],
    proves:
      "Que você leva um modelo preditivo do experimento ao serviço testado, versionado, monitorado e documentado com critérios claros de qualidade e governança.",
    stretchGoals: [
      "Simular uma publicação em modo sombra comparando em paralelo as previsões da versão antiga e da nova sobre o mesmo fluxo de leituras.",
      "Adicionar um verificador de training-serving skew comparando as estatísticas gravadas no serviço contra a distribuição de treino.",
    ],
  }),

  defineProject("dt-p11-sistema-preditivo-completo-serra-clara", {
    summary:
      "Projeto integrador de contratação da Rede Serra Clara: unir formulação econômica, previsão calibrada de geada e demanda hídrica, política de decisão baseada em matriz de custos, implantação segura em modo sombra/canário, monitoramento de drift, ADR arquitetural e portfólio reproduzível.",
    extraTopicIds: [
      "dt-entrevistas-e-carreira-em-ciencia-de-dados",
      "dt-governanca-privacidade-e-model-cards",
      "dt-drift-e-monitoramento-de-modelos",
    ],
    components: [
      "Repositório completo e modular integrando SQL de treino, pipeline calibrado, serviço ONNX/FastAPI, testes `pytest`, MLflow/DVC e monitor Evidently",
      "Simulador econômico da Rede Serra Clara traduzindo limiares de alerta e quantis hídricos em custo operacional simulado e perdas evitadas",
      "Roteiro ensaiado de publicação sombra, transição canário, detecção de training-serving skew e rollback de versão",
      "Documentação de nível sênior: documento de desenho de sistema de ML, dois ADRs de trade-off, Model Card e README executável com um comando",
    ],
    withoutHardware:
      "Todo o sistema roda localmente numa máquina de 8 GB de RAM com dados sintéticos versionados e serviços em `127.0.0.1`, sem chaves de API nem custo em nuvem.",
    architecture: [
      "O sistema separa claramente a camada de previsão probabilística calibrada da camada de política de decisão econômica, permitindo ajustar custos de operação sem retreinar modelos.",
      "A implantação compara o modelo candidato em modo sombra sobre o fluxo simulado, promove tráfego gradual (canário) com portões automáticos de erro e executa rollback ensaiado quando um drift severo é injetado.",
      "O desenho documenta feedback loops (alertas acionam aquecedores que alteram a temperatura observada no talhão) e define como registrar a intervenção para não corromper o retreino futuro.",
      "Dois ADRs justificam as escolhas estruturais (ex.: inferência em lote vs online; GBDT calibrado vs rede profunda) com métricas medidas no próprio repositório.",
    ],
    deliverables: [
      {
        id: "simulacao-economica-politica",
        text: "Análise reproduzível conectando PR-AUC, Brier score e quantis à política de acionamento de aquecedores e irrigação, comparando ganho sobre a linha de base.",
      },
      {
        id: "deploy-sombra-canario-rollback",
        text: "Demonstração gravada em log da execução em modo sombra, promoção canário e rollback automático diante de degradação simulada de entrada.",
      },
      {
        id: "documento-ml-system-design-adrs",
        text: "Documento completo de ML System Design (requisitos, dados, feedback loops, métricas offline/online e monitoramento) e dois ADRs com trade-offs explícitos.",
      },
      {
        id: "portfolio-reprodutivel-final",
        text: "Repositório limpo com README de reprodução em um comando, Model Card, análise honesta de limitações e suíte `pytest` verde.",
      },
    ],
    proves:
      "Que você projeta, constrói, valida economicamente, opera e defende em entrevista um sistema completo de ciência de dados de ponta a ponta.",
    stretchGoals: [
      "Gravar uma apresentação técnica de 10 minutos conduzindo o desenho da Rede Serra Clara no quadro como simulação de entrevista de ML System Design.",
      "Incluir um experimento A/B simulado validando se a nova política de limiar realmente melhora a métrica operacional online sob ruído.",
    ],
  }),
];
