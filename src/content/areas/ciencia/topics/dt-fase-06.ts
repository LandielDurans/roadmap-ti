import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_06: Topic[] = [
  defineTopic("dt-classes-desbalanceadas-e-limiares", {
    summary:
      "Avaliar e operar classificadores em eventos raros escolhendo PR-AUC, ajustando pesos ou reamostragem sem vazamento e definindo o limiar de decisão a partir da matriz de custos.",
    why: "Eventos críticos como geada severa, falha de bomba ou fraude ocorrem em uma fração mínima dos registros. Nessas bases, a acurácia esconde modelos inúteis, a curva ROC pode parecer otimista demais e aplicar SMOTE antes da validação fabrica desempenho falso que desaparece em produção.",
    subtopics: [
      {
        id: "dt-classes-desbalanceadas-e-limiares--roc-auc-vs-pr-auc",
        text: "Curva ROC-AUC versus curva Precisão-Revocação (PR-AUC / Average Precision): por que muitos verdadeiros negativos mantêm a taxa de falsos positivos baixa na ROC enquanto a precisão desaba na PR",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--limiar-por-matriz-de-custos",
        text: "Escolha do limiar de decisão pela matriz de custos: transformar o custo de um falso negativo (perder uma geada na Rede Serra Clara) e de um falso positivo (acionar aquecedores à toa) em um corte ótimo fora da amostra",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--pesos-de-classe",
        text: "Pesos de classe (`class_weight='balanced'`, `scale_pos_weight`): como reponderar a função de perda altera a fronteira e distorce as probabilidades brutas, exigindo recalibração posterior se probabilidades reais forem usadas",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--smote-e-undersampling",
        text: "Sobreamostragem (SMOTE, RandomOverSampler) e subamostragem (RandomUnderSampler): quando a reamostragem ajuda fronteiras de baixa densidade e por que ela frequentemente não supera ajustar apenas o limiar em GBDT",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--vazamento-com-smote",
        text: "Regra rígida contra vazamento na reamostragem: usar `imblearn.pipeline.Pipeline` para aplicar SMOTE exclusivamente dentro de cada fold de treino, mantendo a proporção real da classe na validação e no teste",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--tuned-threshold-classifier",
        text: "Ajuste sistemático de limiar com `TunedThresholdClassifierCV` no scikit-learn: otimizar F-beta ou lucro esperado por validação cruzada sem tocar no conjunto de teste",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--fbeta-e-restricoes-operacionais",
        text: "F-beta e métricas sob restrição de capacidade: otimizar revocação fixando um teto de falsos positivos ou de alertas diários que a equipe de campo consegue atender",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--baseline-de-prevalencia",
        text: "Linha de base de prevalência na PR-AUC: diferente da ROC-AUC (onde o acaso vale 0,5), na PR-AUC o acaso equivale à taxa real da classe positiva; comparar modelos exige ler a distância acima desse piso",
      },
      {
        id: "dt-classes-desbalanceadas-e-limiares--desbalanceamento-extremo-vs-anomalia",
        text: "Quando o desbalanceamento é extremo (poucas dezenas de positivos): avaliar coleta direcionada de rótulos, foco em engenharia de features e fronteira com detecção de anomalias",
      },
    ],
    tools: [
      "scikit-learn (`average_precision_score`, `PrecisionRecallDisplay`, `TunedThresholdClassifierCV`)",
      "imbalanced-learn (`Pipeline`, `SMOTE`, `RandomUnderSampler`)",
      "NumPy e Matplotlib para curvas de custo esperado em função do limiar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Model Evaluation (ROC, Precision-Recall e ajuste de limiar)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "imbalanced-learn: Over-sampling (SMOTE e pipelines sem vazamento)",
        url: "https://imbalanced-learn.org/stable/over_sampling.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title:
          "Google Machine Learning Crash Course: Classification, Thresholding and Imbalanced Data",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para converter custos operacionais descritos em linguagem de negócio em uma função de pontuação customizada (`make_scorer`) e para auditar se há SMOTE fora do fold. Valide a curva de custo esperado sempre em dados com a prevalência real.",
      prompt:
        "Ajude a definir a métrica e o limiar de decisão para o classificador de evento raro abaixo.\n\nEvento e prevalência real: [ex.: geada severa em 1,8% das noites na Rede Serra Clara; sem dados pessoais].\nCusto operacional: [custo de um falso positivo vs custo de um falso negativo, ou limite diário de alertas].\nResultados atuais no limiar 0,5:\n[cole ROC-AUC, PR-AUC, precisão, revocação e matriz de confusão na validação]\n\nTarefa:\n1. Explique por que a ROC-AUC e a PR-AUC contam histórias diferentes nesses números.\n2. Escreva a expressão do custo esperado em função de FP e FN e mostre como escolher o limiar via `TunedThresholdClassifierCV` sem vazar o teste.\n3. Diga se vale testar `class_weight` ou SMOTE neste caso e qual distorção nas probabilidades eu precisaria corrigir depois.\n\nRegras:\n- Mantenha a prevalência real na validação e no teste.\n- Não recomende acurácia como critério de decisão.",
    },
    challenge:
      "Simule 10.000 noites da Rede Serra Clara com 2% de geada severa, onde cada falso negativo custa 20 unidades e cada falso positivo custa 1 unidade. Compare um LightGBM padrão com limiar otimizado por custo contra o mesmo modelo treinado com SMOTE dentro de um `imblearn.pipeline.Pipeline`. Entregue um script reproduzível mostrando PR-AUC, custo total no teste intocado e o erro que ocorreria se o SMOTE fosse aplicado antes do `train_test_split`.",
    mastery: [
      "Explica por que PR-AUC revela falhas de precisão em classes raras que a ROC-AUC mascara.",
      "Constrói uma função de custo esperado com pesos de FP e FN para escolher o limiar ótimo fora da amostra.",
      "Aplica reamostragem exclusivamente dentro dos folds de treino usando pipeline dedicado.",
      "Reconhece que `class_weight` e SMOTE alteram a calibração das probabilidades previstas.",
    ],
    selfCheck: [
      {
        question:
          "Por que aplicar SMOTE no conjunto inteiro antes de dividir em treino e teste produz uma PR-AUC artificialmente alta?",
        answer:
          "O SMOTE cria exemplos sintéticos interpolando vizinhos da classe minoritária. Feito antes do split, pontos sintéticos quase idênticos a registros de teste entram no treino, vazando informação direta do teste e inflando drasticamente precisão e revocação de forma irreal.",
      },
      {
        question:
          "Um modelo tem ROC-AUC de 0,95 em uma base com 0,5% de eventos positivos. Isso garante que os alertas disparados terão alta precisão?",
        answer:
          "Não. Com 99,5% de negativos, mesmo uma taxa de falsos positivos de 2% gera cerca de quatro vezes mais falsos positivos do que verdadeiros positivos, derrubando a precisão para perto de 20%. É necessário inspecionar a PR-AUC e a precisão no limiar operacional.",
      },
    ],
  }),

  defineTopic("dt-calibracao-de-probabilidades", {
    summary:
      "Medir e corrigir a calibração de probabilidades previstas com Brier score, log-loss, diagramas de confiabilidade, Platt scaling e regressão isotônica.",
    why: "Um modelo pode ordenar perfeitamente os casos mais arriscados (alta AUC) e ainda assim mentir na magnitude da probabilidade: dizer 0,80 onde o evento ocorre em quatro de cada dez casos. Quando a decisão combina probabilidade com custo financeiro ou agrega riscos entre talhões, calibração vira requisito técnico obrigatório.",
    subtopics: [
      {
        id: "dt-calibracao-de-probabilidades--ordenacao-vs-calibracao",
        text: "Discriminação (ordenação medida por ROC-AUC) versus calibração (frequência observada bater com a probabilidade prevista): por que modelos com mesma AUC podem ter qualidades probabilísticas opostas",
      },
      {
        id: "dt-calibracao-de-probabilidades--brier-e-log-loss",
        text: "Regras de pontuação estritamente próprias: Brier score (erro quadrático médio das probabilidades) e log-loss (entropia cruzada), além do erro esperado de calibração (ECE, Expected Calibration Error)",
      },
      {
        id: "dt-calibracao-de-probabilidades--diagramas-confiabilidade",
        text: "Diagramas de confiabilidade (calibration curves): agrupar previsões em faixas uniformes ou por quantis (`strategy='quantile'`) e ler curvas em S (subconfiança) ou S invertido (sobreconfiança)",
      },
      {
        id: "dt-calibracao-de-probabilidades--comportamento-por-familia",
        text: "Perfil típico de calibração por família: regressão logística tende a ser bem calibrada quando bem especificada; Naive Bayes, SVMs e árvores impulsionadas frequentemente exibem distorção sistemática",
      },
      {
        id: "dt-calibracao-de-probabilidades--platt-scaling",
        text: "Platt scaling (`method='sigmoid'`): ajustar uma regressão logística sobre os escores do modelo em dados separados; funciona bem com poucas amostras quando a distorção tem forma sigmoide",
      },
      {
        id: "dt-calibracao-de-probabilidades--regressao-isotonica",
        text: "Regressão isotônica (`method='isotonic'`): calibrador não paramétrico monotônico flexível que corrige distorções arbitrárias, mas sobreajusta facilmente se o conjunto de calibração for pequeno",
      },
      {
        id: "dt-calibracao-de-probabilidades--particao-de-calibracao",
        text: "Disciplina de dados na calibração: nunca calibrar sobre o mesmo conjunto usado para treinar o modelo; usar partição dedicada de calibração ou `CalibratedClassifierCV` com validação cruzada interna",
      },
      {
        id: "dt-calibracao-de-probabilidades--efeito-reamostragem-calibracao",
        text: "Recalibrar após `class_weight` ou subamostragem: como a alteração da prevalência no treino desloca os log-odds e pode ser revertida analiticamente ou por calibrador pós-treino",
      },
    ],
    tools: [
      "scikit-learn (`CalibratedClassifierCV`, `calibration_curve`, `CalibrationDisplay`, `brier_score_loss`, `log_loss`)",
      "NumPy e Matplotlib para histogramas de probabilidades previstas junto à curva de confiabilidade",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Probability Calibration (Platt scaling e regressão isotônica)",
        url: "https://scikit-learn.org/stable/modules/calibration.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Brier score e log-loss",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html#brier-score-loss",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google Machine Learning Crash Course: Prediction Bias and Calibration",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para interpretar o formato de um diagrama de confiabilidade e escolher entre `sigmoid` e `isotonic` conforme o tamanho do conjunto de calibração. Verifique sempre se o Brier score e a log-loss melhoraram no conjunto de teste sem derrubar a PR-AUC.",
      prompt:
        "Avalie a calibração do classificador abaixo e recomende a estratégia de ajuste pós-treino.\n\nModelo base: [ex.: XGBoost ou SVM treinado para prever perda por granizo na Rede Serra Clara].\nTamanho da partição de calibração disponível: [nº de linhas e nº de positivos; sem dados pessoais].\nMétricas antes da calibração (validação): [ROC-AUC, Brier score, log-loss, resumo dos bins do diagrama de confiabilidade].\n\nTarefa:\n1. Diga se a curva descrita indica sobreconfiança, subconfiança ou deslocamento de prevalência.\n2. Recomende entre Platt scaling (`sigmoid`) e regressão isotônica (`isotonic`) considerando o tamanho da amostra de calibração.\n3. Liste o passo a passo seguro com `CalibratedClassifierCV` para não vazar treino nem teste.\n\nRegras:\n- Considere quantos exemplos caem em cada bin antes de julgar o diagrama.\n- Alerte se houve uso prévio de `class_weight` ou reamostragem.",
    },
    challenge:
      "Treine um `GradientBoostingClassifier` e um `GaussianNB` em um conjunto de classificação da Rede Serra Clara, plote o diagrama de confiabilidade (`CalibrationDisplay`) com `strategy='quantile'` e compare Brier score, log-loss e ROC-AUC antes e depois de aplicar `CalibratedClassifierCV` com `sigmoid` e `isotonic`. Entregue o gráfico comparativo e uma nota mostrando quantos exemplos foram necessários para a regressão isotônica deixar de piorar a log-loss no teste.",
    mastery: [
      "Explica a diferença entre discriminação (AUC) e calibração (Brier score, log-loss e curva de confiabilidade).",
      "Lê diagramas de confiabilidade identificando sobreconfiança, subconfiança e faixas esparsas.",
      "Aplica Platt scaling e regressão isotônica sem vazar dados de treino usando partição separada ou `CalibratedClassifierCV`.",
      "Justifica por que sistemas baseados em valor esperado exigem probabilidades calibradas.",
    ],
    selfCheck: [
      {
        question:
          "Se você dividir todas as probabilidades previstas de um classificador por 2, o que acontece com a ROC-AUC e com o Brier score?",
        answer:
          "A ROC-AUC permanece exatamente idêntica, pois dividir por uma constante positiva preserva a ordem relativa de todos os exemplos. Já o Brier score e a log-loss pioram drasticamente porque as probabilidades deixam de refletir a frequência real dos eventos.",
      },
      {
        question:
          "Por que ajustar regressão isotônica em um conjunto de calibração com apenas 150 linhas costuma piorar as previsões em produção?",
        answer:
          "A regressão isotônica ajusta uma função escada monotônica com muitos graus de liberdade. Com poucas amostras, ela se ajusta ao ruído da partição de calibração e produz degraus bruscos (incluindo probabilidades exatamente 0 ou 1) que geram log-loss enorme em dados novos; nesses casos, Platt scaling é mais seguro.",
      },
    ],
  }),

  defineTopic("dt-interpretabilidade-shap-e-pdp", {
    summary:
      "Inspecionar o comportamento global e local de modelos preditivos com importância por permutação, gráficos PDP, curvas ICE e valores SHAP sem confundir explicação de modelo com relação causal.",
    why: "Equipes técnicas e gestores precisam depurar se um modelo aprendeu sinais físicos legítimos ou atalhos espúrios. Ao mesmo tempo, usar SHAP ou PDP sem entender correlação entre features leva a recomendações de intervenção erradas na operação da Rede Serra Clara.",
    subtopics: [
      {
        id: "dt-interpretabilidade-shap-e-pdp--global-vs-local",
        text: "Interpretabilidade intrínseca (modelos lineares, árvores rasas, GAMs) versus métodos pós-hoc agnósticos de modelo, distinguindo explicação global (comportamento médio) de explicação local (uma previsão específica)",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--importancia-por-permutacao",
        text: "Importância por permutação (`permutation_importance`): medir a queda real da métrica na validação ao embaralhar cada feature, e o alerta de diluição quando duas variáveis são colineares",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--pdp-e-ice",
        text: "Partial Dependence Plots (PDP) e Individual Conditional Expectation (ICE): como a média do PDP pode ocultar efeitos heterogêneos que só aparecem nas curvas individuais ICE",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--armadilha-extrapolacao-pdp",
        text: "Extrapolação fora da distribuição em PDP e permutação: combinar valores improváveis de features correlacionadas (como altitude de 1.800 m com temperatura tropical) avalia o modelo onde ele nunca treinou",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--valores-shap-fundamentos",
        text: "Valores SHAP (SHapley Additive exPlanations): atribuição aditiva vinda da teoria dos jogos onde a soma das contribuições das features leva exatamente do valor base à previsão do registro",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--treeshap-e-visualizacoes",
        text: "TreeSHAP para ensembles de árvores (rápido e exato) versus KernelSHAP (agnóstico e mais lento), e leitura de gráficos `beeswarm`, `waterfall` e `dependence` para detectar interações",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--shap-nao-e-causalidade",
        text: "SHAP explica o modelo, não o mundo real: uma feature com valor SHAP alto pode ser apenas um marcador correlacionado; intervir nela na operação sem análise causal pode não mudar o resultado",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--depuracao-de-vazamento-com-shap",
        text: "Uso prático de SHAP na auditoria técnica: detectar vazamento de dados, variáveis proxy inesperadas e quebras abruptas de comportamento em faixas extremas de sensores",
      },
      {
        id: "dt-interpretabilidade-shap-e-pdp--comunicacao-de-explicacoes",
        text: "Comunicar explicações para especialistas de domínio: traduzir gráficos waterfall de casos extremos da Rede Serra Clara em perguntas verificáveis de engenharia de features",
      },
    ],
    tools: [
      "SHAP (`shap.TreeExplainer`, `shap.plots.beeswarm`, `shap.plots.waterfall`, `shap.plots.scatter`)",
      "scikit-learn (`permutation_importance`, `PartialDependenceDisplay` com `kind='both'`)",
      "Matplotlib para inspecionar matrizes de correlação ao lado das explicações",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SHAP Documentation: Introduction, TreeExplainer e guias de visualização",
        url: "https://shap.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Inspection (Permutation Importance, PDP e ICE)",
        url: "https://scikit-learn.org/stable/inspection.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Permutation feature importance (efeito de features correlacionadas)",
        url: "https://scikit-learn.org/stable/modules/permutation_importance.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar se uma conclusão tirada de gráficos SHAP ou PDP está escorregando para linguagem causal indevida e para sugerir agrupamento de features correlacionadas antes de interpretar importâncias. Confira sempre os valores SHAP diretamente no código.",
      prompt:
        "Audite as conclusões de interpretabilidade abaixo e aponte onde há risco de interpretação falsa.\n\nModelo e alvo: [ex.: LightGBM prevendo estresse hídrico na Rede Serra Clara].\nCorrelações relevantes entre features: [ex.: umidade do ar e radiação solar com r = -0,78; sem dados pessoais].\nAchados observados (permutação, PDP/ICE e SHAP):\n[descreva as top 5 features e as conclusões que a equipe pretende levar ao campo]\n\nTarefa:\n1. Separe quais afirmações são válidas sobre o comportamento do modelo e quais exigem evidência causal que o SHAP não fornece.\n2. Aponte onde a correlação entre features pode estar diluindo a importância por permutação ou distorcendo o PDP.\n3. Sugira dois gráficos de verificação (ex.: curva ICE ou gráfico de dependência SHAP colorido por interação) para testar as hipóteses.\n\nRegras:\n- Não trate importância de feature como sinônimo de efeito de intervenção.\n- Se houver suspeita de vazamento em alguma feature do topo, destaque imediatamente.",
    },
    challenge:
      "Treine um `LGBMRegressor` em dados da Rede Serra Clara contendo um par de sensores climáticos fortemente correlacionados e uma interação real entre vento e umidade. Gere e compare: importância por permutação na validação, `PartialDependenceDisplay(..., kind='both')` (PDP + ICE) e gráficos `beeswarm` e `waterfall` via `shap.TreeExplainer`. Entregue um parecer curto destacando uma interação visível nas curvas ICE/SHAP que o PDP médio escondeu e explicando o que aconteceu com a importância das variáveis correlacionadas.",
    mastery: [
      "Calcula e interpreta importância por permutação na validação, reconhecendo o efeito de colinearidade.",
      "Combina curvas ICE com PDP para detectar efeitos heterogêneos mascarados pela média.",
      "Usa `TreeExplainer` do SHAP para explicar previsões globais e individuais e depurar comportamentos anômalos.",
      "Distingue claramente explicação do comportamento do modelo de inferência causal sobre o fenômeno real.",
    ],
    selfCheck: [
      {
        question:
          "Duas variáveis idênticas (ou com correlação 0,98) entram em uma Random Forest. O que tende a acontecer com a importância por permutação de cada uma delas?",
        answer:
          "A importância por permutação de ambas cai drasticamente e pode ficar próxima de zero. Ao embaralhar apenas uma delas, o modelo ainda lê praticamente a mesma informação na variável gêmea, sofrendo pouca queda na métrica mesmo que o par seja crucial para a previsão.",
      },
      {
        question:
          "Um gráfico SHAP mostra que `horas_de_irrigacao_ontem` tem contribuição positiva forte para prever doença fúngica. Isso autoriza concluir que reduzir a irrigação eliminará a doença?",
        answer:
          "Não automaticamente. O SHAP mede como o modelo usa a variável para prever, não o efeito causal de uma intervenção. A irrigação pode estar correlacionada com temperatura, cultivar ou solo mal drenado; validar a intervenção exige análise causal ou experimento controlado.",
      },
    ],
  }),

  defineTopic("dt-analise-de-erros-e-fatias", {
    summary:
      "Transformar métricas agregadas em um plano concreto de melhoria fatiando o desempenho por subgrupos críticos, inspecionando os piores erros e auditando a qualidade dos rótulos.",
    why: "Um modelo com F1 global de 0,88 pode estar errando quase metade dos casos em talhões de altitude extrema ou em sensores de um fabricante específico. Sem fatiamento sistemático e inspeção manual dos piores erros, a equipe ajusta hiperparâmetros no escuro enquanto o problema real está nos dados ou nos rótulos.",
    subtopics: [
      {
        id: "dt-analise-de-erros-e-fatias--limite-da-metrica-global",
        text: "Por que a métrica global esconde falhas graves: efeito de Simpson em avaliação de modelos quando um subgrupo grande e fácil domina a média e mascara um segmento crítico",
      },
      {
        id: "dt-analise-de-erros-e-fatias--fatiamento-por-subgrupos",
        text: "Fatiamento sistemático (error slicing): segmentar erros por altitude, estação do ano, tipo de sensor, faixa de volume, ausência de atributos ou safra para localizar bolsões de erro",
      },
      {
        id: "dt-analise-de-erros-e-fatias--inspecao-piores-erros",
        text: "Auditoria dos piores erros (high-loss examples): ordenar previsões pela maior perda individual (log-loss ou erro absoluto) e ler de 30 a 50 casos concretos para categorizar causas raiz",
      },
      {
        id: "dt-analise-de-erros-e-fatias--taxonomia-de-falhas",
        text: "Taxonomia prática de causas de erro: dado corrompido na entrada, rótulo errado ou ambíguo, feature faltante de contexto, mudança de regime temporal ou limitação real do modelo",
      },
      {
        id: "dt-analise-de-erros-e-fatias--rotulos-ruidosos",
        text: "Detecção de rótulos ruidosos (label noise): usar previsões fora da amostra (out-of-fold) altamente confiantes que discordam do rótulo para priorizar revisão com especialistas, sem nunca limpar apenas o teste",
      },
      {
        id: "dt-analise-de-erros-e-fatias--matriz-confusao-ponderada",
        text: "Matriz de confusão ponderada por impacto operacional: classificar erros pelo prejuízo gerado em vez de contar cada linha com peso 1",
      },
      {
        id: "dt-analise-de-erros-e-fatias--priorizacao-por-teto-de-ganho",
        text: "Priorização orientada ao teto de ganho: estimar quantos pontos de erro somem se cada categoria da taxonomia for resolvida antes de escrever código de engenharia de features",
      },
      {
        id: "dt-analise-de-erros-e-fatias--protecao-do-conjunto-de-teste",
        text: "Regra de higiene na análise de erros: conduzir todo o fatiamento e inspeção manual no conjunto de validação (ou out-of-fold), preservando o conjunto de teste como auditoria final cega",
      },
    ],
    tools: [
      "pandas ou Polars para agregação de métricas por fatia com contagem mínima e intervalo bootstrap",
      "scikit-learn (`confusion_matrix`, `classification_report`, `cross_val_predict`)",
      "Planilha ou tabela Markdown de taxonomia de erros para registrar causas raiz",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google Developers: Testing and Debugging in Machine Learning",
        url: "https://developers.google.com/machine-learning/testing-debugging",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Model Evaluation (métricas por classe e matrizes de confusão)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Developers: Rules of Machine Learning (foco em dados e depuração)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para agrupar notas de inspeção manual de 30 erros em uma taxonomia clara e calcular o teto de ganho de cada frente. Nunca peça ao modelo de linguagem para adivinhar por que os erros ocorrem sem fornecer a tabela real de fatias e exemplos.",
      prompt:
        "Ajude a priorizar o plano de correção a partir da tabela de análise de erros abaixo.\n\nContexto: [ex.: modelo de alerta de geada na Rede Serra Clara, validado por safra].\nMétrica global na validação: [valor].\nDesempenho por fatia (fatia | n | erro/F1 | impacto estimado) e resumo de 30 piores erros:\n[cole tabela sintética sem dados pessoais]\n\nTarefa:\n1. Agrupe as falhas relatadas em até 4 categorias de causa raiz (dados, rótulos, features, modelo).\n2. Calcule qual categoria oferece o maior teto de redução de erro se corrigida.\n3. Proponha o próximo experimento mínimo para validar a hipótese principal sem tocar no conjunto de teste.\n\nRegras:\n- Sinalize fatias com `n` muito pequeno onde a diferença pode ser apenas ruído amostral.\n- Não sugira trocar de algoritmo se o gargalo apontar para dado ou rótulo.",
    },
    challenge:
      "Pegue o melhor modelo treinado na Fase 5 para a Rede Serra Clara, gere previsões out-of-fold na validação e construa uma rotina em Python que fatia o erro por altitude, estação do ano e presença de valores imputados (exigindo `n >= 30` por fatia e intervalo de confiança bootstrap). Liste os 20 piores erros individuais, rotule a causa raiz de cada um em uma tabela Markdown e execute uma única melhoria direcionada comprovando a queda do erro na fatia crítica.",
    mastery: [
      "Constrói tabelas de fatiamento por subgrupos críticos com tamanho de amostra e incerteza.",
      "Inspeciona os exemplos de maior perda na validação para classificar causas raiz entre dados, rótulos, features e modelo.",
      "Usa previsões out-of-fold para sinalizar rótulos suspeitos sem contaminar o conjunto de teste.",
      "Prioriza melhorias pelo teto de ganho estimado em vez de testar algoritmos aleatoriamente.",
    ],
    selfCheck: [
      {
        question:
          "Você encontrou 15 rótulos claramente errados ao inspecionar os piores erros na validação. O que acontece se você corrigir esses rótulos apenas no conjunto de teste?",
        answer:
          "Corrigir rótulos apenas no teste (ou em casos escolhidos por terem gerado erro do modelo) invalida a avaliação, pois infla artificialmente a métrica do modelo atual sem melhorar sua capacidade real em dados futuros. Qualquer revisão de rotulagem deve seguir um protocolo cego e uniforme, começando pelo processo de coleta e pelo treino/validação.",
      },
      {
        question:
          "Uma fatia de talhões acima de 1.600 m tem apenas 8 registros na validação e apresentou erro 30% maior que a média. Você deve imediatamente criar um modelo separado para ela?",
        answer:
          "Não. Com apenas 8 registros, a variância da estimativa é enorme e o desvio pode ser ruído amostral. Primeiro é preciso medir o intervalo de confiança, inspecionar os 8 casos manualmente para ver se há falha de sensor e avaliar coleta ou regularização hierárquica antes de fragmentar o modelo.",
      },
    ],
  }),

  defineTopic("dt-incerteza-e-predicao-conformal", {
    summary:
      "Quantificar incerteza nas previsões com regressão quantílica e construir intervalos ou conjuntos com garantia estatística de cobertura finita usando predição conformal.",
    why: "Uma previsão pontual de 18 toneladas por hectare não informa se o cenário varia entre 17 e 19 ou entre 8 e 28. Para dimensionar estoque, logística de colheita ou reserva de água na Rede Serra Clara, decidir com intervalos calibrados evita surpresas caras.",
    subtopics: [
      {
        id: "dt-incerteza-e-predicao-conformal--aleatoria-vs-epistemica",
        text: "Incerteza aleatória (ruído intrínseco dos dados, irredutível mesmo com mais amostras) versus incerteza epistêmica (desconhecimento do modelo em regiões pouco observadas, redutível com mais dados)",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--regressao-quantilica",
        text: "Regressão quantílica com pinball loss (`QuantileRegressor`, LightGBM/XGBoost `objective='quantile'`): estimar diretamente os percentis 10, 50 e 90 para capturar heterocedasticidade sem assumir erros normais",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--cruzamento-de-quantis",
        text: "Limites da regressão quantílica isolada: intervalos podem ficar estreitos demais fora da amostra (subcobertura) e modelos treinados separadamente podem produzir cruzamento de quantis (q90 menor que q10)",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--predicao-conformal-split",
        text: "Predição conformal dividida (Split Conformal Prediction): usar resíduos absolutos em um conjunto de calibração separado para construir intervalos com cobertura garantida em amostra finita sem assumir distribuição paramétrica",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--premissa-permutabilidade",
        text: "Premissa de permutabilidade (exchangeability): a garantia de cobertura `1 - alpha` vale quando calibração e teste vêm da mesma distribuição; quebra sob mudança de distribuição (drift) ou forte dependência temporal",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--cqr-intervalos-adaptativos",
        text: "Conformalized Quantile Regression (CQR): combinar regressão quantílica com ajuste conformal para obter intervalos cuja largura se adapta à dificuldade local de cada observação mantendo cobertura válida",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--conjuntos-conformais-classificacao",
        text: "Predição conformal para classificação multiclasse: retornar um conjunto de classes candidatas (que encolhe para 1 classe nos casos fáceis e cresce nos ambíguos) com taxa de erro controlada",
      },
      {
        id: "dt-incerteza-e-predicao-conformal--avaliacao-cobertura-e-largura",
        text: "Avaliar qualidade de intervalos: medir cobertura empírica global e por fatia junto com a largura média (eficiência); um intervalo trivialmente gigante cobre 95% mas não ajuda a decidir",
      },
    ],
    tools: [
      "MAPIE (`MapieRegressor`, `MapieQuantileRegressor`, `MapieClassifier`)",
      "scikit-learn (`QuantileRegressor`, `GradientBoostingRegressor(loss='quantile')`)",
      "LightGBM com `objective='quantile'` e Matplotlib para bandas de previsão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MAPIE Documentation: Conformal Prediction para regressão e classificação",
        url: "https://mapie.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Quantile Regression",
        url: "https://scikit-learn.org/stable/modules/linear_model.html#quantile-regression",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Prediction Intervals for Gradient Boosting Regression",
        url: "https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar a adequação entre Split Conformal, CQR e regressão quantílica pura no seu problema e para revisar o cálculo do quantil corrigido `(n+1)*(1-alpha)/n`. Sempre meça cobertura empírica e largura média no conjunto de teste.",
      prompt:
        "Ajude a escolher e validar a técnica de quantificação de incerteza para o modelo de regressão abaixo.\n\nProblema: [ex.: prever demanda hídrica semanal por talhão na Rede Serra Clara, com variância maior em semanas quentes; sem dados pessoais].\nMeta de cobertura: [ex.: 90%, alpha = 0,10].\nDados disponíveis: [nº de linhas de treino, calibração e teste; indique se há drift temporal].\n\nTarefa:\n1. Compare Split Conformal simples versus Conformalized Quantile Regression (CQR) frente à heterocedasticidade descrita.\n2. Aponte como verificar se a premissa de permutabilidade foi violada entre calibração e teste.\n3. Defina as métricas que devo reportar (cobertura global, cobertura por fatia e largura média) para julgar se o intervalo é útil operacionalmente.\n\nRegras:\n- Não confunda intervalo de confiança da média com intervalo de predição para uma nova observação.\n- Alerte sobre o risco de reutilizar dados de treino na calibração conformal.",
    },
    challenge:
      "Gere um conjunto de dados heterocedásticos da Rede Serra Clara (onde o ruído da previsão de safra cresce com a variabilidade térmica) e compare três abordagens para intervalos de 90%: regressão quantílica pura em LightGBM, Split Conformal com largura fixa e CQR usando MAPIE. Entregue um gráfico das bandas de previsão e uma tabela comparando cobertura empírica global, cobertura nas fatias de baixo e alto ruído e largura média dos intervalos no teste.",
    mastery: [
      "Distingue incerteza aleatória de epistêmica e intervalo de confiança de intervalo de predição.",
      "Treina modelos de regressão quantílica usando pinball loss e identifica problemas de subcobertura.",
      "Implementa Split Conformal e CQR (com MAPIE ou do zero) garantindo separação entre treino e calibração.",
      "Avalia intervalos combinando cobertura empírica (global e por fatia) com largura média e conhece o limite da permutabilidade.",
    ],
    selfCheck: [
      {
        question:
          "Qual a diferença prática entre Split Conformal simples e CQR (Conformalized Quantile Regression) quando os erros são heterocedásticos?",
        answer:
          "O Split Conformal simples usa um único quantil de resíduo absoluto, gerando intervalos de largura constante para todas as observações — largos demais em regiões fáceis e estreitos demais em regiões ruidosas. O CQR parte de quantis estimados localmente e aplica o ajuste conformal sobre eles, adaptando a largura à incerteza local sem perder a garantia de cobertura marginal.",
      },
      {
        question:
          "A predição conformal garante cobertura de 90% mesmo se a distribuição dos dados mudar drasticamente na próxima safra?",
        answer:
          "Não. A garantia matemática em amostra finita depende da premissa de permutabilidade (exchangeability) entre o conjunto de calibração e os novos dados. Sob mudança de distribuição (covariate ou concept drift), a cobertura empírica pode cair abaixo do nível nominal, exigindo recalibração contínua ou variantes adaptativas.",
      },
    ],
  }),

  defineTopic("dt-equidade-e-vies-algoritmico", {
    summary:
      "Auditar e mitigar disparidades de desempenho entre subgrupos usando métricas de equidade, análise de variáveis proxy, trade-offs matemáticos e ferramentas como Fairlearn.",
    why: "Modelos treinados sobre históricos desiguais ou amostras mal representadas reproduzem e amplificam distorções em crédito, triagem, alocação de recursos ou acesso a programas agrícolas. Medir erro desagregado, entender limites matemáticos entre critérios de justiça e documentar escolhas é parte central da responsabilidade técnica.",
    subtopics: [
      {
        id: "dt-equidade-e-vies-algoritmico--fontes-de-vies",
        text: "Fontes técnicas de viés no ciclo de ML: viés histórico nos dados, viés de representação (subgrupos subamostrados), viés de medição (sensores ou rótulos menos precisos em certas regiões) e viés de agregação",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--variaveis-proxy",
        text: "Por que remover a coluna sensível não garante equidade (fairness through unawareness): variáveis proxy como CEP, código de cooperativa ou faixa de área reconstruem o atributo excluído por correlação",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--paridade-demografica",
        text: "Paridade demográfica (Demographic Parity): exigir taxas semelhantes de decisões positivas entre grupos; quando faz sentido em alocação de oportunidades e quando conflita com diferenças reais de taxa base",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--igualdade-oportunidades-e-odds",
        text: "Igualdade de oportunidades (Equal Opportunity, paridade na taxa de verdadeiros positivos) e Equalized Odds (paridade em verdadeiros positivos e falsos positivos entre grupos)",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--teorema-impossibilidade",
        text: "Teorema da impossibilidade em equidade: quando as taxas base diferem entre grupos, um modelo imperfeito não pode satisfazer simultaneamente calibração por grupo, igualdade de falsos positivos e igualdade de falsos negativos",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--auditoria-com-fairlearn",
        text: "Auditoria desagregada com `MetricFrame` do Fairlearn: calcular precisão, revocação, taxa de seleção e diferença/razão entre pior e melhor grupo de forma reproduzível",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--estrategias-mitigacao",
        text: "Mitigação em três pontos do pipeline: pré-processamento (reponderação e coleta dirigida), in-processing (`ExponentiatedGradient` com restrições) e pós-processamento (`ThresholdOptimizer` por grupo, observando limites legais)",
      },
      {
        id: "dt-equidade-e-vies-algoritmico--tradeoffs-e-decisao-humana",
        text: "Equidade não é um hiperparâmetro puramente matemático: escolher qual dano minimizar (exclusão injusta versus erro de alocação) envolve domínio, legislação e registro explícito de trade-offs",
      },
    ],
    tools: [
      "Fairlearn (`MetricFrame`, `selection_rate`, `demographic_parity_difference`, `equalized_odds_difference`, `ThresholdOptimizer`, `ExponentiatedGradient`)",
      "scikit-learn para avaliação desagregada e curvas de trade-off desempenho versus disparidade",
      "Documentação de avaliação de impacto para registrar premissas e limites",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Fairlearn User Guide: Assessment (avaliação desagregada e MetricFrame)",
        url: "https://fairlearn.org/main/user_guide/assessment/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Fairlearn User Guide: Mitigation (pré, in e pós-processamento)",
        url: "https://fairlearn.org/main/user_guide/mitigation/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Developers: Machine Learning Fairness Overview",
        url: "https://developers.google.com/machine-learning/fairness-overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para mapear possíveis danos de alocação ou de qualidade de serviço e identificar candidatas a variáveis proxy no esquema de features. A escolha do critério de equidade e a verificação jurídica e ética nunca podem ser delegadas ao modelo.",
      prompt:
        "Revise o plano de auditoria de equidade abaixo e aponte lacunas de medição e variáveis proxy.\n\nDecisão apoiada pelo modelo: [ex.: priorização de assistência técnica e sensores subsidiados entre micro-regiões da Rede Serra Clara; sem dados pessoais].\nGrupos avaliados: [ex.: pequenas propriedades de encosta vs grandes propriedades de planalto].\nFeatures usadas: [liste as colunas] e métricas por grupo observadas no `MetricFrame`:\n[cole taxa de seleção, TPR, FPR e tamanho de amostra por grupo]\n\nTarefa:\n1. Identifique qual dano é mais crítico (falso negativo excluindo quem precisa ou falso positivo desperdiçando recurso) e qual métrica de equidade melhor o captura.\n2. Aponte possíveis variáveis proxy na lista de features.\n3. Explique qual trade-off surgirá ao aplicar mitigação (ex.: `ExponentiatedGradient` ou coleta adicional) e quais verificações devem entrar antes de qualquer mudança.\n\nRegras:\n- Não sugira apenas excluir o atributo de grupo como solução suficiente.\n- Deixe explícito quando uma diferença de taxa base impede satisfazer múltiplos critérios ao mesmo tempo.",
    },
    challenge:
      "Em um cenário sintético de alocação de recursos técnicos da Rede Serra Clara com dois grupos de propriedades onde o grupo menor possui mais sensores faltantes (viés de medição e representação), audite um classificador base com `fairlearn.metrics.MetricFrame`. Meça `demographic_parity_difference` e `equalized_odds_difference`, teste primeiro melhorar a qualidade dos dados/imputação no grupo sub-representado e depois compare com `ExponentiatedGradient`. Entregue a tabela antes/depois mostrando o trade-off entre revocação global e disparidade entre grupos.",
    mastery: [
      "Identifica fontes de viés de dados, representação e medição além da simples exclusão de atributos sensíveis.",
      "Calcula e interpreta paridade demográfica, igualdade de oportunidades e equalized odds com `MetricFrame`.",
      "Explica o teorema da impossibilidade entre critérios de equidade quando as taxas base diferem.",
      "Compara ações sobre dados/coleta contra técnicas de mitigação no Fairlearn documentando os trade-offs.",
    ],
    selfCheck: [
      {
        question:
          "Se você remover a coluna do grupo sensível antes de treinar o modelo, o problema de discriminação algorítmica está resolvido?",
        answer:
          "Não. Outras features fortemente correlacionadas (variáveis proxy, como localização, faixa de tamanho ou histórico de cobertura de sensores) permitem que modelos flexíveis reconstruam o atributo removido. Além disso, sem o atributo disponível na auditoria, a equipe fica cega para medir se há disparidade nos erros.",
      },
      {
        question:
          "Por que melhorar a coleta e a qualidade dos dados em um grupo sub-representado costuma ser preferível a aplicar apenas pós-processamento de limiares?",
        answer:
          "O pós-processamento de limiares redistribui erros sobre um modelo que continua impreciso para o grupo afetado e pode esbarrar em restrições legais ao usar limiares diferentes por grupo. Melhorar representação, rotulagem e features reduz o erro real do subgrupo sem necessariamente sacrificar o desempenho do grupo majoritário.",
      },
    ],
  }),
];
