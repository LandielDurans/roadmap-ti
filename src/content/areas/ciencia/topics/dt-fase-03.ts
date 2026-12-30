import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_03: Topic[] = [
  defineTopic("dt-distribuicoes-de-probabilidade", {
    summary:
      "Escolher o modelo gerador compatível com a natureza dos dados: Bernoulli, Binomial, Poisson, Exponencial, Normal, t de Student, Beta e Gama, aplicando o Teorema Central do Limite e conferindo aderência em `scipy.stats`.",
    why: "Supor distribuição Normal para contagens de falhas, tempos de espera ou proporções limitadas entre 0 e 1 produz intervalos impossíveis (como taxas negativas) e subestima eventos extremos. Conhecer as famílias de distribuições conecta a física do problema diretamente à função de perda e ao modelo estatístico certo.",
    subtopics: [
      {
        id: "dt-distribuicoes-de-probabilidade--bernoulli-e-binomial",
        text: "Bernoulli (um ensaio binário com sucesso `p`, como geada numa noite) e Binomial (número de sucessos em `n` ensaios independentes com mesmo `p`): quebra quando a probabilidade `p` varia entre estações ou eventos são correlacionados no tempo",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--poisson-e-superdispersao",
        text: "Distribuição de Poisson para contagens raras por unidade de tempo ou área (como falhas de sensor por semana na Rede Serra Clara): exige média igual à variância; quando a variância excede muito a média (superdispersão), pede Binomial Negativa",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--exponencial-e-gama",
        text: "Exponencial (tempo até o próximo evento em processo sem memória) e Gama (soma de tempos de espera ou grandezas contínuas estritamente positivas e assimétricas à direita, como volume diário de chuva quando chove)",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--normal-e-t-student",
        text: "Normal (média `mu`, desvio padrão `sigma`) e t de Student (caudas mais pesadas controladas pelos graus de liberdade `nu`): usar t de Student quando a variância é estimada em amostras pequenas ou há desvios extremos frequentes",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--beta-para-proporcoes",
        text: "Distribuição Beta definida estritamente em `(0, 1)`: modela taxas, probabilidades desconhecidas e proporções de área afetada; seus parâmetros `alpha` e `beta` funcionam como pseudo-contagens de sucessos e fracassos",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--teorema-central-do-limite",
        text: "Teorema Central do Limite (TCL): a distribuição da média amostral de observações independentes com variância finita tende à Normal conforme `n` cresce, mesmo quando os dados originais não são normais; atenção: distribuições muito assimétricas exigem `n` bem maior",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--lognormal-e-multiplicacao",
        text: "Distribuição Log-normal: surge quando uma grandeza resulta da multiplicação de vários fatores positivos (como crescimento acumulado ou custos); seu logaritmo segue uma Normal",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--interface-scipy-stats",
        text: "Usar `scipy.stats` sem confusão de métodos: `pmf`/`pdf` (massa/densidade), `cdf` (acumulada `P(X <= x)`), `sf` (sobrevivência `1 - cdf`, mais precisa em caudas extremas), `ppf` (quantil inverso) e `rvs` (simulação com `random_state`)",
      },
      {
        id: "dt-distribuicoes-de-probabilidade--checar-aderencia-aos-dados",
        text: "Verificar aderência antes de confiar no modelo gerador: sobrepor ECDF empírica e CDF teórica, checar QQ-plot e comparar razão variância/média em contagens em vez de depender apenas de testes automáticos de normalidade",
      },
    ],
    tools: [
      "`scipy.stats` (`binom`, `poisson`, `expon`, `norm`, `t`, `beta`, `gamma`)",
      "Seeing Theory e NIST/SEMATECH Engineering Statistics Handbook",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SciPy Docs: Statistical functions tutorial (`scipy.stats`)",
        url: "https://docs.scipy.org/doc/scipy/tutorial/stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH: Engineering Statistics Handbook (Distribuições de Probabilidade)",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Brown University: Seeing Theory — Distribuições de Probabilidade",
        url: "https://seeing-theory.brown.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Capítulo 6: Distribuições Padrão)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Identifique primeiro o suporte matemático da grandeza (binário, inteiro não negativo, real positivo, intervalo `(0, 1)`) e o mecanismo gerador. Use a IA para criticar sua escolha de distribuição perguntando quais premissas físicas podem falhar em campo.",
      prompt:
        "Avalie qual distribuição de probabilidade modela melhor cada grandeza abaixo da Rede Serra Clara.\n\nGrandezas:\n1. [ex.: número de disparos falsos de um sensor por semana]\n2. [ex.: proporção de frutos danificados por talhão]\n3. [ex.: tempo em horas entre duas falhas de bateria]\n4. [ex.: erro de medição de um termômetro calibrado]\n\nPara cada item:\n- Indique o suporte matemático e a distribuição candidata inicial.\n- Aponte qual premissa pode quebrar na prática (ex.: superdispersão, dependência temporal, mistura de regimes) e qual alternativa adotar nesse caso.\n- Mostre qual função de `scipy.stats` (`pmf`, `cdf`, `sf` ou `ppf`) responde a uma pergunta de risco operacional.",
    },
    challenge:
      "Simule em Python com `scipy.stats` e `np.random.default_rng(123)` três grandezas da Rede Serra Clara: contagens semanais de falhas de sensores (uma Poisson pura com `lambda=3` e outra com superdispersão misturando estações), tempos entre falhas (Exponencial) e médias amostrais de uma Exponencial para `n = 2, 10, 50`. Compare a razão variância/média nas contagens e produza QQ-plots ilustrando o Teorema Central do Limite atuando sobre a média da Exponencial.",
    mastery: [
      "Mapeia grandezas reais (eventos binários, contagens, tempos, taxas e medidas contínuas) às distribuições adequadas pelo suporte e mecanismo.",
      "Detecta superdispersão em contagens e sabe quando a Poisson não se sustenta.",
      "Usa `pmf`, `pdf`, `cdf`, `sf`, `ppf` e `rvs` no `scipy.stats` com reprodutibilidade.",
      "Explica o alcance e os limites do Teorema Central do Limite em amostras finitas e assimétricas.",
    ],
    selfCheck: [
      {
        question:
          "Você observou o número mensal de alertas de geada por estação e encontrou média `2.4` e variância `11.8`. Por que modelar esses dados com uma distribuição de Poisson distorce os intervalos de previsão?",
        answer:
          "Na distribuição de Poisson, a variância teórica é rigidamente igual à média (`2.4`). Uma variância quase cinco vezes maior indica forte superdispersão (por exemplo, heterogeneidade entre estações ou agrupamento de frentes frias). Usar Poisson subestimará a probabilidade de meses com muitos alertas; uma Binomial Negativa modela melhor essa dispersão extra.",
      },
      {
        question:
          "Por que `dist.sf(x)` é preferível a `1 - dist.cdf(x)` ao calcular probabilidades de eventos muito raros na cauda direita?",
        answer:
          "Quando `cdf(x)` está muito próximo de `1` (por exemplo `0.9999999999999999`), subtrair de `1` em ponto flutuante `float64` sofre cancelamento catastrófico e pode arredondar para `0.0`. A função de sobrevivência `sf(x)` é implementada diretamente para preservar precisão nas caudas.",
      },
    ],
  }),

  defineTopic("dt-estimacao-e-verossimilhanca", {
    summary:
      "Estimar parâmetros desconhecidos a partir de amostras: função de verossimilhança, Máxima Verossimilhança (MLE), log-verossimilhança, erro padrão e compromisso entre viés e variância de estimadores.",
    why: "Quase toda função de perda usada em aprendizado de máquina (MSE na regressão linear, entropia cruzada na regressão logística, desvio na regressão de Poisson) é matematicamente equivalente a maximizar a log-verossimilhança de uma distribuição. Entender MLE unifica estatística clássica e modelagem preditiva.",
    subtopics: [
      {
        id: "dt-estimacao-e-verossimilhanca--parametro-versus-estimador",
        text: "Parâmetro populacional desconhecido (`theta`) versus estimador (`theta_hat`, regra calculada sobre a amostra) e sua distribuição amostral: o estimador é uma variável aleatória que varia de amostra para amostra",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--funcao-de-verossimilhanca",
        text: "Verossimilhança `L(theta | dados)` versus probabilidade `P(dados | theta)`: com os dados observados fixos, variamos `theta` para medir quão plausível cada valor do parâmetro é para gerar a amostra vista; verossimilhança não soma 1 em `theta`",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--log-verossimilhanca",
        text: "Maximizar a log-verossimilhança `ell(theta) = sum(log P(x_i | theta))`: transforma produtos de centenas de probabilidades pequenas (que dariam underflow para zero em `float64`) em somas numericamente estáveis e fáceis de derivar",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--mle-em-familias-comuns",
        text: "Soluções fechadas de MLE (Maximum Likelihood Estimation): taxa de sucesso `k/n` na Bernoulli, média amostral na Poisson e na Normal, e variância MLE dividindo por `n` (levemente enviesada para baixo em amostras pequenas)",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--mle-como-funcao-de-perda",
        text: "Ponte direta para ML: minimizar o erro quadrático médio (MSE) equivale a MLE sob erro Gaussiano com variância constante; minimizar entropia cruzada binária (log-loss) equivale a MLE sob distribuição Bernoulli",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--vies-variancia-e-consistencia",
        text: "Propriedades de estimadores: viés (`E[theta_hat] - theta`), variância (`Var(theta_hat)`), erro quadrático médio `MSE = Viés^2 + Variância` e consistência (convergência ao valor verdadeiro conforme `n` cresce); às vezes aceitar pequeno viés reduz drasticamente a variância",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--erro-padrao-e-informacao-fisher",
        text: "Erro padrão (desvio padrão do estimador) e curvatura da log-verossimilhança (Informação de Fisher): um pico agudo na log-verossimilhança significa incerteza pequena sobre `theta`; um topo achatado indica estimativa incerta",
      },
      {
        id: "dt-estimacao-e-verossimilhanca--mle-numerico-com-scipy",
        text: "Estimação numérica quando não há fórmula fechada: minimizar a log-verossimilhança negativa (NLL) com `scipy.optimize.minimize` respeitando restrições de domínio (como taxa `lambda > 0` ou desvio padrão positivo)",
      },
    ],
    tools: [
      "NumPy e `scipy.optimize.minimize` para minimizar log-verossimilhança negativa (NLL)",
      "`scipy.stats` (método `.fit` para referência e comparação)",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Seção 8.3: Máxima Verossimilhança)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH: Maximum Likelihood Estimation",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy Docs: Reference `scipy.stats` (métodos `fit` e `nnlf`)",
        url: "https://docs.scipy.org/doc/scipy/reference/stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.05: Maximum Likelihood Estimates",
        url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a log-verossimilhança negativa de um modelo simples no papel e otimize com `scipy.optimize.minimize` antes de pedir revisão. Use a IA para conferir a equivalência entre uma função de perda e sua distribuição probabilística correspondente.",
      prompt:
        "Revise minha função de log-verossimilhança negativa (NLL) em Python para estimar parâmetros de uma distribuição [ex.: Poisson, Exponencial ou Normal] sobre dados sintéticos da Rede Serra Clara.\n\nCódigo:\n```python\n[cole a função NLL e chamada do scipy.optimize.minimize, sem dados pessoais]\n```\n\nTarefa:\n1. Verifique se há risco de `log(0)` ou parâmetro fora do domínio durante a busca do otimizador e como reparametrizar (ex.: otimizar `log(sigma)` em vez de `sigma`).\n2. Compare minha estimativa numérica com a solução analítica fechada.\n3. Explique qual seria o viés em amostra pequena (`n = 5`) e como conferi-lo por simulação Monte Carlo.",
    },
    challenge:
      "Gere 40 observações sintéticas de tempo até falha de baterias de sensores da Rede Serra Clara seguindo uma Exponencial com taxa real `lambda = 0.2`. Escreva a função de log-verossimilhança negativa em NumPy, minimize-a com `scipy.optimize.minimize`, compare com a solução analítica `1 / mean(x)` e rode 10.000 simulações com `n = 10` para medir empiricamente o viés e o erro padrão do estimador MLE de `lambda`.",
    mastery: [
      "Distingue probabilidade dos dados de verossimilhança dos parâmetros e usa log-verossimilhança para estabilidade numérica.",
      "Conecta MSE e entropia cruzada diretamente à Máxima Verossimilhança sob distribuições Normal e Bernoulli.",
      "Implementa estimação MLE numérica com `scipy.optimize.minimize` respeitando restrições de domínio.",
      "Quantifica viés, variância e erro padrão de um estimador por derivação ou simulação Monte Carlo.",
    ],
    selfCheck: [
      {
        question:
          "Por que multiplicar as probabilidades individuais `P(x_1 | theta) * ... * P(x_n | theta)` falha em computador para `n = 1.000`, e como a log-verossimilhança resolve isso?",
        answer:
          "O produto de 1.000 números entre 0 e 1 (como `0.1^1000`) fica menor do que o menor número representável em `float64` (~`1e-308`) e sofre underflow para `0.0`, apagando todo o gradiente. Como o logaritmo é estritamente crescente, maximizar a soma dos logaritmos encontra exatamente o mesmo `theta` ótimo sem underflow.",
      },
      {
        question:
          "Por que o estimador MLE da variância Normal divide por `n`, enquanto a variância amostral não enviesada divide por `n - 1`?",
        answer:
          "Porque a média amostral `x_barra` já foi ajustada para ficar o mais perto possível dos próprios dados, reduzindo artificialmente a soma dos desvios quadráticos em torno dela. Dividir por `n` subestima sistematicamente a variância verdadeira em amostras pequenas; corrigir para `n - 1` (correção de Bessel) remove esse viés.",
      },
    ],
  }),

  defineTopic("dt-testes-de-hipotese-e-poder", {
    summary:
      "Formular e interpretar testes paramétricos e não paramétricos (t de Welch, Mann-Whitney, qui-quadrado), dimensionar amostras pelo poder estatístico, relatar tamanho de efeito e controlar falsos positivos em múltiplas comparações.",
    why: "Decisões de ciência de dados frequentemente falham por dois extremos opostos: descartar uma melhoria real porque a amostra era pequena demais (baixo poder) ou declarar vitória em puro ruído após testar vinte métricas sem correção. Rigor inferencial separa evidência real de coincidência.",
    subtopics: [
      {
        id: "dt-testes-de-hipotese-e-poder--hipoteses-e-valor-p",
        text: "Estrutura de um teste: hipótese nula `H0`, alternativa `H1`, estatística de teste e valor-p (`P(estatística tão ou mais extrema | H0 verdadeira)`); valor-p não é a probabilidade de `H0` ser verdadeira nem mede a importância prática do efeito",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--erros-tipo-1-e-tipo-2",
        text: "Erro tipo I (`alpha`, falso positivo — rejeitar `H0` verdadeira) e erro tipo II (`beta`, falso negativo — não detectar efeito real); poder estatístico (`1 - beta`) mede a chance de detectar um efeito mínimo relevante (MDE) quando ele existe",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--tamanho-de-amostra-e-poder",
        text: "Análise de poder a priori (`statsmodels.stats.power`): calcular o tamanho de amostra necessário antes de coletar dados a partir de `alpha`, poder desejado, variância estimada e efeito mínimo de interesse; fazer poder 'pós-hoc' usando o efeito observado é matematicamente redundante e enganoso",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--teste-t-welch-e-pareado",
        text: "Comparação de médias: preferir teste t de Welch (`equal_var=False`) ao teste t clássico quando as variâncias dos grupos podem diferir; usar teste t pareado quando a mesma estação ou talhão é medido antes e depois",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--testes-nao-parametricos",
        text: "Alternativas não paramétricas: Mann-Whitney U (grupos independentes) e Wilcoxon (pareados) baseiam-se em postos (ranks) e resistem a outliers e assimetria forte; atenção: Mann-Whitney testa dominância estocástica, e só equivale a diferença de medianas quando as distribuições têm formato parecido",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--qui-quadrado-e-exato-fisher",
        text: "Associação em tabelas de contingência e proporções: teste qui-quadrado de independência (exige frequências esperadas razoáveis por célula) e teste exato de Fisher quando contagens são muito pequenas",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--significancia-versus-efeito",
        text: "Significância estatística versus relevância prática: com milhões de leituras, uma diferença de `0.02 °C` pode dar `p < 0.001` sem nenhum valor operacional; sempre relatar tamanho de efeito (diferença absoluta, d de Cohen) e intervalo de confiança junto ao valor-p",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--multiplas-comparacoes",
        text: "Inflação de falsos positivos ao testar `m` hipóteses simultâneas: com 20 testes independentes a `alpha = 0.05`, a chance de ao menos um falso positivo chega a ~64 por cento; aplicar correção de Bonferroni (controla FWER, conservadora) ou Benjamini-Hochberg (controla taxa de falsas descobertas, FDR)",
      },
      {
        id: "dt-testes-de-hipotese-e-poder--armadilha-de-espiar-dados",
        text: "Por que parar a coleta assim que `p < 0.05` (peeking) quebra a garantia do teste: sob `H0` verdadeira, olhar o valor-p repetidamente eleva muito a taxa real de falsos positivos acima de `alpha`",
      },
    ],
    tools: [
      "`scipy.stats` (`ttest_ind`, `ttest_rel`, `mannwhitneyu`, `chi2_contingency`, `fisher_exact`)",
      "`statsmodels.stats.power` (`TTestIndPower`) e `statsmodels.stats.multitest` (`multipletests`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SciPy Docs: Hypothesis Tests (`scipy.stats`)",
        url: "https://docs.scipy.org/doc/scipy/reference/stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels Docs: Statistics (`stats.power` e `multipletests`)",
        url: "https://www.statsmodels.org/stable/stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH: Comparisons e Testes de Hipótese",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Brown University: Seeing Theory — Inferência Frequentista",
        url: "https://seeing-theory.brown.edu/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escolha o teste estatístico a partir do desenho da coleta (independente ou pareado, contínuo ou contagem, simétrico ou assimétrico) e calcule o tamanho de amostra primeiro. Use a IA para auditar se há premissas violadas ou testes múltiplos esquecidos.",
      prompt:
        "Audite o plano de teste de hipótese abaixo para a Rede Serra Clara.\n\nPergunta: [ex.: comparar erro de calibração entre 2 modelos de sensores em 12 estações diferentes].\nTipo de dado e unidade amostral: [descreva se há medições repetidas na mesma estação].\nNúmero de comparações planejadas: [ex.: 15 subgrupos ou 1 comparação global].\nTeste que pretendo usar: [ex.: t de Welch ou qui-quadrado].\n\nTarefa:\n1. Diga se as observações são realmente independentes ou se há dependência por estação/dia que invalida o teste escolhido.\n2. Indique qual correção de múltiplas comparações (Bonferroni ou Benjamini-Hochberg) faz sentido e por quê.\n3. Liste o que preciso relatar além do valor-p para uma decisão técnica honesta.",
    },
    challenge:
      "Simule em Python com `np.random.default_rng(99)` 10.000 experimentos sob `H0` verdadeira comparando dois grupos de 30 talhões da Rede Serra Clara: (a) calcule quantos dão `p < 0.05` em 1 teste único, (b) calcule a taxa de pelo menos um falso positivo quando se testam 20 atributos simultaneamente sem correção, e (c) aplique `multipletests(..., method='fdr_bh')` e `method='bonferroni'` do `statsmodels` comparando o controle de falsos positivos. Em seguida, dimensione com `TTestIndPower` quantos talhões são necessários para detectar uma redução de `0.5 °C` no erro médio com 80 por cento de poder.",
    mastery: [
      "Interpreta valor-p, erro tipo I, erro tipo II e poder estatístico sem cometer falácias comuns.",
      "Dimensiona o tamanho de amostra necessário antes da coleta com `statsmodels.stats.power`.",
      "Seleciona adequadamente entre t de Welch, teste pareado, Mann-Whitney e qui-quadrado conforme o desenho dos dados.",
      "Aplica correções de Bonferroni e Benjamini-Hochberg (FDR) e relata tamanho de efeito junto ao intervalo de confiança.",
    ],
    selfCheck: [
      {
        question:
          "Um teste entre dois protocolos de irrigação retornou `p = 0.03`. É correto afirmar que existe apenas 3 por cento de chance de os protocolos terem o mesmo efeito?",
        answer:
          "Não. O valor-p é `P(dados tão ou mais extremos | H0 verdadeira)`, e não `P(H0 verdadeira | dados)`. Para calcular a probabilidade de `H0` ser verdadeira dados os resultados, seria necessário combinar essa evidência com uma probabilidade prévia usando inferência bayesiana.",
      },
      {
        question:
          "Quando preferir a correção de Benjamini-Hochberg (FDR) à correção de Bonferroni ao testar 50 variáveis candidatas?",
        answer:
          "Bonferroni divide `alpha` por 50 (`0.001`), controlando a chance de existir um único falso positivo em toda a família, mas derrubando severamente o poder estatístico e deixando passar efeitos reais. Benjamini-Hochberg controla a proporção esperada de falsos positivos entre os resultados declarados significativos (FDR), preservando mais poder em estudos exploratórios ou triagens com muitas variáveis.",
      },
    ],
  }),

  defineTopic("dt-bootstrap-e-permutacao", {
    summary:
      "Quantificar incerteza e testar hipóteses por reamostragem computacional — bootstrap (percentil e BCa) e testes de permutação — sem depender de fórmulas fechadas de normalidade, conhecendo também onde a reamostragem falha.",
    why: "Muitas métricas essenciais em ciência de dados — como mediana, percentil 95, F1-score, AUC ou razão de taxas — não possuem fórmula analítica simples para o intervalo de confiança. Bootstrap e permutação substituem suposições frágeis de normalidade por simulação direta sobre os dados.",
    subtopics: [
      {
        id: "dt-bootstrap-e-permutacao--principio-do-bootstrap",
        text: "Ideia central do bootstrap não paramétrico: tratar a amostra observada de tamanho `n` como aproximação da população e sortear `B` reamostras de tamanho `n` com reposição (por exemplo, `B = 10.000`), recalculando a estatística em cada uma",
      },
      {
        id: "dt-bootstrap-e-permutacao--intervalos-percentil-e-bca",
        text: "Construir intervalos de confiança bootstrap: método percentil (cortes nos quantis 2,5 e 97,5 por cento) versus BCa (Bias-Corrected and Accelerated, padrão em `scipy.stats.bootstrap`), que corrige assimetria e viés da distribuição reamostrada",
      },
      {
        id: "dt-bootstrap-e-permutacao--bootstrap-para-metricas-de-ml",
        text: "Aplicação direta em avaliação de modelos: calcular intervalo de confiança para diferença de RMSE, F1 ou PR-AUC entre dois modelos avaliados sobre exatamente o mesmo conjunto de validação (bootstrap pareado por exemplo)",
      },
      {
        id: "dt-bootstrap-e-permutacao--teste-de-permutacao",
        text: "Teste de permutação (randomização): sob a hipótese nula de que os rótulos de grupo são intercambiáveis, embaralhar os rótulos `B` vezes sem reposição gera a distribuição nula exata ou aproximada para qualquer estatística (média, mediana ou razão)",
      },
      {
        id: "dt-bootstrap-e-permutacao--bootstrap-versus-permutacao",
        text: "Diferença prática entre os dois métodos: bootstrap reamostra com reposição para estimar incerteza e intervalos de confiança; permutação reordena rótulos sem reposição para testar a hipótese nula de ausência de diferença",
      },
      {
        id: "dt-bootstrap-e-permutacao--numero-de-reamostras-e-semente",
        text: "Erro de Monte Carlo e escolha de `B`: poucas rodadas (como 500 ou 1.000) produzem bordas de intervalo instáveis; usar 10.000 ou mais reamostras, fixar semente e testar outra semente para confirmar estabilidade numérica",
      },
      {
        id: "dt-bootstrap-e-permutacao--quando-bootstrap-falha",
        text: "Limites críticos onde o bootstrap ingênuo quebra: amostras minúsculas (`n < 15`), estatísticas de extremos (`min`, `max`), distribuições de cauda infinita e dados dependentes (séries temporais ou observações agrupadas por talhão)",
      },
      {
        id: "dt-bootstrap-e-permutacao--bootstrap-por-blocos-e-clusters",
        text: "Adaptar a reamostragem à estrutura dos dados: em observações agrupadas, sortear talhões inteiros (cluster bootstrap) em vez de linhas isoladas; em séries temporais, sortear blocos contíguos (block bootstrap) para preservar autocorrelação",
      },
    ],
    tools: [
      "`scipy.stats.bootstrap` e `scipy.stats.permutation_test`",
      "NumPy (`rng.choice`, `rng.permutation`) para implementar reamostragem pareada e por cluster",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SciPy Docs: Resampling and Monte Carlo Methods (`bootstrap` e `permutation_test`)",
        url: "https://docs.scipy.org/doc/scipy/tutorial/stats/resampling.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title:
          "UC Berkeley Data 8: Computational and Inferential Thinking (Bootstrap e Permutação)",
        url: "https://inferentialthinking.com/chapters/intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title:
          "An Introduction to Statistical Learning with Python (ISLP — Seção 5.2: The Bootstrap)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy Docs: Reference `scipy.stats`",
        url: "https://docs.scipy.org/doc/scipy/reference/stats.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Defina primeiro qual é a unidade independente de reamostragem (linha, par de previsões, talhão ou bloco de dias). Escreva o bootstrap em NumPy e use a IA para checar se você está quebrando alguma dependência estrutural dos dados.",
      prompt:
        "Audite minha rotina de bootstrap e teste de permutação abaixo.\n\nObjetivo: [ex.: comparar o MAE de dois modelos de previsão de geada da Rede Serra Clara medidos em 12 estações ao longo de 30 noites].\nCódigo:\n```python\n[cole o código de reamostragem sem dados pessoais]\n```\n\nTarefa:\n1. Verifique se a reamostragem preserva o pareamento entre os dois modelos na mesma noite e a estrutura de dependência por estação/dia.\n2. Avalie se `B` (número de rodadas) é suficiente para estabilizar os quantis de 2,5% e 97,5%.\n3. Compare o resultado usando `scipy.stats.bootstrap(..., method='BCa')` versus percentil simples.",
    },
    challenge:
      "Compare dois modelos sintéticos de previsão de temperatura mínima da Rede Serra Clara sobre 150 noites de validação com erros assimétricos. Implemente em NumPy (1) um bootstrap pareado de 10.000 rodadas para o intervalo de confiança de 95 por cento da diferença `MAE(modelo_A) - MAE(modelo_B)`, (2) um teste de permutação pareado para a diferença de medianas dos erros absolutos e (3) confira o intervalo com `scipy.stats.bootstrap(..., method='BCa')` usando duas sementes distintas para confirmar estabilidade.",
    mastery: [
      "Implementa bootstrap (percentil e BCa) e testes de permutação em NumPy e `scipy.stats` com semente controlada.",
      "Escolhe corretamente entre bootstrap (estimar incerteza/IC) e permutação (testar hipótese nula).",
      "Aplica bootstrap pareado para comparar métricas de dois modelos no mesmo conjunto de validação.",
      "Reconhece quando o bootstrap simples falha (extremos, amostras minúsculas, dados agrupados ou temporais) e adapta para cluster/block bootstrap.",
    ],
    selfCheck: [
      {
        question:
          "Você tem 20 medições diárias de cada um dos 10 talhões (200 linhas) e aplica bootstrap sorteando 200 linhas aleatórias com reposição. Qual erro isso introduz no intervalo de confiança?",
        answer:
          "Sortear linhas isoladas trata as 200 linhas como independentes, ignorando que medições do mesmo talhão são correlacionadas entre si. Isso subestima o erro padrão real e gera um intervalo de confiança artificialmente estreito. O correto é reamostrar talhões inteiros com reposição (cluster bootstrap).",
      },
      {
        question:
          "Por que o bootstrap não funciona bem para construir intervalo de confiança para o valor máximo (`max`) de uma amostra?",
        answer:
          "Como todas as reamostras contêm apenas valores presentes na amostra original, nenhuma reamostra pode superar o máximo observado; cerca de 63 por cento das reamostras terão exatamente o mesmo máximo da amostra original, gerando uma distribuição bootstrap degenerada que falha em cobrir o verdadeiro máximo populacional.",
      },
    ],
  }),

  defineTopic("dt-inferencia-bayesiana-pratica", {
    summary:
      "Aplicar estatística bayesiana a problemas reais: combinar distribuição a priori e verossimilhança para obter a posteriori, usar conjugação Beta-Binomial, interpretar intervalos de credibilidade e introduzir amostragem MCMC com PyMC.",
    why: "Quando há poucos dados em um talhão novo ou é preciso atualizar probabilidades continuamente conforme chegam novas leituras, a abordagem bayesiana permite incorporar conhecimento prévio explícito e responder diretamente qual a probabilidade de um parâmetro superar um limiar operacional.",
    subtopics: [
      {
        id: "dt-inferencia-bayesiana-pratica--bayes-continuo-priori-posteriori",
        text: "Regra de Bayes para parâmetros contínuos: `P(theta | dados) proporcional a P(dados | theta) * P(theta)`; o resultado não é um número isolado, mas uma distribuição completa de incerteza sobre `theta`",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--conjugacao-beta-binomial",
        text: "Modelo conjugado Beta-Binomial: priori `Beta(alpha, beta)` combinada com `k` sucessos em `n` ensaios resulta em posteriori exata `Beta(alpha + k, beta + n - k)`; regulariza naturalmente taxas estimadas em talhões com poucas observações",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--escolha-e-sensibilidade-da-priori",
        text: "Escolher prioris informativas, fracamente informativas ou não informativas: testar sensibilidade variando a priori para confirmar se a conclusão vem dos dados observados ou apenas da crença inicial",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--intervalo-de-credibilidade-hdi",
        text: "Intervalo de credibilidade (e HDI — Highest Density Interval) versus intervalo de confiança frequentista: no intervalo de credibilidade de 95 por cento, dado o modelo e a priori, há 95 por cento de probabilidade de o parâmetro estar dentro daquela faixa",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--distribuicao-preditiva-posteriori",
        text: "Distribuição preditiva a posteriori `P(y_novo | dados)`: integra a incerteza sobre os parâmetros ao prever novas observações, evitando intervalos preditivos otimistas demais que ignoram a incerteza de estimação",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--atualizacao-sequencial",
        text: "Atualização sequencial limpa: a posteriori de ontem vira a priori de hoje conforme chegam novas noites de monitoramento na Rede Serra Clara, produzindo o mesmo resultado que analisar todo o histórico de uma vez",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--por-que-usar-mcmc",
        text: "Quando não há conjugação analítica: a constante normalizadora (evidência) vira uma integral intratável em alta dimensão; métodos MCMC (Markov Chain Monte Carlo, como NUTS no PyMC) sorteiam amostras diretamente da posteriori",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--diagnosticos-de-convergencia-mcmc",
        text: "Auditar amostragem MCMC antes de confiar no resultado: checar gráficos de traço (trace plots bem misturados), estatística `R-hat` próxima de `1.00`, tamanho efetivo de amostra (`ESS`) alto e zero divergências no amostrador",
      },
      {
        id: "dt-inferencia-bayesiana-pratica--comparacao-probabilistica-de-hipoteses",
        text: "Decisão prática com amostras da posteriori: calcular diretamente `P(taxa_B > taxa_A | dados)` e a perda esperada de escolher a opção errada, em vez de depender apenas de um corte binário de significância",
      },
    ],
    tools: [
      "`scipy.stats.beta` para modelos conjugados exatos e atualização sequencial",
      "PyMC e ArviZ para especificação probabilística, amostragem NUTS e diagnósticos (`R-hat`, `ESS`, `HDI`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PyMC Docs: Documentação Oficial e Guia Introdutório",
        url: "https://www.pymc.io/welcome.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.05: Bayesian Updating (Probabilidade Contínua e Conjugação)",
        url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Brown University: Seeing Theory — Inferência Bayesiana",
        url: "https://seeing-theory.brown.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Seção 8.4: Inferência Bayesiana e MAP)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Resolva primeiro o caso conjugado Beta-Binomial analiticamente e faça checagem preditiva a priori (prior predictive check) para ver se sua priori gera valores fisicamente plausíveis. Use a IA para depurar especificações em PyMC e interpretar avisos de divergência.",
      prompt:
        "Revise o modelo bayesiano abaixo para estimar a taxa real de falhas de dois modelos de sensores na Rede Serra Clara.\n\nDados observados: [ex.: sensor A teve 2 falhas em 40 semanas; sensor B teve 5 falhas em 35 semanas].\nPriori escolhida por mim: [ex.: `Beta(2, 38)`].\n\nTarefa:\n1. Calcule analiticamente a posteriori Beta de cada sensor e o intervalo de credibilidade de 95%.\n2. Mostre como estimar `P(taxa_B > taxa_A | dados)` por sorteio Monte Carlo sobre as duas posterioris.\n3. Proponha um teste de sensibilidade trocando a priori por `Beta(1, 1)` e explique quanto a conclusão muda com essa amostra.",
    },
    challenge:
      "Um novo talhão da Rede Serra Clara foi monitorado por apenas 10 noites de inverno e registrou 0 geadas, enquanto o histórico regional sugere taxa média próxima de 8 por cento. Implemente em Python a atualização Beta-Binomial comparando uma priori uniforme `Beta(1, 1)` contra uma priori fracamente informativa `Beta(2, 23)` à medida que chegam lotes de 10, 30 e 100 noites. Calcule a média a posteriori, o intervalo de credibilidade de 95 por cento e a probabilidade de a taxa real superar 10 por cento em cada etapa.",
    mastery: [
      "Atualiza crenças usando conjugação Beta-Binomial e explica como a priori regulariza amostras pequenas.",
      "Distingue intervalo de credibilidade (HDI) bayesiano de intervalo de confiança frequentista.",
      "Conduz análise de sensibilidade da priori e calcula probabilidades diretas de decisão a partir da posteriori.",
      "Reconhece quando recorrer a MCMC (PyMC) e verifica convergência via trace plot, `R-hat`, `ESS` e divergências.",
    ],
    selfCheck: [
      {
        question:
          "Em um talhão novo com 5 noites observadas e 0 falhas de sensor, o MLE estima taxa de falha igual a `0.0`. Por que a estimativa bayesiana com priori `Beta(1, 19)` costuma ser mais segura para planejamento?",
        answer:
          "O MLE ignora completamente que 5 noites é uma amostra minúscula e conclui que falhas são impossíveis (`0%`). A priori `Beta(1, 19)` (equivalente a 1 falha em 20 observações prévias) atualiza para `Beta(1, 24)`, estimando taxa esperada de `4%` com incerteza explícita — evitando subestimar estoques de reposição.",
      },
      {
        question:
          "O que indica encontrar `R-hat = 1.18` e dezenas de divergências após rodar um modelo no PyMC?",
        answer:
          "Indica que as cadeias MCMC não convergiram para a mesma distribuição posteriori e o amostrador encontrou regiões geométricas difíceis. Os resumos e intervalos gerados não são confiáveis; é necessário diagnosticar a parametrização do modelo, revisar prioris ou ajustar `target_accept` antes de usar os resultados.",
      },
    ],
  }),

  defineTopic("dt-modelos-lineares-generalizados", {
    summary:
      "Estender modelos lineares para alvos não normais usando Modelos Lineares Generalizados (GLM): família exponencial, funções de ligação (logito, log, identidade), regressão de Poisson, Binomial Negativa e Gama no `statsmodels`.",
    why: "Ajustar regressão linear comum (OLS) sobre contagens de eventos, proporções ou custos estritamente positivos gera previsões fisicamente impossíveis (como contagens negativas) e erros de variância não constante. GLMs preservam interpretabilidade dos coeficientes respeitando a distribuição real do alvo.",
    subtopics: [
      {
        id: "dt-modelos-lineares-generalizados--tres-componentes-do-glm",
        text: "Anatomia de um GLM em três peças: componente aleatório (distribuição da família exponencial para `Y`), preditor linear `eta = X @ beta` e função de ligação `g(E[Y]) = eta` que conecta a escala ilimitada de `eta` ao domínio válido do alvo",
      },
      {
        id: "dt-modelos-lineares-generalizados--ligacoes-canonicas",
        text: "Funções de ligação essenciais: identidade (Normal/OLS), logito `log(p / (1 - p))` (Binomial/regressão logística), log `log(mu)` (Poisson/Gama, garantindo previsões estritamente positivas e efeitos multiplicativos)",
      },
      {
        id: "dt-modelos-lineares-generalizados--regressao-de-poisson-e-offset",
        text: "Regressão de Poisson para contagens e uso de `offset = log(exposicao)`: quando talhões da Rede Serra Clara têm áreas ou tempos de monitoramento diferentes, o `offset` (coeficiente fixado em 1) modela taxas por hectare ou por semana sem distorcer a contagem",
      },
      {
        id: "dt-modelos-lineares-generalizados--superdispersao-e-binomial-negativa",
        text: "Diagnosticar superdispersão em Poisson (qui-quadrado de Pearson dividido pelos graus de liberdade muito acima de 1): erros padrão ficam falsamente pequenos; migrar para Binomial Negativa ou erros padrão robustos",
      },
      {
        id: "dt-modelos-lineares-generalizados--glm-gama-para-continuos-positivos",
        text: "GLM Gama com ligação log para variáveis contínuas estritamente positivas e assimétricas à direita (como custo de manutenção ou precipitação acumulada), onde a variância cresce com o quadrado da média",
      },
      {
        id: "dt-modelos-lineares-generalizados--interpretacao-multiplicativa",
        text: "Interpretar coeficientes na escala correta: com ligação log, `exp(beta_j)` representa o fator multiplicativo na média esperada para cada aumento de uma unidade em `x_j`; com logito, `exp(beta_j)` representa a razão de chances (odds ratio)",
      },
      {
        id: "dt-modelos-lineares-generalizados--deviance-aic-e-residuos",
        text: "Avaliação e diagnóstico de GLMs: desvio (deviance), critério de informação de Akaike (AIC) para comparar modelos aninhados ou concorrentes, e leitura de resíduos de deviance ou Pearson em vez de resíduos brutos",
      },
      {
        id: "dt-modelos-lineares-generalizados--implementacao-statsmodels-e-sklearn",
        text: "Uso prático em `statsmodels.api.GLM` (tabelas de inferência com erros padrão, p-valores e deviance) versus `PoissonRegressor` e `GammaRegressor` do scikit-learn (voltados a pipelines preditivos com regularização L2)",
      },
    ],
    tools: [
      "`statsmodels` (`sm.GLM`, `sm.families.Poisson`, `NegativeBinomial`, `Gamma`, `Binomial`)",
      "`scikit-learn` (`PoissonRegressor`, `GammaRegressor`, `TweedieRegressor`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "statsmodels Docs: Generalized Linear Models (GLM)",
        url: "https://www.statsmodels.org/stable/glm.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP — Seção 4.6: GLMs)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Generalized Linear Models (`PoissonRegressor`, `GammaRegressor`)",
        url: "https://scikit-learn.org/stable/modules/linear_model.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH: Process Modeling e Modelos Lineares",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escolha a família e a função de ligação olhando o tipo do alvo e a relação entre média e variância nos seus dados. Use a IA para revisar a interpretação de `exp(beta)` e conferir se o `offset` de exposição foi passado corretamente na escala logarítmica.",
      prompt:
        "Revise o resumo de saída de um GLM ajustado no `statsmodels` para prever contagens mensais de alertas de manutenção por talhão na Rede Serra Clara.\n\nFamília e ligação escolhidas: [ex.: Poisson com ligação log e `offset=np.log(area_ha)`].\nResumo do modelo (coeficientes, erros padrão, Deviance, Pearson chi2 e graus de liberdade):\n[cole o resumo sem dados pessoais]\n\nTarefa:\n1. Calcule o fator de dispersão (`Pearson chi2 / df_resid`) e diga se há indício de superdispersão.\n2. Traduza dois coeficientes principais para efeitos multiplicativos interpretáveis em linguagem operacional.\n3. Indique qual família alternativa testar se a dispersão estiver acima do esperado.",
    },
    challenge:
      "Simule em Python um conjunto de 200 talhões da Rede Serra Clara com área variável (`area_ha`), altitude e idade dos sensores, gerando contagens de falhas anuais com superdispersão (Binomial Negativa). Ajuste no `statsmodels` uma regressão linear comum (OLS), um GLM Poisson com `offset=np.log(area_ha)` e um GLM Binomial Negativo com o mesmo `offset`. Compare previsões negativas do OLS, o fator de dispersão do Poisson, os erros padrão dos coeficientes e o AIC entre os modelos.",
    mastery: [
      "Especifica corretamente família, função de ligação e `offset` de exposição para contagens, proporções e contínuos positivos.",
      "Interpreta coeficientes em escala multiplicativa (`exp(beta)`) e em razão de chances sem confundir com efeito aditivo linear.",
      "Diagnostica superdispersão em regressão de Poisson e migra adequadamente para Binomial Negativa.",
      "Compara GLMs usando deviance, AIC e gráficos de resíduos de deviance no `statsmodels`.",
    ],
    selfCheck: [
      {
        question:
          "Você quer modelar o número de falhas de sensores por estação, mas algumas estações foram monitoradas por 3 meses e outras por 12 meses. Por que passar `offset=np.log(meses)` no GLM de Poisson em vez de dividir `falhas / meses` e rodar OLS?",
        answer:
          "Dividir `falhas / meses` destrói a informação de tamanho amostral (0 falhas em 1 mês pesa igual a 0 falhas em 12 meses) e viola a estrutura discreta e heterocedástica de contagens. O `offset=np.log(meses)` em um GLM com ligação log preserva a verossimilhança exata de Poisson sobre as contagens brutas enquanto modela a taxa por mês.",
      },
      {
        question:
          "Em um GLM de Poisson com ligação log, o coeficiente de uma variável binária (`estacao_alta_altitude`) foi `0.40`. Qual é o efeito esperado sobre a contagem média?",
        answer:
          "Como a ligação é logarítmica, o efeito é multiplicativo: `exp(0.40) ≈ 1.49`. Mantidas as demais variáveis e a exposição constantes, estações em alta altitude apresentam contagem média esperada aproximadamente 49 por cento maior do que as da categoria de referência.",
      },
    ],
  }),
];
