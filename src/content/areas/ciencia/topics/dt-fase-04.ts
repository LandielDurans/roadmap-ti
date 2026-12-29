import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_04: Topic[] = [
  defineTopic("dt-vazamento-de-dados", {
    summary:
      "Identificar, reproduzir e eliminar vazamento de dados (data leakage) em todas as formas: fuga de alvo, fuga temporal, fuga por grupo e vazamento de estatísticas de pré-processamento fora do fold de treino.",
    why: "Vazamento de dados é a fonte mais traiçoeira de projetos que parecem perfeitos no caderno e falham no primeiro dia em produção. Uma única coluna preenchida após o evento ou um escalonador ajustado antes do split fabrica ganhos artificiais impossíveis de repetir.",
    subtopics: [
      {
        id: "dt-vazamento-de-dados--fuga-de-alvo-target-leakage",
        text: "Fuga de alvo (target leakage): incluir atributos que são consequência direta do próprio evento previsto (como 'hora de acionamento do aquecedor' ao prever geada na Rede Serra Clara) ou colunas sobrescritas após o desfecho",
      },
      {
        id: "dt-vazamento-de-dados--fuga-temporal-lookahead",
        text: "Fuga temporal (look-ahead): médias móveis centradas, preenchimento de trás para frente (`bfill`), agregações de mês fechado ou atributos calculados usando eventos ocorridos depois do instante de previsão",
      },
      {
        id: "dt-vazamento-de-dados--vazamento-de-preprocessamento",
        text: "Vazamento de pré-processamento: chamar `fit_transform` do imputador, escalonador, PCA ou seletor de features no dataset inteiro antes de dividir em treino e teste (ou antes da validação cruzada) transfere distribuição do teste para o treino",
      },
      {
        id: "dt-vazamento-de-dados--fuga-por-grupo-e-duplicatas",
        text: "Fuga por grupo e por duplicatas: dividir aleatoriamente quando existem múltiplas medições do mesmo talhão, estação ou lote idêntico permite que o modelo reconheça a assinatura do grupo nos dois lados",
      },
      {
        id: "dt-vazamento-de-dados--vazamento-em-target-encoding",
        text: "Vazamento em codificação pelo alvo (target encoding): calcular a taxa média de geada por região usando todos os exemplos da região — incluindo a própria linha alvo — faz árvores memorizarem o rótulo",
      },
      {
        id: "dt-vazamento-de-dados--vazamento-por-reamostragem-antes-do-split",
        text: "Vazamento em sobreamostragem (SMOTE/oversampling): gerar exemplos sintéticos antes de separar a validação cria cópias quase idênticas nos dois lados, inflando artificialmente precisão e revocação",
      },
      {
        id: "dt-vazamento-de-dados--sinais-de-alerta-bom-demais",
        text: "Sinais práticos de vazamento durante a modelagem: salto súbito e suspeito de métrica após adicionar uma coluna, uma única feature dominando toda a importância ou erro de validação muito menor que o erro esperado fisicamente",
      },
      {
        id: "dt-vazamento-de-dados--auditoria-sistematica-por-coluna",
        text: "Auditoria de linhagem por coluna: para cada atributo, responder duas perguntas antes do treino — em que horário exato esse valor fica disponível em produção? Esse campo pode ser alterado retroativamente no banco?",
      },
      {
        id: "dt-vazamento-de-dados--teste-de-permutacao-de-alvo",
        text: "Teste de sanidade do vazamento: embaralhar aleatoriamente o vetor alvo `y` e rodar o pipeline inteiro; se a métrica continuar muito acima do acaso, há vazamento estrutural no código de avaliação ou na preparação",
      },
    ],
    tools: [
      "Lista de auditoria temporal por coluna (carimbo de disponibilidade em produção)",
      "`scikit-learn` `Pipeline` para confinar `fit` exclusivamente ao fold de treino",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Common Pitfalls — Data Leakage",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Data Preparation and Feature Engineering for ML",
        url: "https://developers.google.com/machine-learning/data-prep",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (Prevenção de vazamento e skew)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Cross-validation sem vazamento",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de confiar em um salto grande de métrica, inspecione a origem e o carimbo temporal de cada coluna nova. Use a IA como auditora hostil para procurar caminhos sutis pelos quais informação futura ou do conjunto de teste esteja vazando no script.",
      prompt:
        "Faça uma auditoria hostil de vazamento de dados no script de preparação e validação abaixo.\n\nProblema: [ex.: prever geada às 18h para a madrugada seguinte na Rede Serra Clara].\nColunas usadas: [liste nomes e como cada coluna é gerada].\nTrecho de código:\n```python\n[cole o código de pré-processamento e split sem dados pessoais]\n```\n\nTarefa:\n1. Classifique cada vazamento encontrado (alvo, temporal, pré-processamento, grupo ou reamostragem).\n2. Explique exatamente em que linha a informação da validação/futuro entra no treino.\n3. Proponha a correção mínima mantendo o mesmo objetivo preditivo e um teste automatizado que falharia se o vazamento voltasse.",
    },
    challenge:
      "Construa um experimento controlado em Python demonstrando o tamanho do engano causado por vazamento: gere dados puramente aleatórios (ruído independente `X` com 500 colunas e 100 linhas e alvo binário `y` sorteado sem relação com `X`). Primeiro selecione as 10 colunas mais correlacionadas com `y` no dataset inteiro e rode validação cruzada 5-fold; depois mova a seleção para dentro de cada fold usando `Pipeline`. Compare as duas acurácias obtidas e documente por que a primeira parece excelente mesmo em puro ruído.",
    mastery: [
      "Identifica e diferencia fuga de alvo, fuga temporal, fuga por grupo e vazamento de pré-processamento.",
      "Demonstra experimentalmente como seleção de features ou escalonamento fora do fold fabrica ganho ilusório até em ruído puro.",
      "Conduz auditoria de disponibilidade temporal por coluna antes de liberar atributos para o treino.",
      "Usa encapsulamento em `Pipeline` e teste de embaralhamento do alvo para blindar experimentos contra vazamento.",
    ],
    selfCheck: [
      {
        question:
          "Você aplicou `StandardScaler().fit_transform(X)` no conjunto completo antes de rodar `train_test_split`, e depois treinou uma regressão linear. O modelo realmente aprendeu algo do teste?",
        answer:
          "Sim: média e desvio padrão do teste influenciaram a transformação das colunas do treino (e o teste foi padronizado usando a própria média, o que nunca existe em produção). Em datasets pequenos ou com mudança de regime temporal, isso mascara erros de escala e distorce métricas; toda transformação ajustável deve receber `fit` exclusivamente no treino.",
      },
      {
        question:
          "Em um projeto da Rede Serra Clara, incluir a coluna `consumo_energia_aquecedor_noite` elevou o F1 de alerta de geada de `0.68` para `0.97`. Por que isso é um sinal clássico de vazamento?",
        answer:
          "Porque os aquecedores são ligados durante a madrugada em resposta ao frio extremo — ou seja, essa coluna mede uma consequência da própria geada e não existe às 18h quando o alerta precisa ser emitido. Em produção, ela estaria vazia ou indisponível no momento da previsão.",
      },
    ],
  }),

  defineTopic("dt-validacao-cruzada-e-estratificacao", {
    summary:
      "Escolher e implementar esquemas de validação cruzada compatíveis com a estrutura real dos dados — `KFold`, `StratifiedKFold`, `GroupKFold`, `StratifiedGroupKFold`, `TimeSeriesSplit` e validação aninhada — para selecionar modelos sem viciar a estimativa de erro.",
    why: "Uma única divisão treino/validação em bases médias ou pequenas produz métricas barulhentas que mudam conforme a semente sorteada. A validação cruzada reduz a variância da avaliação, mas apenas quando o esquema de divisão respeita classes raras, grupos e ordem temporal.",
    subtopics: [
      {
        id: "dt-validacao-cruzada-e-estratificacao--k-fold-e-compromisso-k",
        text: "Validação cruzada `k-fold`: divide o treino em `k` partições, treina `k` vezes deixando uma partição de fora e relata média e desvio padrão; `k = 5` ou `10` equilibra viés, variância e custo computacional (enquanto leave-one-out é caro e tem alta variância)",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--stratified-kfold",
        text: "`StratifiedKFold`: preserva a proporção de classes em cada fold; obrigatório em classificação, especialmente quando a classe positiva é rara, evitando folds de validação com quase nenhum evento positivo",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--group-e-stratified-group-kfold",
        text: "`GroupKFold` e `StratifiedGroupKFold`: garante que todas as linhas de um mesmo grupo (como um talhão da Rede Serra Clara) fiquem sempre no mesmo fold, combinando isolamento de entidades com equilíbrio de classes quando necessário",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--time-series-split",
        text: "`TimeSeriesSplit` com parâmetro `gap`: cria cortes crescentes respeitando o passado no treino e o futuro na validação, podendo inserir um intervalo de folga (`gap`) entre treino e validação quando há defasagens ou rótulos atrasados",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--cross-validate-e-previsoes-oof",
        text: "`cross_validate` (retornando múltiplas métricas, tempos e escore de treino para detectar sobreajuste) e previsões `out-of-fold` (`cross_val_predict`) para análise de erros e calibração sem contaminação",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--validacao-cruzada-aninhada",
        text: "Validação cruzada aninhada (nested CV): laço interno escolhe hiperparâmetros e laço externo estima o erro de generalização do procedimento inteiro; evita o viés otimista de relatar o melhor escore da própria grade de busca",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--variancia-entre-folds",
        text: "Ler média e dispersão entre folds: dois modelos com médias `0.81 +/- 0.01` e `0.82 +/- 0.07` não são equivalentes; alta variância entre folds alerta para instabilidade, grupos heterogêneos ou amostra insuficiente",
      },
      {
        id: "dt-validacao-cruzada-e-estratificacao--teste-intocado-apos-cv",
        text: "Relação entre validação cruzada e conjunto de teste: a CV roda exclusivamente dentro do bloco de treino/desenvolvimento; o conjunto de teste separado no início só é avaliado no modelo final retreinado",
      },
    ],
    tools: [
      "`scikit-learn.model_selection` (`StratifiedKFold`, `GroupKFold`, `StratifiedGroupKFold`, `TimeSeriesSplit`, `cross_validate`)",
      "ISLP (Capítulo 5: Métodos de Reamostragem)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Cross-validation — Evaluating estimator performance",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP — Seção 5.1)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Common Pitfalls (sobreajuste na seleção de modelo)",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Tuning hyperparameters e validação aninhada",
        url: "https://scikit-learn.org/stable/modules/grid_search.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mapeie primeiro se há dependência temporal, agrupamento por entidade e desbalanceamento de classe. Escolha o divisor do `scikit-learn` correspondente e use a IA para conferir se os índices de cada fold respeitam suas restrições antes de rodar experimentos longos.",
      prompt:
        "Verifique qual esquema de validação cruzada do `scikit-learn` é mais fiel à produção no cenário abaixo.\n\nEstrutura dos dados: [ex.: 25 talhões da Rede Serra Clara, 4 safras diárias, classe geada = 6%].\nPergunta de produção: [escolha: prever próximas noites nos mesmos talhões OU prever em pomares recém-cadastrados].\nEsquema que escolhi: [ex.: StratifiedGroupKFold ou TimeSeriesSplit].\n\nTarefa:\n1. Confirme se o esquema escolhido evita fuga temporal e por grupo para a pergunta definida.\n2. Escreva um trecho curto de asserção em Python que inspeciona cada `(train_idx, val_idx)` retornado pelo divisor e comprova ausência de sobreposição proibida.\n3. Explique quando vale pagar o custo computacional de validação cruzada aninhada nesse cenário.",
    },
    challenge:
      "Crie um dataset sintético da Rede Serra Clara com 12 talhões e 60 noites cada, onde cada talhão tem um deslocamento fixo de temperatura e a taxa de geada é de 8 por cento. Compare as métricas de um mesmo classificador sob `StratifiedKFold`, `StratifiedGroupKFold(groups=talhao_id)` e `TimeSeriesSplit(gap=1)`. Registre média e desvio padrão entre folds para cada esquema e explique em 5 linhas por que o `StratifiedKFold` superestima a capacidade de prever em talhões inéditos.",
    mastery: [
      "Seleciona corretamente entre `KFold`, `StratifiedKFold`, `GroupKFold`, `StratifiedGroupKFold` e `TimeSeriesSplit` conforme a estrutura dos dados.",
      "Usa `cross_validate` para inspecionar tanto a média quanto a variância entre folds e comparar escore de treino versus validação.",
      "Explica por que o melhor escore da busca de hiperparâmetros é otimista e aplica validação cruzada aninhada quando necessário.",
      "Mantém o conjunto de teste completamente isolado da validação cruzada até a avaliação final.",
    ],
    selfCheck: [
      {
        question:
          "Você testou 200 combinações de hiperparâmetros via `GridSearchCV` 5-fold e a melhor combinação alcançou F1 médio de `0.86`. Por que reportar `0.86` como estimativa imparcial do erro em produção costuma ser otimista?",
        answer:
          "Porque escolher o máximo entre 200 tentativas seleciona combinações que também se beneficiaram do ruído específico daqueles 5 folds (viés de seleção). Para estimar o desempenho real de todo o processo de ajuste, é preciso avaliar o vencedor em um conjunto de teste separado ou usar validação cruzada aninhada.",
      },
      {
        question: "Para que serve o parâmetro `gap` no `TimeSeriesSplit` do scikit-learn?",
        answer:
          "O `gap` exclui um número definido de amostras logo antes do início de cada fold de validação. Isso impede que atributos construídos com janelas deslizantes ou rótulos que levam alguns dias para se consolidar vazem informação da fronteira imediata entre treino e validação.",
      },
    ],
  }),

  defineTopic("dt-valores-ausentes-e-imputacao", {
    summary:
      "Diagnosticar mecanismos de ausência (MCAR, MAR, MNAR), escolher estratégias de imputação ajustadas dentro do fold de treino, preservar o sinal de ausência com indicadores binários e entender como diferentes famílias de modelos reagem a nulos.",
    why: "Apagar linhas com valores ausentes reduz a amostra e enviesa o modelo quando a falta de leitura não é aleatória (por exemplo, um sensor que congela justamente em noites de geada). Imputar de forma mecânica sem entender o motivo da ausência destrói um dos sinais mais informativos do dataset.",
    subtopics: [
      {
        id: "dt-valores-ausentes-e-imputacao--mecanismos-mcar-mar-mnar",
        text: "Três mecanismos de ausência: MCAR (Missing Completely At Random, falha puramente aleatória de transmissão), MAR (Missing At Random, ausência explicada por outras colunas observadas, como altitude) e MNAR (Missing Not At Random, ausência depende do próprio valor faltante, como sensor travando abaixo de 0°C)",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--riscos-de-apagar-linhas",
        text: "Quando `dropna()` distorce o problema: sob MAR ou MNAR, descartar linhas incompletas remove justamente os cenários extremos da base de treino e ainda falha em produção quando uma entrada real chega incompleta",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--indicador-binario-de-ausencia",
        text: "Indicador de ausência (`add_indicator=True` ou `MissingIndicator`): criar uma coluna binária `col_ausente` preserva o fato de que o sensor falhou antes de preencher o buraco numérico, permitindo ao modelo usar a própria ausência como sinal",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--imputacao-univariada-simples",
        text: "Imputação simples com `SimpleImputer`: média (sensível a outliers), mediana (mais robusta em distribuições assimétricas), moda (`most_frequent`) ou categoria explícita `'ausente'` em variáveis categóricas — sempre com `fit` apenas no treino",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--imputacao-multivariada-knn-iterativa",
        text: "Imputação multivariada (`KNNImputer` e `IterativeImputer` no scikit-learn): estima o valor faltante usando outras colunas correlacionadas (como estações vizinhas na Rede Serra Clara); tem maior custo de inferência e exige cuidado com escalas e vazamento",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--ausentes-em-series-temporais",
        text: "Ausentes em séries temporais: preenchimento para frente (`ffill`) respeita causalidade temporal, mas estagna se o sensor ficar dias fora do ar; preenchimento para trás (`bfill`) ou interpolação linear usando pontos futuros causa vazamento temporal",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--suporte-nativo-por-familia-de-modelo",
        text: "Reação por família de algoritmo: regressão linear, SVM, k-NN e redes neurais exigem matriz sem `NaN`; já árvores modernas (`HistGradientBoosting`, XGBoost, LightGBM) aprendem nativamente para qual ramo enviar `NaN` durante as divisões",
      },
      {
        id: "dt-valores-ausentes-e-imputacao--sentinelas-disfarcadas",
        text: "Valores ausentes disfarçados (`-999`, `0`, `9999`, `'N/A'`): antes de imputar, mapear códigos sentinela do sistema de origem para `np.nan` real; tratar `-999` como temperatura válida arruína médias, escalonadores e modelos lineares",
      },
    ],
    tools: [
      "`scikit-learn.impute` (`SimpleImputer`, `KNNImputer`, `MissingIndicator`)",
      "pandas (`isna().mean()`, mapeamento explícito de sentinelas para `np.nan`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Imputation of missing values (`sklearn.impute`)",
        url: "https://scikit-learn.org/stable/modules/impute.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas Docs: Working with missing data",
        url: "https://pandas.pydata.org/docs/user_guide/missing_data.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Data Preparation — Missing Values",
        url: "https://developers.google.com/machine-learning/data-prep",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Common Pitfalls (imputação dentro do pipeline)",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Investigue primeiro o padrão de ausência nos dados reais (correlação entre `col.isna()` e o alvo ou outras colunas). Use a IA para discutir hipóteses de MCAR/MAR/MNAR e escolher entre imputação simples com indicador versus suporte nativo em árvores.",
      prompt:
        "Ajude a diagnosticar o mecanismo de ausência e escolher a estratégia de imputação para o cenário abaixo da Rede Serra Clara.\n\nColuna com ausentes: [ex.: `umidade_solo` com 18% de `NaN`].\nEvidência observada: [ex.: taxa de geada é 3x maior quando `umidade_solo` é `NaN`, especialmente em noites abaixo de 2°C].\nFamília de modelo pretendida: [ex.: regressão logística e HistGradientBoosting].\n\nTarefa:\n1. Classifique o mecanismo mais provável (MCAR, MAR ou MNAR) explicando por quê.\n2. Mostre o impacto de usar `dropna()` versus `SimpleImputer(strategy='median', add_indicator=True)` versus suporte nativo a `NaN`.\n3. Indique como testar na validação cruzada se o indicador de ausência realmente agrega ganho preditivo.",
    },
    challenge:
      "Gere um conjunto sintético da Rede Serra Clara onde o sensor de umidade do solo falha com 50 por cento de chance sempre que a temperatura cai abaixo de 1°C (ausência informativa MNAR/MAR). Compare em validação cruzada dentro de `Pipeline` três estratégias para uma regressão logística: (a) descartar linhas com `NaN`, (b) `SimpleImputer(strategy='median')` sem indicador e (c) `SimpleImputer(strategy='median', add_indicator=True)`. Registre a diferença de F1 e revocação entre os três cenários.",
    mastery: [
      "Distingue MCAR, MAR e MNAR e explica por que `dropna()` falha sob ausência informativa.",
      "Converte códigos sentinela em `np.nan` e aplica imputação estritamente dentro do fold de treino.",
      "Combina imputação com `add_indicator=True` quando a própria ausência carrega informação preditiva.",
      "Diferencia o tratamento de nulos em modelos lineares/distância versus modelos de árvores com suporte nativo.",
    ],
    selfCheck: [
      {
        question:
          "Por que substituir valores ausentes de temperatura do solo pela constante `0.0` em uma tabela da Rede Serra Clara é perigoso?",
        answer:
          "Porque `0.0 °C` é um valor físico real e crítico para geada. Trocar ausência técnica por `0.0` mistura falhas de bateria com noites congelantes, corrompendo coeficientes e distorcendo alertas. É preciso representar a falta como `np.nan`, imputar com estatística do treino e, se relevante, adicionar coluna indicadora de ausência.",
      },
      {
        question: "Quando vale adicionar `add_indicator=True` no `SimpleImputer`?",
        answer:
          "Quando a ausência não é puramente aleatória (MAR ou MNAR) — ou seja, o fato de o dado ter faltado traz informação sobre o risco ou o alvo — e a coluna tem volume suficiente de ausentes no treino e em produção para o modelo aprender esse sinal.",
      },
    ],
  }),

  defineTopic("dt-escalonamento-e-codificacao", {
    summary:
      "Transformar atributos numéricos e categóricos sem vazar informação: padronização, escalonamento robusto, transformações não lineares (log, Yeo-Johnson), one-hot, ordinal, frequência e target encoding out-of-fold para alta cardinalidade.",
    why: "Modelos lineares, k-NN, SVM, K-Means e redes neurais falham ou convergem mal quando colunas têm escalas disparatadas ou categorias viram números arbitrários. Escolher a codificação compatível com a cardinalidade e a família do modelo evita explosão de dimensionalidade e ordem artificial.",
    subtopics: [
      {
        id: "dt-escalonamento-e-codificacao--quando-escalonar-importa",
        text: "Quais modelos exigem escalonamento: regressão linear regularizada (Ridge/Lasso), regressão logística, SVM, k-NN, PCA, K-Means e redes neurais dependem diretamente de escala; árvores de decisão e GBDTs são invariantes a transformações monotônicas das features",
      },
      {
        id: "dt-escalonamento-e-codificacao--standard-minmax-robust",
        text: "Comparação prática de escalonadores: `StandardScaler` (média 0, desvio 1, padrão geral), `MinMaxScaler` (escala `[0, 1]`, muito sensível a um único outlier extremo) e `RobustScaler` (usa mediana e intervalo interquartil, resiste a outliers)",
      },
      {
        id: "dt-escalonamento-e-codificacao--transformacoes-nao-lineares",
        text: "Transformações de assimetria: `log1p` para variáveis positivas com cauda longa (como precipitação ou áreas), `PowerTransformer` (Yeo-Johnson aceita negativos e zeros; Box-Cox exige estritamente positivos) e `QuantileTransformer`",
      },
      {
        id: "dt-escalonamento-e-codificacao--onehot-e-categorias-ineditas",
        text: "Codificação One-Hot (`OneHotEncoder`): ideal para categorias nominais de baixa cardinalidade (como tipo de solo); configurar `handle_unknown='ignore'` para não quebrar em produção quando surge uma categoria nova e `min_frequency` para agrupar categorias raras",
      },
      {
        id: "dt-escalonamento-e-codificacao--ordinal-com-ordem-real",
        text: "Codificação ordinal (`OrdinalEncoder`): válida apenas quando existe ordem intrínseca real (`baixo < medio < alto`) ou em árvores que particionam inteiros; atribuir `1, 2, 3` a categorias nominais (como variedades de fruta) cria ordem falsa para modelos lineares",
      },
      {
        id: "dt-escalonamento-e-codificacao--alta-cardinalidade-e-target-encoding",
        text: "Alta cardinalidade (centenas de códigos de estação ou município): one-hot explode o número de colunas e gera matrizes esparsas ruidosas; usar `TargetEncoder` do scikit-learn com suavização (smoothing) e ajuste interno out-of-fold (`cv`) para evitar sobreajuste",
      },
      {
        id: "dt-escalonamento-e-codificacao--codificacao-por-frequencia-e-hashing",
        text: "Alternativas sem usar o alvo: codificação por frequência (substituir categoria pela contagem no treino) e feature hashing (`FeatureHasher`) para vocabulários enormes com orçamento fixo de memória",
      },
      {
        id: "dt-escalonamento-e-codificacao--discretizacao-e-splines",
        text: "Capturar não linearidades em modelos lineares: discretização (`KBinsDiscretizer`) ou bases de splines (`SplineTransformer`) permitem que uma regressão linear modele curvas suaves (como resposta térmica não linear das plantas)",
      },
      {
        id: "dt-escalonamento-e-codificacao--armadilha-de-colinearidade-no-onehot",
        text: "Parâmetro `drop='first'` no `OneHotEncoder`: útil em modelos lineares sem regularização (OLS/statsmodels) para evitar colinearidade perfeita; desnecessário em árvores e modelos com regularização L2 (Ridge), onde remover uma categoria torna a penalidade assimétrica",
      },
    ],
    tools: [
      "`scikit-learn.preprocessing` (`StandardScaler`, `RobustScaler`, `PowerTransformer`, `OneHotEncoder`, `OrdinalEncoder`, `TargetEncoder`, `SplineTransformer`)",
      "Gráficos de histograma e ECDF antes e depois da transformação para conferir escala e simetria",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Preprocessing data (escalonamento, transformações e codificação)",
        url: "https://scikit-learn.org/stable/modules/preprocessing.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Data Preparation — Transforming Numeric and Categorical Data",
        url: "https://developers.google.com/machine-learning/data-prep",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: `TargetEncoder` (codificação pelo alvo com cross-fitting)",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: `OneHotEncoder` (categorias raras e desconhecidas)",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Classifique cada coluna por tipo (contínua simétrica, assimétrica, ordinal, nominal baixa ou alta cardinalidade) e pelo algoritmo escolhido antes de codificar. Use a IA para revisar se há conflito entre o codificador escolhido e o comportamento diante de categorias inéditas.",
      prompt:
        "Revise meu plano de escalonamento e codificação para a tabela abaixo da Rede Serra Clara.\n\nColunas:\n- `altitude_m` (contínua, sem extremos)\n- `chuva_24h_mm` (muitos zeros e cauda longa positiva)\n- `risco_manual` (`baixo`, `medio`, `alto`)\n- `tipo_solo` (4 categorias nominais)\n- `codigo_estacao` (180 categorias, algumas com apenas 3 noites)\n\nModelo alvo: [ex.: regressão logística L2 OU LightGBM].\n\nTarefa:\n1. Diga qual transformador do scikit-learn usar em cada coluna e o que acontece se surgir uma estação inédita em produção.\n2. Explique por que o plano mudaria (ou não) ao trocar regressão logística por GBDT.\n3. Aponte como o `TargetEncoder` evita vazamento nas estações com apenas 3 observações.",
    },
    challenge:
      "Monte um conjunto sintético da Rede Serra Clara com 3.000 linhas contendo uma coluna numérica com outliers extremos, uma coluna de precipitação fortemente assimétrica e uma coluna categórica `estacao_id` com 120 categorias (incluindo categorias novas presentes apenas no teste). Compare em validação cruzada o desempenho de uma regressão logística usando (a) `MinMaxScaler` + `OrdinalEncoder` ingênuo versus (b) `RobustScaler` + `PowerTransformer` + `TargetEncoder` dentro de `ColumnTransformer`, verificando que o pipeline não quebra com categorias inéditas.",
    mastery: [
      "Identifica quais famílias de algoritmos dependem de escalonamento e escolhe entre `StandardScaler`, `RobustScaler` e transformações de potência.",
      "Configura `OneHotEncoder` com `handle_unknown='ignore'` e `min_frequency` para resiliência em produção.",
      "Aplica `TargetEncoder` com suavização e cross-fitting para variáveis categóricas de alta cardinalidade sem vazar o alvo.",
      "Usa `SplineTransformer` ou `log1p` para expor relações não lineares a modelos lineares.",
    ],
    selfCheck: [
      {
        question:
          "Por que `MinMaxScaler` pode degradar um modelo linear quando uma coluna tem 99 por cento dos valores entre 0 e 10 e um único outlier em 10.000?",
        answer:
          "O `MinMaxScaler` usa mínimo e máximo absolutos; o outlier em 10.000 esmaga 99 por cento dos dados reais dentro do minúsculo intervalo `[0.000, 0.001]`, quase apagando a variabilidade útil. `RobustScaler` (mediana e IQR) ou recorte/transformação logarítmica preservam a resolução na faixa principal.",
      },
      {
        question:
          "O que faz a suavização (smoothing) no `TargetEncoder` quando uma categoria aparece apenas 2 vezes no treino e ambas tiveram geada?",
        answer:
          "Sem suavização, a categoria receberia valor `1.0` (100 por cento de risco), causando forte sobreajuste. A suavização encolhe a estimativa da categoria rara em direção à média global do alvo proporcionalmente ao número de observações, reduzindo a variância sem perder o sinal das categorias frequentes.",
      },
    ],
  }),

  defineTopic("dt-engenharia-e-selecao-de-features", {
    summary:
      "Criar atributos informativos a partir do conhecimento do domínio (razões, interações, componentes cíclicos, agregações históricas) e selecionar variáveis relevantes por filtro, wrappers, penalização L1 e estabilidade entre folds.",
    why: "Em dados tabulares, construir representações que expressam a física do problema costuma trazer mais ganho do que trocar de algoritmo. Ao mesmo tempo, acumular centenas de features ruidosas ou redundantes aumenta variância, latência e custo de manutenção em produção.",
    subtopics: [
      {
        id: "dt-engenharia-e-selecao-de-features--features-de-dominio-e-razoes",
        text: "Atributos guiados por domínio: diferenças e razões físicas (como ponto de orvalho aproximado ou queda térmica entre 14h e 18h na Rede Serra Clara) dão a modelos lineares e árvores acesso direto a sinais que exigiriam muitas divisões para aproximar",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--interacoes-e-polinomios",
        text: "Termos de interação (`PolynomialFeatures(interaction_only=True)`): combinam pares de variáveis (como temperatura baixa multiplicada por vento fraco); controlar o grau para evitar explosão combinatória de colunas",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--atributos-ciclicos-e-calendario",
        text: "Codificação cíclica de tempo (hora do dia, dia do ano) via `seno` e `cosseno`: evita a descontinuidade artificial entre 23h e 0h ou entre 31 de dezembro e 1º de janeiro; lembrar que árvores ainda podem se beneficiar da posição bruta em conjunto",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--agregacoes-por-entidade-sem-fuga",
        text: "Agregações contextuais (como desvio da temperatura atual em relação à média histórica daquela estação no mesmo mês): normalizam o comportamento local de cada talhão desde que calculadas estritamente com dados passados",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--selecao-por-filtro",
        text: "Métodos de filtro (`VarianceThreshold`, correlação, `mutual_info_classif`/`mutual_info_regression`): rápidos e independentes do modelo para eliminar constantes e ruído óbvio, mas cegos a interações entre pares de variáveis",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--selecao-embutida-l1-e-arvores",
        text: "Métodos embutidos (embedded): regularização L1 (Lasso / logística L1) zera coeficientes redundantes automaticamente; `SelectFromModel` usa pesos ou importâncias — atenção à colinearidade, pois L1 escolhe arbitrariamente uma entre duas colunas quase idênticas",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--wrappers-rfe-e-permutacao",
        text: "Métodos wrapper (`RFE`, `RFECV`, `SequentialFeatureSelector`) e seleção por importância de permutação na validação: avaliam o ganho real fora da amostra, mas têm maior custo computacional e risco de sobreajuste se o conjunto de validação for pequeno",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--estabilidade-e-parcimonia",
        text: "Auditoria de estabilidade entre folds: uma feature útil aparece relevante na maioria dos folds da validação cruzada; se duas versões têm a mesma métrica dentro da margem de erro, preferir o conjunto menor e mais simples de manter em produção",
      },
      {
        id: "dt-engenharia-e-selecao-de-features--feature-por-feature-com-ablation",
        text: "Estudo de ablação: testar grupos de atributos novos contra a linha de base um bloco por vez e manter apenas o que entrega ganho consistente na validação cruzada, descartando features complexas que empatam",
      },
    ],
    tools: [
      "`scikit-learn.feature_selection` (`VarianceThreshold`, `mutual_info_*`, `SelectFromModel`, `RFECV`)",
      "`scikit-learn.inspection.permutation_importance`",
      "Caderno de ablação registrando métrica média e desvio padrão por grupo de features",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Feature Selection (filtros, wrappers e métodos embutidos)",
        url: "https://scikit-learn.org/stable/modules/feature_selection.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Feature Engineering Guide",
        url: "https://developers.google.com/machine-learning/data-prep",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Inspection (`permutation_importance`)",
        url: "https://scikit-learn.org/stable/inspection.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title:
          "An Introduction to Statistical Learning with Python (ISLP — Capítulo 6: Seleção de Variáveis)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Levante primeiro hipóteses físicas ou operacionais do domínio antes de gerar dezenas de combinações automáticas. Use a IA para sugerir atributos derivados plausíveis, mas submeta cada grupo a um teste de ablação rigoroso dentro da validação cruzada.",
      prompt:
        "Proponha 6 hipóteses de engenharia de atributos para prever geada às 18h na Rede Serra Clara.\n\nColunas brutas disponíveis até 18h: `temp_14h`, `temp_18h`, `umidade_18h`, `vento_18h`, `altitude_m`, `dia_do_ano` e histórico dos últimos 7 dias da mesma estação.\n\nTarefa:\n1. Para cada atributo proposto, escreva a fórmula exata, a justificativa física e confirme que não usa informação posterior às 18h.\n2. Indique qual atributo ajuda mais modelos lineares versus árvores.\n3. Proponha um plano de ablação em 3 rodadas para decidir quais atributos manter e quais descartar.",
    },
    challenge:
      "Usando um dataset sintético da Rede Serra Clara com 15 colunas (6 informativas, 2 deriváveis por razão/diferença e 7 de puro ruído), implemente dentro de um `Pipeline` com validação cruzada: (1) linha de base com colunas brutas, (2) adição de 2 features físicas derivadas (`queda_termica_14h_18h` e seno/cosseno do dia do ano), e (3) seleção de features com `SelectFromModel` ou `RFECV` dentro de cada fold. Relate a tabela de ablação e verifique quantas das 7 colunas de ruído foram eliminadas.",
    mastery: [
      "Cria atributos de domínio (razões, interações, componentes cíclicos e desvios históricos) sem vazamento temporal.",
      "Combina métodos de filtro, seleção embutida (L1) e wrappers (`RFECV`) estritamente dentro da validação cruzada.",
      "Avalia estabilidade das features selecionadas entre folds e aplica o princípio da parcimônia.",
      "Conduz estudos de ablação objetivos para decidir o que permanece no modelo.",
    ],
    selfCheck: [
      {
        question:
          "Você codificou `dia_do_ano` de 1 a 365 como inteiro em uma regressão linear. Por que representar o ciclo com `sin(2 * pi * dia / 365)` e `cos(2 * pi * dia / 365)` juntos é melhor do que usar apenas `sin`?",
        answer:
          "Com o inteiro puro, o modelo enxerga o dia 365 e o dia 1 como extremos opostos, embora sejam vizinhos no calendário. Usar apenas `sin` também não basta, porque dois dias distintos do ano compartilham o mesmo valor de seno (por exemplo, outono e primavera). O par `(sin, cos)` mapeia cada dia de forma única em um círculo contínuo.",
      },
      {
        question:
          "Por que duas features altamente correlacionadas podem apresentar importância por permutação baixa individualmente, mesmo sendo muito importantes para o modelo?",
        answer:
          "Ao embaralhar apenas uma das duas colunas correlacionadas, o modelo continua obtendo quase a mesma informação através da coluna gêmea intacta, sofrendo pouca queda de desempenho. Para avaliar corretamente grupos colineares, é preciso checar correlações ou permutar o bloco correlacionado junto.",
      },
    ],
  }),

  defineTopic("dt-pipelines-em-scikit-learn", {
    summary:
      "Encapsular pré-processamento heterogêneo, transformadores customizados (`BaseEstimator`, `TransformerMixin`) e estimador final em `Pipeline` e `ColumnTransformer` do scikit-learn, garantindo zero vazamento, busca de hiperparâmetros limpa e serialização segura.",
    why: "Scripts soltos que aplicam imputação em uma célula, escalonamento em outra e codificação manual no inferência acabam divergindo entre treino e serviço (training-serving skew). Um `Pipeline` único garante que exatamente as mesmas regras e parâmetros ajustados no treino sejam aplicados em validação, teste e produção.",
    subtopics: [
      {
        id: "dt-pipelines-em-scikit-learn--anatomia-do-pipeline",
        text: "Objeto `Pipeline`: encadeia transformadores (`fit`/`transform`) e um estimador final (`fit`/`predict`); chamar `cross_validate` ou `GridSearchCV` sobre o pipeline garante que cada fold execute `fit` do pré-processamento exclusivamente no treino daquele fold",
      },
      {
        id: "dt-pipelines-em-scikit-learn--columntransformer-heterogeneo",
        text: "`ColumnTransformer` para tabelas mistas: aplica sub-pipelines distintos em paralelo por grupo de colunas (numéricas, categóricas de baixa e alta cardinalidade) com `remainder='drop'` explícito para bloquear colunas esquecidas como `id`",
      },
      {
        id: "dt-pipelines-em-scikit-learn--make-column-selector-e-nomes",
        text: "Seleção robusta de colunas por lista explícita (preferida em produção para contrato rígido) ou `make_column_selector(dtype_include=...)`, além de `get_feature_names_out()` e `set_output(transform='pandas')` para rastrear nomes de colunas geradas",
      },
      {
        id: "dt-pipelines-em-scikit-learn--transformadores-customizados",
        text: "Escrever transformadores próprios herdando de `BaseEstimator` e `TransformerMixin` (ou `FunctionTransformer` para regras sem estado): salvar atributos aprendidos com sufixo `_` no `fit` (ex.: `self.limiar_`) e validar se foi ajustado com `check_is_fitted`",
      },
      {
        id: "dt-pipelines-em-scikit-learn--hiperparametros-em-pipeline",
        text: "Sintaxe de duplo sublinhado (`etapa__parametro`) para ajustar hiperparâmetros tanto do pré-processamento quanto do modelo juntos em busca de grade/aleatória (por exemplo, `prep__num__imputer__strategy` e `clf__C`)",
      },
      {
        id: "dt-pipelines-em-scikit-learn--transformed-target-regressor",
        text: "`TransformedTargetRegressor`: encapsula transformações do alvo `y` (como `np.log1p` e inverso `np.expm1`) dentro do pipeline, evitando esquecer de desfazer o log na inferência e corrigindo avaliações na escala original",
      },
      {
        id: "dt-pipelines-em-scikit-learn--serializacao-e-seguranca",
        text: "Salvar e carregar o pipeline inteiro (`joblib.dump`/`skops.io`): lembrar que `pickle`/`joblib` executam código arbitrário ao carregar (nunca carregar artefatos de origem não confiável) e fixar a mesma versão do scikit-learn entre treino e carga",
      },
      {
        id: "dt-pipelines-em-scikit-learn--inspecao-e-testes-do-pipeline",
        text: "Inspeção visual em cadernos (`set_config(display='diagram')`) e testes unitários do pipeline: conferir que `predict` aceita DataFrame bruto com nulos e categoria inédita sem levantar exceção e produz saída determinística",
      },
    ],
    tools: [
      "`scikit-learn.pipeline.Pipeline`, `ColumnTransformer`, `FunctionTransformer`, `TransformedTargetRegressor`",
      "`joblib` e `skops.io` para persistência de modelos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Pipelines and composite estimators (`sklearn.compose`)",
        url: "https://scikit-learn.org/stable/modules/compose.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Model persistence (segurança e compatibilidade de versões)",
        url: "https://scikit-learn.org/stable/model_persistence.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title:
          "scikit-learn: Developing scikit-learn estimators (`BaseEstimator`, `TransformerMixin`)",
        url: "https://scikit-learn.org/stable/developers/develop.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Common Pitfalls (evitando vazamento com Pipeline)",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe o diagrama do `ColumnTransformer` (quais colunas entram em qual ramo e qual o `remainder`) antes de escrever código. Use a IA para revisar a aderência de um transformador customizado à API do scikit-learn (`clone`, `get_params`, `check_is_fitted`).",
      prompt:
        "Revise meu transformador customizado e o `Pipeline` do scikit-learn abaixo para garantir compatibilidade com `cross_validate` e `GridSearchCV`.\n\nCódigo:\n```python\n[cole o transformador e o ColumnTransformer sem dados pessoais]\n```\n\nTarefa:\n1. Verifique se `__init__` guarda parâmetros sem modificá-los (exigência do `sklearn.base.clone`) e se os atributos aprendidos no `fit` terminam com `_`.\n2. Confira se há risco de mutar o DataFrame de entrada dentro do `transform`.\n3. Indique como testar esse pipeline com uma linha contendo `NaN` e uma categoria inédita.",
    },
    challenge:
      "Construa um `Pipeline` completo no scikit-learn para o conjunto sintético de alerta de geada da Rede Serra Clara combinando: (1) um transformador customizado `QuedaTermicaTransformer(BaseEstimator, TransformerMixin)` que cria `temp_14h - temp_18h` sem mutar a entrada, (2) um `ColumnTransformer` com ramos distintos para numéricas (`SimpleImputer` + `RobustScaler`), categóricas baixas (`OneHotEncoder(handle_unknown='ignore')`) e `remainder='drop'`, e (3) um classificador linear. Valide o pipeline com `cross_validate`, salve com `joblib`, recarregue e teste em uma nova observação contendo `NaN` e categoria inédita.",
    mastery: [
      "Monta `Pipeline` e `ColumnTransformer` com ramos separados por tipo de coluna e `remainder='drop'` explícito.",
      "Escreve transformadores customizados compatíveis com `BaseEstimator`, `TransformerMixin` e `clone`.",
      "Inspeciona nomes de features geradas (`get_feature_names_out`) e encapsula transformações do alvo com `TransformedTargetRegressor`.",
      "Serializa e valida o pipeline completo ciente dos riscos de segurança do `pickle`/`joblib` e de compatibilidade de versões.",
    ],
    selfCheck: [
      {
        question:
          "Por que a documentação do scikit-learn proíbe modificar parâmetros recebidos em `__init__` de um transformador customizado (por exemplo, converter lista em tupla ou aplicar validações ali)?",
        answer:
          "Porque `cross_validate` e `GridSearchCV` usam `sklearn.base.clone` para criar cópias limpas do estimador em cada fold comparando os atributos com a assinatura de `__init__`. Se `__init__` alterar os argumentos recebidos, `clone` pode falhar ou perder parâmetros; validações devem ocorrer dentro do `fit`.",
      },
      {
        question:
          "Por que `remainder='drop'` costuma ser mais seguro do que `remainder='passthrough'` no `ColumnTransformer` em produção?",
        answer:
          "Com `passthrough`, qualquer coluna extra que apareça no DataFrame — como identificadores, datas brutas ou colunas novas adicionadas pela engenharia — passa direto para o modelo, podendo causar erro de tipo ou vazamento silencioso. Com `drop`, apenas as colunas explicitamente declaradas entram no modelo.",
      },
    ],
  }),
];
