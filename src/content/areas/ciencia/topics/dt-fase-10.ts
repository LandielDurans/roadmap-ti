import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_10: Topic[] = [
  defineTopic("dt-experimentos-ab-rigor-estatistico", {
    summary:
      "Como projetar, auditar e encerrar experimentos controlados online ou em campo sem falsos positivos: unidade de randomização, interferência, detecção de Sample Ratio Mismatch (SRM), testes sequenciais sempre válidos e métricas guardrail.",
    why: "Um teste A/B com sorteio quebrado, interferência entre grupos ou encerramento precoce no primeiro pico de significância produz conclusões piores do que não testar. Rigor estatístico na experimentação garante que mudanças promovidas gerem ganho real e protege a operação contra efeitos colaterais invisíveis na métrica principal.",
    subtopics: [
      {
        id: "dt-experimentos-ab-rigor-estatistico--unidade-de-randomizacao-e-analise",
        text: "Unidade de randomização versus unidade de análise: quando a intervenção age no nível do talhão ou da estação e a métrica é medida por hora, tratar leituras correlacionadas como independentes subestima o erro padrão; usar erros agrupados (cluster) ou bootstrap por bloco",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--sutva-e-interferencia",
        text: "Suposição SUTVA (Stable Unit Treatment Value Assumption) e interferência entre grupos: quando o tratamento em um grupo altera o resultado do controle (como drenagem compartilhada entre talhões vizinhos), recorrer a randomização por cluster ou experimentos switchback no tempo",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--sample-ratio-mismatch-srm",
        text: "Sample Ratio Mismatch (SRM): testar via qui-quadrado se a proporção observada entre controle e tratamento diverge da planejada (ex.: 50/50); um SRM significativo invalida os resultados por indicar bug de atribuição, redirecionamento ou perda diferencial de telemetria",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--teste-aa-de-calibracao",
        text: "Testes A/A antes de decisões críticas: rodar duas variantes idênticas e conferir se a distribuição de valores-p fica próxima de uniforme; desvios revelam falha na infraestrutura de sorteio ou na coleta",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--horizonte-fixo-vs-sequencial",
        text: "Problema de espiar (peeking) em horizonte fixo versus testes sequenciais: olhar o valor-p diariamente e parar quando cruza `0,05` infla drasticamente o falso positivo; controlar o erro tipo I com fronteiras de gasto alfa (O'Brien-Fleming) ou intervalos sempre válidos (mSPRT)",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--metricas-primaria-e-guardrail",
        text: "Hierarquia de métricas: uma única métrica de decisão (OEC, Overall Evaluation Criterion), métricas diagnósticas de mecanismo e métricas guardrail (latência, falhas de acionamento, consumo excessivo) que vetam o lançamento mesmo com ganho na primária",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--efeito-novidade-e-primazia",
        text: "Efeito novidade e efeito primazia: variações fortes nos primeiros dias que desaparecem após a adaptação; avaliar o efeito por coorte de exposição e respeitar ciclos completos (semanais ou fenológicos)",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--metricas-de-razao-e-metodo-delta",
        text: "Métricas de razão (como litros por tonelada ou cliques por impressão): quando numerador e denominador variam por unidade, aplicar método delta ou bootstrap por unidade de randomização em vez de teste t ingênuo",
      },
      {
        id: "dt-experimentos-ab-rigor-estatistico--pre-registro-e-poder-realista",
        text: "Pré-registro da ficha do experimento: fixar efeito mínimo detectável (MDE), duração, regra de parada e plano de segmentação antes de abrir os dados para evitar busca oportunista por subgrupos",
      },
    ],
    tools: [
      "SciPy (`scipy.stats.chisquare`, `ttest_ind`) para checagem de SRM e inferência inicial",
      "statsmodels (`statsmodels.stats.power`, `proportion`) para cálculo de amostra e correção múltipla",
      "Python com NumPy para simulações Monte Carlo de taxa de falso positivo sob peeking",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "The Effect: desenho de pesquisa, randomização e validade experimental",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: módulo de estatística, poder e testes de proporção",
        url: "https://www.statsmodels.org/stable/stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy Stats: testes paramétricos, qui-quadrado e reamostragem",
        url: "https://docs.scipy.org/doc/scipy/reference/stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH Engineering Statistics Handbook: planejamento de experimentos",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Preencha primeiro a ficha de pré-registro do experimento (unidade, MDE, duração, guardrails e regra de parada) e use a IA para tentar quebrar o desenho buscando interferência, SRM ou erro de unidade de análise. Nunca peça à IA para decidir se você pode encerrar um teste antes do prazo.",
      prompt:
        "Atue como revisor metodológico da ficha de experimento abaixo antes do sorteio começar.\n\nIntervenção: [ex.: novo algoritmo de alerta antecipado de irrigação na Rede Serra Clara].\nUnidade de randomização e unidade de análise: [informe ambas].\nMétrica primária e métricas guardrail: [liste].\nDuração planejada, MDE e regra de parada: [descreva].\n\nTarefa:\n1. Verificar se há desalinhamento entre unidade de randomização e unidade de análise ou risco de interferência (violação de SUTVA).\n2. Propor a checagem exata de SRM e dois testes de sanidade pré-experimento.\n3. Indicar se a métrica primária exige método delta ou bootstrap por cluster.\n4. Listar três formas pelas quais um resultado positivo poderia ser falso ou ilusório.\n\nRegras:\n- Baseie todas as recomendações no desenho informado; não invente números de tráfego ou conversão.\n- Não inclua nem solicite dados pessoais.",
    },
    challenge:
      "Simule em Python (10.000 rodadas com semente fixa) um experimento A/A sem efeito real entre 200 talhões da Rede Serra Clara observados por 14 dias. Compare três práticas: (1) teste t ingênuo tratando cada dia-talhão como independente, (2) peeking diário parando assim que `p < 0,05`, e (3) análise correta no nível do talhão em horizonte fixo. Relate a taxa empírica de falso positivo de cada prática e implemente uma função automática de alerta de SRM via qui-quadrado.",
    mastery: [
      "Diagnostica SRM com teste qui-quadrado e interrompe a leitura de resultados até corrigir a causa na atribuição.",
      "Alinha unidade de randomização e unidade de análise, recorrendo a variância por cluster ou método delta quando necessário.",
      "Quantifica via simulação a inflação de erro tipo I causada por peeking e aplica regras de parada controladas.",
      "Define métricas guardrail e critérios de pré-registro antes de iniciar o experimento.",
    ],
    selfCheck: [
      {
        question:
          "Um experimento planejado com divisão 50/50 terminou com 51.200 unidades no controle e 48.800 no tratamento (`p < 1e-10` no qui-quadrado), mas a métrica primária subiu 4%. Você recomenda o lançamento?",
        answer:
          "Não. Um SRM extremo indica falha na randomização, filtragem desigual ou perda de eventos em um dos braços. A diferença de 4% pode ser inteiramente artefato de seleção (por exemplo, unidades mais problemáticas deixando de ser registradas no tratamento). O experimento precisa ser auditado e refeito.",
      },
      {
        question:
          "Por que analisar leituras diárias de 40 talhões como se fossem `40 * 14 = 560` observações independentes gera falsos positivos?",
        answer:
          "Leituras repetidas do mesmo talhão são fortemente correlacionadas no tempo. Ignorar essa dependência infla artificialmente o tamanho efetivo da amostra, encolhe o erro padrão estimado e produz intervalos de confiança estreitos demais.",
      },
      {
        question:
          "Qual é o papel de uma métrica guardrail quando a métrica primária atingiu significância estatística?",
        answer:
          "Proteger objetivos essenciais que não podem degradar em troca do ganho local — como taxa de falhas de sensores, latência de resposta ou custo operacional excessivo. Se uma guardrail piora além do limite pré-acordado, o lançamento é bloqueado ou redesenhado.",
      },
    ],
  }),

  defineTopic("dt-reducao-de-variancia-e-bandits", {
    summary:
      "Como aumentar a sensibilidade de experimentos sem exigir mais amostra usando CUPED e covariáveis pré-experimento, testar combinações em desenhos fatoriais e balancear exploração e aproveitamento com multi-armed bandits.",
    why: "Em operações com número limitado de talhões, lojas ou usuários, esperar meses para detectar efeitos moderados inviabiliza a iteração científica. Técnicas de redução de variância cortam o ruído de linha de base aproveitando o histórico anterior ao sorteio, enquanto bandits oferecem uma alternativa quando o custo de oportunidade de manter variantes ruins em tráfego fixo é alto.",
    subtopics: [
      {
        id: "dt-reducao-de-variancia-e-bandits--cuped-mecanismo",
        text: "CUPED (Controlled-Experiment Using Pre-Experiment Data): construir a variável ajustada `Y_adj = Y - theta * (X - E[X])` usando uma covariável `X` medida antes do sorteio; a redução de variância cresce com `corr(X, Y)^2`",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--cuped-e-regressao-lin",
        text: "Equivalência entre CUPED e regressão linear com covariáveis (ANCOVA / ajuste de Lin): usar apenas variáveis estritamente pré-tratamento, estimar `theta` de forma agrupada ou por braço centralizado e nunca incluir variáveis afetadas pela intervenção",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--estratificacao-e-capping",
        text: "Redução complementar de variância: randomização estratificada por porte ou altitude do talhão e tratamento documentado de valores extremos (winsorização definida no pré-registro)",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--desenhos-fatoriais-e-interacoes",
        text: "Experimentos multifatoriais (fatorial completo e fracionado): testar dois ou mais fatores simultaneamente economizando amostra e estimar efeitos de interação quando um fator altera a resposta do outro",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--bandits-exploracao-aproveitamento",
        text: "Multi-armed bandits (MAB): dilema entre explorar variantes incertas e aproveitar a melhor conhecida, medido pelo arrependimento acumulado (regret) em comparação ao melhor braço teórico",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--algoritmos-epsilon-ucb-thompson",
        text: "Políticas clássicas de bandits: epsilon-greedy (simples mas desperdiça tráfego fixo), UCB (Upper Confidence Bound, otimismo diante da incerteza) e Thompson Sampling (amostragem da posteriori bayesiana, como Beta-Binomial)",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--bandits-versus-ab-classico",
        text: "Quando escolher bandit versus teste A/B clássico: bandits otimizam recompensa de curto prazo em recompensas rápidas; testes A/B vencem quando é preciso estimar efeito causal com precisão, avaliar guardrails ou lidar com recompensas atrasadas",
      },
      {
        id: "dt-reducao-de-variancia-e-bandits--vies-de-estimacao-em-bandits",
        text: "Armadilha de inferência em dados coletados por bandits: como a alocação depende dos resultados anteriores, médias simples por braço ficam enviesadas e exigem correção por probabilidade inversa (IPW) para inferência válida",
      },
    ],
    tools: [
      "Python com NumPy e statsmodels (`OLS`) para aplicar CUPED e ajuste de covariáveis",
      "PyMC ou SciPy (`scipy.stats.beta`) para simular Thompson Sampling e comparar arrependimento",
      "Matplotlib para curvas de arrependimento acumulado e redução de intervalo de confiança",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "The Effect: covariáveis, experimentos fatoriais e precisão estatística",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: regressão linear (OLS) e ajuste de covariáveis em experimentos",
        url: "https://www.statsmodels.org/stable/regression.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PyMC: modelagem bayesiana e atualização de distribuições Beta-Binomial",
        url: "https://www.pymc.io/welcome.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para conferir se as covariáveis candidatas ao CUPED são realmente imunes ao tratamento e para estruturar uma simulação de arrependimento entre políticas de bandit. Valide sempre o ganho de variância no seu próprio histórico pré-experimento.",
      prompt:
        "Analise minha proposta de redução de variância (CUPED) e avaliação de bandit para o cenário abaixo.\n\nCenário: [ex.: testar 3 horários de irrigação em 120 talhões da Rede Serra Clara com produtividade histórica disponível].\nCovariáveis candidatas para CUPED: [liste as variáveis e quando são coletadas].\nAtraso até observar a métrica final: [ex.: 1 dia ou 30 dias].\n\nTarefa:\n1. Verificar se alguma covariável candidata pode ser afetada pelo tratamento (risco de viés pós-tratamento).\n2. Explicar como estimar a redução esperada de variância usando a correlação histórica antes de rodar o teste.\n3. Decidir, com base no atraso da recompensa e nas guardrails, se um teste A/B com CUPED ou Thompson Sampling é mais adequado.\n\nRegras:\n- Não misture inferência de efeito causal com alocação adaptativa sem explicar o viés de seleção.\n- Use apenas dados técnicos do experimento.",
    },
    challenge:
      "Com dados sintéticos de 200 talhões da Rede Serra Clara (consumo hídrico pré-experimento e pós-experimento com correlação `0,75`), implemente CUPED e compare a largura do intervalo de confiança de 95% e o poder estatístico contra o teste t simples. Em seguida, simule um problema de 4 braços binários ao longo de 2.000 rodadas comparando alocação fixa (A/B), epsilon-greedy (`eps=0,1`) e Thompson Sampling (Beta-Binomial), plotando o arrependimento acumulado e a fração de tráfego alocada ao melhor braço.",
    mastery: [
      "Implementa CUPED usando apenas covariáveis estritamente pré-tratamento e calcula a redução real de variância.",
      "Constrói e interpreta um experimento fatorial 2x2 separando efeitos principais de efeitos de interação.",
      "Implementa Thompson Sampling e UCB em Python e compara seu arrependimento acumulado contra um teste A/B fixo.",
      "Justifica quando recompensas atrasadas e necessidade de inferência precisa favorecem A/B com CUPED em vez de bandits.",
    ],
    selfCheck: [
      {
        question:
          "Por que usar uma covariável medida durante o experimento (como número de acionamentos na semana do teste) dentro do CUPED corrompe a estimativa causal?",
        answer:
          "Se a covariável também for influenciada pelo tratamento, ajustá-la absorve parte do próprio efeito causal ou abre caminhos enviesados. O CUPED exige variáveis estritamente pré-tratamento (ou independentes da atribuição por construção), preservando a estimativa não enviesada do efeito médio.",
      },
      {
        question:
          "Em um teste com recompensa que só aparece 45 dias depois da decisão (como peso da colheita), por que um multi-armed bandit online traz pouco benefício?",
        answer:
          "Bandits dependem de retroalimentação rápida para deslocar tráfego dos braços fracos para os fortes enquanto o experimento roda. Quando a resposta demora 45 dias, o algoritmo permanece quase sem informação durante a maior parte da coleta e não consegue adaptar a alocação a tempo.",
      },
      {
        question:
          "Como Thompson Sampling equilibra exploração e aproveitamento sem exigir um parâmetro fixo como o `epsilon`?",
        answer:
          "A cada decisão, ele sorteia um valor da distribuição posteriori de cada braço e escolhe o maior. Braços pouco testados têm posterioris largas e ocasionalmente produzem amostras altas (exploração); conforme acumulam dados, as posterioris se estreitam e a alocação concentra-se naturalmente no braço superior (aproveitamento).",
      },
    ],
  }),

  defineTopic("dt-grafos-causais-e-confundimento", {
    summary:
      "Como formalizar perguntas de causa e efeito usando resultados potenciais e grafos acíclicos dirigidos (DAGs), distinguindo confundidores, mediadores e colisores para decidir o que controlar e o que deixar fora do modelo.",
    why: "Modelos preditivos de alta acurácia falham ao responder o que acontece quando intervimos no mundo real: adicionar todas as colunas disponíveis em uma regressão pode piorar a estimativa causal ao controlar mediadores ou abrir colisores. Desenhar explicitamente as hipóteses causais em um DAG torna auditável o que é identificável a partir dos dados e o que exige experimento.",
    subtopics: [
      {
        id: "dt-grafos-causais-e-confundimento--resultados-potenciais-rubin",
        text: "Modelo de resultados potenciais (Rubin): desfecho observado versus contrafactual `Y(1)` e `Y(0)`, problema fundamental da inferência causal (só observamos um dos mundos por unidade) e definição de ATE (efeito médio do tratamento) e ATT (efeito nos tratados)",
      },
      {
        id: "dt-grafos-causais-e-confundimento--dags-e-estruturas-elementares",
        text: "Grafos acíclicos dirigidos (DAGs, Directed Acyclic Graphs): traduzir conhecimento de domínio em nós e setas causais e reconhecer as três estruturas elementares: cadeia (`A -> M -> Y`), garfo (`A <- C -> Y`) e colisor (`A -> S <- Y`)",
      },
      {
        id: "dt-grafos-causais-e-confundimento--confundimento-e-backdoor",
        text: "Confundidores e caminhos porta dos fundos (backdoor): variáveis que causam tanto o tratamento quanto o desfecho criam associação espúria; bloquear todos os caminhos backdoor satisfaz o critério de ajuste de Pearl",
      },
      {
        id: "dt-grafos-causais-e-confundimento--mediadores-e-vies-pos-tratamento",
        text: "Mediadores e viés de pós-tratamento: controlar uma variável que está no caminho causal entre tratamento e desfecho (como umidade após irrigar) bloqueia parte do efeito total que se queria medir",
      },
      {
        id: "dt-grafos-causais-e-confundimento--colisores-e-vies-de-selecao",
        text: "Colisores e viés de seleção (paradoxo de Berkson): condicionar ou filtrar a amostra por um efeito comum de tratamento e desfecho abre um caminho não causal e pode até inverter o sinal da associação estimada",
      },
      {
        id: "dt-grafos-causais-e-confundimento--bons-e-maus-controles",
        text: "Por que jogar todas as variáveis na regressão é um erro causal: controles ruins (colisores, mediadores e amplificadores de viés M) degradam a estimativa; controles bons bloqueiam backdoors ou reduzem variância sem abrir caminhos",
      },
      {
        id: "dt-grafos-causais-e-confundimento--confundimento-nao-observado-e-sensibilidade",
        text: "Limites da identificação com confundidores não medidos: quando uma causa comum não está na tabela, nenhum ajuste simples resolve; aplicar análise de sensibilidade (como refutadores do DoWhy) para medir quanta confusão oculta derrubaria a conclusão",
      },
      {
        id: "dt-grafos-causais-e-confundimento--predicao-versus-intervencao",
        text: "Distinção operacional entre `P(Y | X)` (observar) e `P(Y | do(X))` (intervir): uma variável fortemente correlacionada ajuda a prever a safra, mas intervir nela só muda a safra se houver caminho causal dirigido",
      },
      {
        id: "dt-grafos-causais-e-confundimento--implementacao-e-refutacao-dowhy",
        text: "Fluxo estruturado em quatro passos no DoWhy: modelar o grafo, identificar o estimando, estimar o efeito e refutar com placebo de tratamento e causa comum aleatória",
      },
    ],
    tools: [
      "DoWhy (`dowhy.CausalModel`) para especificar DAGs, encontrar conjuntos de ajuste e rodar refutadores",
      "Python com NumPy e statsmodels para simular processos geradores de dados (DGP) com confundidores e colisores",
      "Diagramas de grafo em texto para revisar hipóteses causais com especialistas do domínio",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "The Effect: diagramas causais, caminhos backdoor e colisores",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Causal Inference: The Mixtape (DAGs e resultados potenciais)",
        url: "https://mixtape.scunning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DoWhy (PyWhy): documentação oficial de modelagem e refutação causal",
        url: "https://www.pywhy.org/dowhy/main/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe seu próprio DAG listando todas as setas que o conhecimento de domínio justifica e só então peça à IA para testar d-separação, apontar possíveis confundidores omitidos e identificar colisores ocultos nos filtros de dados.",
      prompt:
        "Revise o DAG causal abaixo e verifique se meu conjunto de ajuste é válido.\n\nPergunta causal: [ex.: qual o efeito de aplicar cobertura térmica `T` na perda por geada `Y` nos talhões da Rede Serra Clara?].\nArestas do meu DAG:\n[liste cada seta, ex.: Altitude -> T; Altitude -> Y; T -> TemperaturaFolha -> Y; T -> AlertaEmitido <- Y]\nVariáveis que pretendo incluir como controle na regressão: [liste].\nFiltros aplicados na base antes da análise: [descreva].\n\nTarefa:\n1. Classificar cada variável listada como confundidor, mediador, colisor ou variável de precisão.\n2. Identificar todos os caminhos backdoor abertos e o conjunto mínimo de ajuste válido.\n3. Apontar se algum filtro da base cria viés de seleção por condicionar em colisor.\n4. Listar dois confundidores não observados plausíveis que ameaçam a identificação.\n\nRegras:\n- Justifique cada classificação pelo caminho no grafo, sem depender de intuição vaga.\n- Não solicite dados pessoais.",
    },
    challenge:
      "Escreva um script em Python que simule três processos geradores de dados (DGP) da Rede Serra Clara com efeito causal verdadeiro conhecido (`ATE = +2,0` toneladas/hectare): (1) cenário com confundidor altitude, (2) cenário com mediador umidade pós-irrigação, e (3) cenário com colisor inspeção de emergência. Mostre numericamente como omitir o confundidor, controlar o mediador ou filtrar pelo colisor distorce a regressão, e use o DoWhy para identificar o conjunto correto de ajuste e executar dois refutadores (tratamento placebo e causa comum aleatória).",
    mastery: [
      "Desenha um DAG coerente com o domínio e classifica corretamente confundidores, mediadores e colisores.",
      "Aplica o critério backdoor para selecionar um conjunto válido de ajuste e explica por que adicionar variáveis extras pode aumentar o viés.",
      "Demonstra em simulação como filtrar por um colisor cria associação espúria mesmo quando o efeito causal real é zero.",
      "Executa modelagem, identificação e refutação de sensibilidade em DoWhy e reconhece quando confundimento não observado impede conclusão.",
    ],
    selfCheck: [
      {
        question:
          "Você quer medir o efeito total de um protocolo de irrigação (`T`) sobre a produtividade (`Y`), e tem a coluna `umidade_solo_apos_irrigacao` (`M`). Deve incluí-la como controle na regressão?",
        answer:
          "Não, se o objetivo for o efeito total. A umidade após a irrigação é um mediador (`T -> M -> Y`): mantê-la fixa estatisticamente bloqueia o principal mecanismo pelo qual a irrigação age e faz o efeito total parecer próximo de zero.",
      },
      {
        question:
          "Por que treinar um Gradient Boosting com R² de 0,92 para prever produtividade não basta para estimar o efeito de aumentar a adubação?",
        answer:
          "Um modelo preditivo explora qualquer correlação útil para acertar `Y` sob a política histórica, incluindo confundidores e proxies. Sem identificação causal, mudar a adubação no mundo real altera a distribuição conjunta de forma que a correlação observada não prevê.",
      },
      {
        question:
          "O que acontece quando você analisa apenas os talhões que acionaram seguro agrícola para estudar se um sensor reduz perdas?",
        answer:
          "Acionar o seguro é um colisor influenciado tanto pelo dano real quanto pelo uso de alertas ou cobertura. Filtrar a tabela apenas para quem acionou o seguro condiciona em um colisor e introduz viés de seleção, distorcendo a estimativa do efeito do sensor.",
      },
    ],
  }),

  defineTopic("dt-pareamento-e-propensity-score", {
    summary:
      "Como estimar efeitos causais em dados observacionais ajustando diferenças pré-tratamento entre tratados e controles por meio de escore de propensão, pareamento, ponderação por probabilidade inversa (IPW) e estimadores duplamente robustos.",
    why: "Quando sortear quem recebe uma intervenção é inviável, caro ou antiético, os grupos tratado e controle costumam diferir em dezenas de características antes mesmo da ação começar. Métodos baseados em escore de propensão e ponderação permitem equilibrar covariáveis observadas, checar se a comparação é sequer suportada pelos dados e reduzir dependência de uma única equação funcional.",
    subtopics: [
      {
        id: "dt-pareamento-e-propensity-score--suposicoes-ignorabilidade-e-positividade",
        text: "Suposições obrigatórias de identificação: ignorabilidade condicional (nenhum confundidor relevante fora das covariáveis `X`) e positividade ou sobreposição (`0 < P(T=1|X) < 1`); sem sobreposição, o modelo extrapola no escuro",
      },
      {
        id: "dt-pareamento-e-propensity-score--escore-de-propensao",
        text: "Escore de propensão `e(X) = P(T=1|X)`: propriedade de balanceamento (condicionar no escalar `e(X)` equilibra covariáveis em expectativa); estimar com regressão logística calibrada ou modelos regularizados focando equilíbrio, não apenas AUC",
      },
      {
        id: "dt-pareamento-e-propensity-score--diagnostico-de-sobreposicao",
        text: "Checagem visual de suporte comum (overlap): sobrepor histogramas de `e(X)` entre tratados e controles; regiões onde um grupo não tem equivalentes exigem aparar (trimming) e redefinir a população-alvo da inferência",
      },
      {
        id: "dt-pareamento-e-propensity-score--pareamento-e-caliper",
        text: "Pareamento por vizinho mais próximo com `caliper` (tolerância máxima de distância), distância de Mahalanobis e escolha entre pareamento com ou sem reposição, medindo o compromisso entre viés e variância",
      },
      {
        id: "dt-pareamento-e-propensity-score--ponderacao-ipw-e-estabilizacao",
        text: "Ponderação por probabilidade inversa (IPW, Inverse Probability Weighting): reponderar tratados por `1/e(X)` e controles por `1/(1-e(X))` para construir uma pseudopopulação balanceada; pesos explosivos quando `e(X)` beira 0 ou 1 exigem pesos estabilizados ou truncamento",
      },
      {
        id: "dt-pareamento-e-propensity-score--checagem-de-balanco-smd",
        text: "Auditoria de equilíbrio antes de olhar o desfecho: calcular a diferença padronizada de médias (SMD, Standardized Mean Difference) e razão de variâncias em todas as covariáveis; um gráfico Love plot com `|SMD| < 0,1` confirma o balanço",
      },
      {
        id: "dt-pareamento-e-propensity-score--estimadores-duplamente-robustos-aipw",
        text: "Estimadores duplamente robustos (AIPW, Augmented IPW / Double Machine Learning): combinar um modelo de propensão com um modelo de desfecho de forma que a estimativa permaneça consistente se pelo menos um dos dois estiver bem especificado, usando ajuste cruzado (cross-fitting)",
      },
      {
        id: "dt-pareamento-e-propensity-score--incerteza-e-sensibilidade",
        text: "Intervalos de confiança via bootstrap (reestimando propensão e efeito em cada reamostra) e análise de sensibilidade para avaliar o impacto de possíveis confundidores omitidos",
      },
    ],
    tools: [
      "scikit-learn (`LogisticRegression`, `NearestNeighbors`, `CalibratedClassifierCV`) para propensão e pareamento",
      "DoWhy (`backdoor.propensity_score_weighting`, `backdoor.propensity_score_matching`) para estimação e refutação",
      "Matplotlib para histogramas de sobreposição e gráficos de balanço de covariáveis (Love plot)",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "The Effect: Matching, Propensity Scores e IPW",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Causal Inference: The Mixtape (Subclassification, Matching e IPW)",
        url: "https://mixtape.scunning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DoWhy: estimadores por escore de propensão e dupla robustez",
        url: "https://www.pywhy.org/dowhy/main/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: modelos lineares regularizados para estimação de propensão",
        url: "https://scikit-learn.org/stable/modules/linear_model.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a implementação de SMD, pesos estabilizados e cross-fitting do AIPW, mas faça a checagem de suporte comum e do Love plot antes de calcular qualquer número do desfecho `Y` para manter a disciplina de desenho.",
      prompt:
        "Revise meu fluxo de estimação causal observacional com escore de propensão e AIPW.\n\nIntervenção: [ex.: adoção voluntária de cobertura antigeada nos pomares da Rede Serra Clara].\nCovariáveis pré-tratamento disponíveis: [liste].\nDiagnóstico atual de propensão: [faixa mínima e máxima de `e(X)` em tratados e controles, maior `|SMD|` antes e depois da ponderação].\n\nTarefa:\n1. Avaliar se há violação de positividade e se o truncamento ou restrição ao suporte comum altera a população estimada (ATE versus ATT).\n2. Indicar se o modelo de propensão deve ser ajustado (termos não lineares, interações ou calibração) para reduzir os maiores SMDs.\n3. Explicar como estruturar o cross-fitting no estimador duplamente robusto para evitar viés de sobreajuste.\n\nRegras:\n- Mantenha a checagem de balanço separada da leitura do desfecho `Y`.\n- Não solicite dados pessoais.",
    },
    challenge:
      "Simule uma base observacional de 1.500 talhões da Rede Serra Clara onde talhões mais altos e frios adotam com maior probabilidade uma manta térmica (seleção não aleatória), com efeito causal verdadeiro conhecido. Compare quatro estimadores: diferença bruta de médias, pareamento por escore de propensão com caliper, IPW com pesos estabilizados e estimador duplamente robusto (AIPW) com cross-fitting em 5 folds. Entregue o histograma de sobreposição, o Love plot de SMD antes/depois e o intervalo de confiança por bootstrap de cada método.",
    mastery: [
      "Diagnostica violações de positividade por meio da distribuição de escore de propensão antes de estimar o efeito.",
      "Audita o equilíbrio de covariáveis via SMD e Love plot sem espiar o desfecho durante o ajuste do modelo de propensão.",
      "Implementa IPW estabilizado e AIPW com cross-fitting explicando a vantagem da dupla robustez.",
      "Reconhece que métodos de propensão só ajustam confundidores observados e exigem análise de sensibilidade.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo de escore de propensão atingiu ROC-AUC de 0,99 separando tratados e controles. Isso é boa notícia para o IPW?",
        answer:
          "Não, é um alerta grave. AUC próxima de 1 significa que o tratamento é quase determinístico dadas as covariáveis, violando a suposição de positividade. Os pesos `1/e(X)` e `1/(1-e(X))` explodem, fazendo poucas observações dominarem a estimativa com variância enorme.",
      },
      {
        question:
          "Qual é a regra prática para julgar se o modelo de escore de propensão ficou bom?",
        answer:
          "A qualidade do escore de propensão é medida pelo equilíbrio das covariáveis após o pareamento ou a ponderação (por exemplo, `|SMD| < 0,1` e razões de variância próximas de 1 entre tratados e controles), e não pela acurácia preditiva de quem recebeu o tratamento.",
      },
      {
        question: "O que garante a propriedade de dupla robustez no estimador AIPW?",
        answer:
          "Ele combina a regressão do desfecho com a correção dos resíduos ponderada pelo inverso da propensão. Se o modelo de desfecho estiver correto ou se o modelo de propensão estiver correto (não precisando acertar ambos simultaneamente), o estimador permanece assintoticamente consistente.",
      },
    ],
  }),

  defineTopic("dt-diferencas-em-diferencas-e-controle-sintetico", {
    summary:
      "Como aproveitar mudanças de política, regras de corte e séries em painel para inferir causalidade sem sorteio usando diferenças em diferenças (DiD), estudos de evento, regressão descontínua (RDD) e controle sintético.",
    why: "Muitas intervenções acontecem em regiões inteiras, datas fixas ou a partir de um limiar técnico de acionamento, tornando impossível sortear unidades individuais ou encontrar covariáveis completas. Quase-experimentos exploram a estrutura temporal ou institucional da própria decisão para construir contrafactuais críveis e testáveis.",
    subtopics: [
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--did-canonico-2x2",
        text: "Diferenças em diferenças (DiD, Difference-in-Differences) 2x2: subtrair a variação pré/pós do controle da variação pré/pós do tratado elimina diferenças fixas no tempo entre grupos e choques comuns a todos",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--tendencias-paralelas-e-estudo-evento",
        text: "Suposição de tendências paralelas e estudo de evento (event study): checar coeficientes pré-tratamento (leads) para verificar se os grupos evoluíam de forma paralela antes da mudança e acompanhar efeitos dinâmicos após a data de corte",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--adocao-escalonada-e-twfe",
        text: "Armadilha da adoção escalonada no modelo TWFE (Two-Way Fixed Effects): quando unidades adotam o tratamento em datas diferentes e o efeito muda no tempo, usar unidades já tratadas como controle pode gerar pesos negativos; aplicar estimadores modernos por coorte (Callaway-Sant'Anna ou Sun-Abraham)",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--erros-agrupados-e-placebo",
        text: "Inferência em painel com autocorrelação serial: agrupar erros padrão no nível da unidade tratada (cluster-robust) e executar testes placebo no tempo (falsa data anterior) e no espaço (grupo não tratado)",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--regressao-descontinua-rdd",
        text: "Regressão descontínua (RDD, Regression Discontinuity Design): quando uma regra fixa dispara a intervenção num limiar (ex.: ativar aquecedores se a previsão cruzar `1,0°C`), comparar unidades logo abaixo e logo acima estima o efeito causal local no corte",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--validade-rdd-manipulacao-e-largura",
        text: "Checagens obrigatórias em RDD: testar manipulação da variável de corte (teste de densidade de McCrary), continuidade das covariáveis no limiar, sensibilidade à largura de banda (bandwidth) e distinção entre RDD nítido (sharp) e difuso (fuzzy)",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--controle-sintetico",
        text: "Método de controle sintético (Synthetic Control): quando apenas uma região ou unidade grande recebe a intervenção, combinar pesos não negativos que somam 1 de unidades doadoras para reproduzir a trajetória pré-tratamento da unidade tratada",
      },
      {
        id: "dt-diferencas-em-diferencas-e-controle-sintetico--inferencia-placebo-sintetico",
        text: "Validação e inferência por permutação no controle sintético: inspecionar o erro quadrático médio (MSPE) pré-tratamento, evitar sobreajuste com excesso de doadores e comparar a razão pós/pré da unidade tratada contra placebos nas unidades doadoras",
      },
    ],
    tools: [
      "statsmodels (`OLS`, `cov_type='cluster'`) para DiD, estudos de evento e RDD local",
      "SciPy (`scipy.optimize.minimize`) para resolver o problema de pesos convexos do controle sintético",
      "Matplotlib para gráficos de tendências paralelas, descontinuidade no corte e trajetória tratada versus sintética",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "The Effect: Difference-in-Differences, Event Studies e Regression Discontinuity",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Causal Inference: The Mixtape (DiD, RDD e Synthetic Control)",
        url: "https://mixtape.scunning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DoWhy: suporte a identificação e refutação em estudos observacionais",
        url: "https://www.pywhy.org/dowhy/main/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva o mecanismo institucional que determinou quem recebeu a mudança e quando. Use a IA para listar ameaças específicas à validade interna (choques simultâneos, antecipação, manipulação do corte ou doadores contaminados) e planejar os testes placebo correspondentes.",
      prompt:
        "Avalie qual desenho quase-experimental é mais defensável para o caso abaixo e desenhe as checagens de validade.\n\nIntervenção: [ex.: uma estação regional da Rede Serra Clara passou a operar radar local de granizo em julho, enquanto outras 15 estações continuaram sem radar].\nDados disponíveis: [frequência temporal, nº de unidades tratadas e de controle, períodos antes e depois, covariáveis].\nRegra de escolha das unidades tratadas: [descreva exatamente como a decisão ocorreu].\n\nTarefa:\n1. Comparar a adequação de DiD, RDD e Controle Sintético para essa estrutura.\n2. Listar as suposições críticas que precisam valer e quais diagnósticos empíricos (event study, McCrary, MSPE pré-tratamento ou placebos) testam cada uma.\n3. Apontar como calcular erros padrão ou inferência por permutação respeitando a autocorrelação temporal.\n\nRegras:\n- Se houver adoção em datas escalonadas, explique o risco do TWFE simples.\n- Não solicite dados pessoais.",
    },
    challenge:
      "Implemente em Python dois quase-experimentos sobre dados sintéticos da Rede Serra Clara: (1) um estudo de evento em DiD (com erros agrupados por talhão e gráfico de leads e lags) para uma política de irrigação adotada em metade dos talhões no mês 13, verificando tendências paralelas antes da intervenção; e (2) um controle sintético via `scipy.optimize.minimize` (pesos `>= 0`, soma 1) para uma única cooperativa que instalou proteção climática, acompanhado de placebos em todas as cooperativas doadoras e da razão MSPE pós/pré.",
    mastery: [
      "Monta e interpreta um gráfico de estudo de evento em DiD, avaliando tendências paralelas e efeitos de antecipação.",
      "Reconhece quando adoção escalonada invalida o TWFE simples e sabe citar alternativas por coorte.",
      "Aplica regressão descontínua local verificando manipulação no limiar, continuidade de covariáveis e sensibilidade à largura de banda.",
      "Constrói um controle sintético com pesos convexos e avalia significância por permutação placebo nas unidades doadoras.",
    ],
    selfCheck: [
      {
        question:
          "Se os coeficientes pré-tratamento de um estudo de evento em DiD já mostram tendência crescente no grupo tratado antes da data da mudança, o que isso indica?",
        answer:
          "Indica provável violação da suposição de tendências paralelas ou efeito de antecipação: o grupo tratado já estava divergindo do controle antes da intervenção, tornando arriscado atribuir a diferença posterior ao tratamento.",
      },
      {
        question:
          "Na regressão descontínua (RDD), por que o efeito estimado vale estritamente perto do limiar de corte?",
        answer:
          "Apenas em torno do limiar as unidades logo abaixo e logo acima são comparáveis em todas as características não observadas. Extrapolar o efeito causal para unidades muito distantes do corte exige suposições fortes que o desenho RDD não garante sozinho.",
      },
      {
        question:
          "No método de controle sintético, por que incluir uma unidade doadora que sofreu um choque extremo no período pós-tratamento distorce o contrafactual?",
        answer:
          "O controle sintético pressupõe que a combinação ponderada das doadoras representa o que teria acontecido com a unidade tratada na ausência da intervenção. Se uma doadora recebe choque idiossincrático ou transbordamento (spillover) do tratamento, ela contamina o contrafactual sintético.",
      },
    ],
  }),

  defineTopic("dt-uplift-e-efeitos-heterogeneos", {
    summary:
      "Como ir além do efeito médio (ATE) para estimar efeitos causais condicionais (CATE) com meta-aprendizes e árvores causais, e como avaliar políticas de direcionamento (uplift) sem confundir propensão de desfecho com sensibilidade à intervenção.",
    why: "O efeito médio positivo de uma ação frequentemente esconde grupos com comportamentos opostos: quem já teria bom resultado sem intervenção (custo desperdiçado), quem só melhora com ela (alvo ideal) e quem piora ao recebê-la. Modelar efeitos heterogêneos e uplift direciona orçamento limitado apenas a quem muda de resultado por causa da ação.",
    subtopics: [
      {
        id: "dt-uplift-e-efeitos-heterogeneos--ate-versus-cate-e-quadrantes",
        text: "Do efeito médio (ATE) ao efeito condicional `CATE(x) = E[Y(1) - Y(0) | X = x]`: os quatro perfis de resposta (persuadíveis, casos certos, casos perdidos e refratários/sleeping dogs) e por que mirar pelo risco bruto `P(Y|X)` desperdiça recursos",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--s-learner-e-t-learner",
        text: "Meta-aprendizes básicos: S-learner (um único modelo com `T` como feature, que pode encolher o efeito causal para zero sob regularização forte) e T-learner (dois modelos separados para tratados e controles, sujeito a maior variância quando um braço é menor)",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--x-learner-e-dr-learner",
        text: "Meta-aprendizes avançados: X-learner (imputa efeitos individuais e combina com peso de propensão, útil sob forte desbalanceamento entre braços) e DR-learner (usa pseudodesfechos duplamente robustos antes do ajuste de segunda etapa)",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--r-learner-e-arvores-causais",
        text: "R-learner (ortogonalização de Robinson) e florestas causais (Causal Forests): remover o efeito base das covariáveis sobre `Y` e `T` antes de estimar a heterogeneidade e usar divisão honesta (honest splitting) para evitar sobreajuste nos intervalos",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--problema-de-avaliacao-sem-rotulo",
        text: "Desafio de avaliação offline em uplift: o ganho individual `Y_i(1) - Y_i(0)` nunca é observado diretamente para o mesmo indivíduo, impedindo o uso de RMSE ou ROC-AUC comuns no conjunto de validação",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--curvas-uplift-qini-e-auuc",
        text: "Métricas offline em dados randomizados de teste: ordenar unidades pelo uplift previsto, construir curvas de ganho cumulativo e curva Qini, e calcular AUUC (Area Under the Uplift Curve) comparando contra alocação aleatória",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--validacao-por-decis-e-custo",
        text: "Diagnóstico por decis de uplift previsto e política ótima de orçamento: verificar monotonicidade do efeito empírico por decil no teste e acionar a intervenção apenas onde `CATE(x) * beneficio > custo_acao`",
      },
      {
        id: "dt-uplift-e-efeitos-heterogeneos--riscos-de-sobreajuste-em-heterogeneidade",
        text: "Cautela com heterogeneidade ilusória: quando o efeito verdadeiro é quase constante ou a amostra é pequena, modelos flexíveis de CATE inventam variações espúrias; testar primeiro se existe heterogeneidade significativa antes de segmentar",
      },
    ],
    tools: [
      "scikit-learn (`HistGradientBoostingRegressor`, `LogisticRegression`) para implementar S-, T-, X- e DR-learners transparentes",
      "DoWhy / EconML (ecossistema PyWhy) para estimadores ortogonais e florestas causais",
      "Matplotlib para curvas Qini e gráficos de efeito empírico por decil de uplift",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Causal Inference: The Mixtape (efeitos heterogêneos e métodos modernos)",
        url: "https://mixtape.scunning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DoWhy (PyWhy): documentação de estimação causal e integração com EconML",
        url: "https://www.pywhy.org/dowhy/main/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "The Effect: heterogeneidade de efeitos de tratamento",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: ensembles baseados em árvores usados em meta-aprendizes",
        url: "https://scikit-learn.org/stable/modules/ensemble.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente S-learner, T-learner e a curva Qini em Python para entender por que a avaliação offline exige um conjunto de teste randomizado. Use a IA para criticar possíveis vazamentos no cross-fitting do DR-learner e checar a fórmula da curva Qini.",
      prompt:
        "Revise minha estratégia de modelagem de uplift (CATE) e avaliação offline.\n\nIntervenção e custo: [ex.: enviar equipe técnica preventiva a talhões da Rede Serra Clara; capacidade máxima de 20% dos talhões].\nOrigem dos dados de treino e validação: [experimento randomizado ou base observacional com propensão].\nMeta-aprendiz escolhido e modelos base: [ex.: T-learner e DR-learner com HistGradientBoosting].\n\nTarefa:\n1. Verificar se a origem dos dados permite calcular curva Qini/AUUC diretamente ou exige ponderação IPW na validação.\n2. Comparar os riscos específicos do S-learner, T-learner e DR-learner para o tamanho e o desbalanceamento informados.\n3. Propor um teste de sanidade para verificar se a heterogeneidade encontrada é real ou apenas ruído sobreajustado.\n\nRegras:\n- Não confunda pontuação de risco `P(Y=1|X)` com pontuação de uplift `CATE(X)`.\n- Não solicite dados pessoais.",
    },
    challenge:
      "Gere um conjunto sintético de um experimento randomizado com 4.000 talhões da Rede Serra Clara onde o efeito de uma aplicação foliar preventiva varia com altitude e umidade (positivo em talhões intermediários, nulo nos muito secos e negativo nos encharcados). Implemente em Python um modelo de risco puro `P(Y|X)`, um S-learner, um T-learner e um DR-learner usando `HistGradientBoostingRegressor`. Avalie todos no conjunto de teste com a curva Qini, gráfico de efeito empírico por decil e retorno líquido ao tratar apenas os 25% melhores talhões.",
    mastery: [
      "Explica com exemplo concreto por que priorizar pelo risco `P(Y|X)` difere de priorizar pelo efeito incremental `CATE(X)`.",
      "Implementa S-learner, T-learner e DR-learner e justifica os pontos fracos de cada um.",
      "Constrói e interpreta curvas Qini, AUUC e gráficos de efeito observado por decil em conjunto de teste randomizado.",
      "Traduz estimativas de CATE em regra de decisão sob restrição de orçamento e verifica se há heterogeneidade real.",
    ],
    selfCheck: [
      {
        question:
          "Por que um modelo que prevê com precisão quais talhões vão perder safra (`P(perda | X)`) pode ser uma escolha ruim para decidir onde aplicar um tratamento preventivo caro?",
        answer:
          "Porque talhões com risco altíssimo podem ser casos perdidos (onde o tratamento não consegue reverter o dano), enquanto talhões de risco moderado podem ser os verdadeiros persuadíveis, nos quais a intervenção evita a perda. O modelo de uplift estima a diferença causada pela ação, não o nível absoluto de risco.",
      },
      {
        question:
          "Qual é a principal fragilidade do S-learner quando usamos modelos baseados em árvores ou regularização forte?",
        answer:
          "Como o indicador de tratamento `T` entra como apenas mais uma coluna entre dezenas de atributos, o algoritmo pode ignorar divisões em `T` ou encolher seu peso, subestimando ou zerando efeitos heterogêneos reais.",
      },
      {
        question:
          "Por que não podemos avaliar um modelo de uplift calculando RMSE entre o uplift previsto e o uplift real de cada linha do teste?",
        answer:
          "Porque para cada unidade no teste observamos apenas `Y(1)` (se tratada) ou `Y(0)` (se controle), nunca ambos ao mesmo tempo. Por isso avaliamos no nível de grupos ordenados pelo escore previsto (curvas Qini/AUUC e efeito por decil) sobre dados randomizados ou reponderados.",
      },
    ],
  }),
];
