import type { Course } from "@/domain/content";

/**
 * Sites exclusivos de cursos recomendados na área (não libera o domínio nos tópicos).
 * Todos os cursos e livros abertos abaixo já pertencem à política global ou a `domains.ts`.
 */
export const COURSE_DOMAINS: readonly string[] = [];

/**
 * Cursos e livros abertos oficiais da área, conferidos em 2026-12-29.
 * Sem preço: consulte sempre a página oficial de quem oferece.
 */
export const COURSES: Course[] = [
  {
    id: "dt-curso-google-ml-crash-course",
    kind: "curso",
    title: "Google — Machine Learning Crash Course",
    provider: "Google Developers",
    url: "https://developers.google.com/machine-learning/crash-course",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Curso interativo aberto sobre regressão, classificação, funções de perda, descida do gradiente, generalização, preparação de dados e redes neurais.",
    bestFor:
      "Quem concluiu a Fase 0 e quer consolidar a intuição de otimização, sobreajuste e engenharia de features com visualizações interativas.",
    caveat:
      "Não substitui o rigor matemático de probabilidade e inferência estatística; combine com prática em Python e SQL de tabelas de treino.",
    topicIds: [
      "dt-formular-problema-de-ml",
      "dt-metricas-de-erro-do-zero",
      "dt-otimizacao-e-descida-do-gradiente",
      "dt-vies-variancia-e-curvas-de-aprendizado",
    ],
  },
  {
    id: "dt-curso-islp",
    kind: "formacao",
    title: "An Introduction to Statistical Learning with Python (ISLP)",
    provider: "James, Witten, Hastie, Tibshirani e Taylor (edição aberta oficial)",
    url: "https://www.statlearning.com/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Livro aberto de referência com laboratórios em Python cobrindo regressão, classificação, reamostragem, regularização, árvores, ensembles e aprendizado não supervisionado.",
    bestFor:
      "Quem busca ponte clara entre teoria estatística e prática em Python nas Fases 3 a 7 sem saltar direto para demonstrações abstratas.",
    caveat:
      "Os exercícios exigem leitura atenta e código próprio; não cobre em profundidade MLOps em produção nem inferência causal moderna.",
    topicIds: [
      "dt-validacao-cruzada-e-estratificacao",
      "dt-regressao-linear-e-regularizacao",
      "dt-bagging-e-random-forest",
      "dt-modelos-lineares-generalizados",
    ],
  },
  {
    id: "dt-curso-data8-berkeley",
    kind: "formacao",
    title: "Computational and Inferential Thinking (UC Berkeley Data 8)",
    provider: "University of California, Berkeley",
    url: "https://inferentialthinking.com/chapters/intro.html",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Livro aberto que ensina estatística, amostragem, testes de hipótese, permutação, bootstrap e regressão usando simulação computacional em Python.",
    bestFor:
      "Iniciantes que querem construir intuição sólida de inferência estatística rodando simulações antes de depender de fórmulas fechadas.",
    caveat:
      "Usa a biblioteca didática `datascience` nos exemplos de tabela; traduza a lógica para Python puro, NumPy e pandas/Polars no dia a dia.",
    topicIds: [
      "dt-arquivos-e-tabelas-em-python",
      "dt-bootstrap-e-permutacao",
      "dt-testes-de-hipotese-e-poder",
    ],
  },
  {
    id: "dt-curso-mit-1805",
    kind: "curso",
    title: "MIT OCW 18.05 — Introduction to Probability and Statistics",
    provider: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Curso aberto completo do MIT com notas, listas e soluções sobre probabilidade condicional, variáveis aleatórias, teorema de Bayes, inferência frequentista e bayesiana.",
    bestFor:
      "Quem quer dominar a base probabilística das Fases 1 e 3 com exercícios graduados e resolução comentada.",
    caveat:
      "Parte dos laboratórios originais usa R; o valor principal está nas notas conceituais e listas, que você pode resolver em Python.",
    topicIds: [
      "dt-probabilidade-e-condicionamento",
      "dt-variaveis-aleatorias-e-esperanca",
      "dt-inferencia-bayesiana-pratica",
    ],
  },
  {
    id: "dt-curso-mit-1806",
    kind: "curso",
    title: "MIT OCW 18.06 — Linear Algebra",
    provider: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Curso clássico de álgebra linear cobrindo espaços vetoriais, projeções, mínimos quadrados, autovalores, matrizes simétricas e decomposição em valores singulares (SVD).",
    bestFor:
      "Quem quer entender geometricamente o que acontece dentro de regressão linear, PCA e fatoração de matrizes.",
    caveat:
      "Exige dedicação contínua às listas de exercícios; assista acompanhando cada conceito com implementações pequenas em NumPy.",
    topicIds: [
      "dt-vetores-e-distancias",
      "dt-matrizes-e-transformacoes",
      "dt-autovalores-e-decomposicao-svd",
    ],
  },
  {
    id: "dt-curso-mml-book",
    kind: "formacao",
    title: "Mathematics for Machine Learning (MML)",
    provider: "Deisenroth, Faisal e Ong (Cambridge University Press — PDF aberto oficial)",
    url: "https://mml-book.github.io/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Livro aberto que conecta álgebra linear, cálculo vetorial, probabilidade e otimização contínua diretamente a regressão linear, PCA, GMM e SVM.",
    bestFor:
      "Quem já programa em Python e precisa de uma referência matemática unificada para consultar nas Fases 1, 2 e 3.",
    caveat:
      "A notação matricial é densa para quem começa do zero absoluto; use como livro de apoio paralelo às aulas práticas.",
    topicIds: [
      "dt-derivadas-gradientes-e-regra-da-cadeia",
      "dt-otimizacao-e-descida-do-gradiente",
      "dt-estimacao-e-verossimilhanca",
    ],
  },
  {
    id: "dt-curso-statsmodels-tsa",
    kind: "curso",
    title: "statsmodels — Guia oficial de Séries Temporais e Espaço de Estados",
    provider: "statsmodels Project",
    url: "https://www.statsmodels.org/stable/tsa.html",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Documentação e tutoriais oficiais em Python sobre decomposição STL, ACF/PACF, testes ADF/KPSS, suavização exponencial (ETS) e modelos ARIMA/SARIMAX.",
    bestFor:
      "Quem chegou à Fase 8 e quer implementar diagnósticos de estacionariedade e modelos estatísticos de previsão diretamente em Python.",
    caveat:
      "Cobre a família estatística clássica; para séries globais com atributos exógenos de alta dimensão e quantis, combine com LightGBM.",
    topicIds: [
      "dt-anatomia-e-decomposicao-temporal",
      "dt-validacao-e-metricas-temporais",
      "dt-suavizacao-exponencial-e-ets",
      "dt-estacionariedade-e-sarimax",
    ],
  },
  {
    id: "dt-curso-d2l",
    kind: "formacao",
    title: "Dive into Deep Learning (D2L)",
    provider: "Zhang, Lipton, Li e Smola (edição interativa aberta)",
    url: "https://d2l.ai/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Livro interativo aberto com código executável em PyTorch cobrindo otimização, MLPs, regularização, CNNs, atenção, NLP e recomendação.",
    bestFor:
      "Quem chegou à Fase 9 e quer implementar camadas, laços de treino e arquiteturas neurais do zero antes de usar abstrações de alto nível.",
    caveat:
      "O acervo é extenso; foque nos capítulos de cálculo automático, MLPs, regularização, CNNs e encoders conforme a Fase 9.",
    topicIds: [
      "dt-redes-neurais-e-backpropagation",
      "dt-pytorch-tensores-e-laco-de-treino",
      "dt-regularizacao-e-estabilidade-em-dl",
      "dt-nlp-classico-e-representacoes-de-texto",
    ],
  },
  {
    id: "dt-curso-fastai",
    kind: "curso",
    title: "Practical Deep Learning for Coders",
    provider: "fast.ai",
    url: "https://course.fast.ai/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Curso prático aberto com abordagem de cima para baixo focada em treinar, diagnosticar e colocar modelos de visão, texto e dados tabulares em funcionamento com PyTorch.",
    bestFor:
      "Quem já programa em Python e aprende melhor treinando modelos reais logo cedo para depois abrir cada camada interna.",
    caveat:
      "As primeiras aulas usam a biblioteca `fastai` sobre PyTorch; pratique também o laço explícito em PyTorch puro para entrevistas e controle fino.",
    topicIds: [
      "dt-pytorch-tensores-e-laco-de-treino",
      "dt-redes-convolucionais-e-visao",
      "dt-regularizacao-e-estabilidade-em-dl",
    ],
  },
  {
    id: "dt-curso-stanford-cs229",
    kind: "curso",
    title: "Stanford CS229 — Machine Learning (Notas oficiais)",
    provider: "Stanford University",
    url: "https://cs229.stanford.edu/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Notas oficiais formais cobrindo modelos lineares, GLMs, SVM com kernels, árvores, teoria de viés-variância, EM, GMM e aprendizado não supervisionado.",
    bestFor:
      "Quem já praticou os algoritmos no scikit-learn e quer aprofundar as derivações matemáticas cobradas em vagas mais técnicas.",
    caveat:
      "Pressupõe conforto prévio com cálculo multivariável, álgebra linear e probabilidade; use a partir da Fase 5.",
    topicIds: [
      "dt-regressao-logistica-e-probabilidades",
      "dt-arvores-de-decisao-e-knn",
      "dt-agrupamento-por-densidade-e-misturas",
      "dt-entrevistas-e-carreira-em-ciencia-de-dados",
    ],
  },
  {
    id: "dt-curso-stanford-cs231n",
    kind: "curso",
    title: "Stanford CS231n — Deep Learning for Computer Vision (Notas oficiais)",
    provider: "Stanford University",
    url: "https://cs231n.github.io/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Notas abertas clássicas explicando grafos computacionais, backpropagation, inicialização de pesos, normalização em lote, otimizadores e arquiteturas convolucionais.",
    bestFor:
      "Quem está na Fase 9 e quer entender com clareza visual como gradientes fluem e por que redes profundas estabilizam ou divergem.",
    caveat:
      "Foca principalmente em visão computacional; para NLP e encoders de texto, complemente com o curso da Hugging Face.",
    topicIds: [
      "dt-redes-neurais-e-backpropagation",
      "dt-regularizacao-e-estabilidade-em-dl",
      "dt-redes-convolucionais-e-visao",
    ],
  },
  {
    id: "dt-curso-the-effect",
    kind: "formacao",
    title: "The Effect: An Introduction to Research Design and Causality",
    provider: "Nick Huntington-Klein (edição aberta oficial)",
    url: "https://theeffectbook.net/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Livro aberto didático sobre identificação causal, DAGs, confundimento, colisores, pareamento, experimentos, diferenças em diferenças e regressão descontínua.",
    bestFor:
      "Quem entra na Fase 10 querendo dominar o desenho de pesquisa causal antes de escolher estimadores estatísticos.",
    caveat:
      "Prioriza desenho de identificação e intuição; para estimação de efeitos heterogêneos (CATE/uplift), avance para bibliotecas como DoWhy.",
    topicIds: [
      "dt-experimentos-ab-rigor-estatistico",
      "dt-grafos-causais-e-confundimento",
      "dt-pareamento-e-propensity-score",
      "dt-diferencas-em-diferencas-e-controle-sintetico",
    ],
  },
  {
    id: "dt-curso-causal-mixtape",
    kind: "formacao",
    title: "Causal Inference: The Mixtape",
    provider: "Scott Cunningham (edição aberta oficial)",
    url: "https://mixtape.scunning.com/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Livro aberto prático sobre resultados potenciais, DAGs, escore de propensão, variáveis instrumentais, diferenças em diferenças e método de controle sintético.",
    bestFor:
      "Quem já conhece regressão e testes de hipótese e quer aplicar quase-experimentos em dados observacionais reais.",
    caveat:
      "Os exemplos misturam Python, R e Stata; concentre-se nas suposições de identificação e reproduza os exercícios em Python.",
    topicIds: [
      "dt-grafos-causais-e-confundimento",
      "dt-pareamento-e-propensity-score",
      "dt-diferencas-em-diferencas-e-controle-sintetico",
      "dt-uplift-e-efeitos-heterogeneos",
    ],
  },
  {
    id: "dt-curso-seeing-theory",
    kind: "curso",
    title: "Seeing Theory — A Visual Introduction to Probability and Statistics",
    provider: "Brown University",
    url: "https://seeing-theory.brown.edu/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Guia visual interativo aberto cobrindo probabilidade básica, probabilidade composta, distribuições, inferência frequentista, atualização bayesiana e regressão.",
    bestFor:
      "Quem quer enxergar distribuições, teorema central do limite e atualização de priori/posteriori mexendo em parâmetros no navegador.",
    caveat:
      "É um excelente recurso visual complementar, mas não traz exercícios de programação nem provas formais; combine com o MIT 18.05.",
    topicIds: [
      "dt-probabilidade-e-condicionamento",
      "dt-variaveis-aleatorias-e-esperanca",
      "dt-distribuicoes-de-probabilidade",
    ],
  },
  {
    id: "dt-curso-scientific-python-lectures",
    kind: "formacao",
    title: "Scientific Python Lectures",
    provider: "Scientific Python Community",
    url: "https://lectures.scientific-python.org/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Coleção aberta mantida pela comunidade científica cobrindo NumPy, SciPy, Matplotlib, otimização numérica, estatística e introdução ao scikit-learn.",
    bestFor:
      "Quem está na Fase 2 e quer dominar vetorização, broadcasting, visualização diagnóstica e cálculo numérico limpo em Python.",
    caveat:
      "Não aborda Polars, MLOps nem modelos de deep learning modernos; use como base sólida para a pilha científica clássica.",
    topicIds: [
      "dt-numpy-e-computacao-vetorizada",
      "dt-visualizacao-diagnostica-de-modelos",
      "dt-otimizacao-e-descida-do-gradiente",
    ],
  },
  {
    id: "dt-curso-huggingface-transformers",
    kind: "curso",
    title: "Hugging Face — LLM & Transformers Course",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/llm-course/chapter1/1",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Curso oficial prático sobre tokenizadores, carregamento de modelos pré-treinados, ajuste fino supervisionado com a API Trainer e avaliação de tarefas de NLP.",
    bestFor:
      "Quem chegou ao fim da Fase 9 e quer adaptar encoders pré-treinados (família BERT/DeBERTa) para classificação e extração em texto próprio.",
    caveat:
      "Cobre também geração de texto e LLMs; nesta área, priorize os módulos de tokenização, datasets e ajuste fino supervisionado de encoders.",
    topicIds: [
      "dt-nlp-classico-e-representacoes-de-texto",
      "dt-transformers-para-classificacao-e-ajuste",
    ],
  },
];
