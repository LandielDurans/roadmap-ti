import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_12: Topic[] = [
  defineTopic("dt-traduzir-metrica-de-ml-em-impacto", {
    summary:
      "Como conectar ganhos em métricas offline (PR-AUC, RMSE, log-loss) a valor esperado em decisões reais usando matriz de custos, simulação de política de decisão, análise de retorno sobre investimento (ROI) e comunicação honesta de incerteza.",
    why: "Aumentar uma métrica técnica em dois pontos percentuais não convence ninguém se não estiver claro quantas perdas são evitadas, quanto custa cada falso alarme e qual é a capacidade real de ação da equipe. Traduzir previsões em impacto operacional permite priorizar projetos certos e matar modelos que não se pagam antes de gastar meses em produção.",
    subtopics: [
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--metrica-offline-versus-objetivo",
        text: "Desalinhamento entre métrica offline e objetivo operacional: melhorar ROC-AUC ou reduzir RMSE global pode gerar ganho nulo se o erro cair apenas em regiões onde a decisão não muda",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--matriz-de-custos-e-beneficios",
        text: "Construção da matriz de custos e benefícios: quantificar em unidades comparáveis (tempo de equipe, água gasta, perda de safra) verdadeiro positivo, falso positivo, falso negativo e verdadeiro negativo para derivar o limiar ótimo de decisão",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--valor-esperado-sob-probabilidade",
        text: "Decisão por valor esperado com probabilidades calibradas: acionar uma intervenção quando `p * beneficio_evitado > custo_acao` (como ligar aquecedores na Rede Serra Clara); sem calibração, essa conta escolhe o limiar errado",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--simulacao-de-politica-e-capacidade",
        text: "Simulação de política de decisão sob restrição de capacidade: modelar limites reais de execução (ex.: no máximo 15 visitas técnicas por semana) e comparar a política do novo modelo contra a regra atual no histórico fora da amostra",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--custo-total-e-roi-de-ml",
        text: "Cálculo honesto de ROI (Retorno sobre Investimento) de um projeto de ML: incluir não apenas o ganho bruto estimado, mas custo de coleta/rotulagem, engenharia de serviço, monitoramento contínuo, retreino e risco de falha",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--teto-de-ganho-modelo-oraculo",
        text: "Análise de teto de ganho (oráculo): antes de investir semanas otimizando hiperparâmetros, simular o retorno de um modelo perfeito na tabela atual; se até o oráculo entrega ganho pequeno, o gargalo está na ação e não no algoritmo",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--comunicar-incerteza-e-cenarios",
        text: "Comunicar incerteza sem jargão estatístico: apresentar faixas de impacto (pessimista, base e otimista via bootstrap), premissas explícitas e riscos conhecidos em vez de um único número pontual que gera falsa precisão",
      },
      {
        id: "dt-traduzir-metrica-de-ml-em-impacto--criterio-de-nao-construir",
        text: "Critério objetivo para encerrar ou simplificar um projeto: quando a linha de base heurística já captura grande parte do teto de ganho ou o atraso operacional anula a vantagem preditiva, recomendar a solução mais simples",
      },
    ],
    tools: [
      "Python com NumPy e pandas para simular políticas de decisão, matrizes de custo e faixas por bootstrap",
      "scikit-learn (`calibration_curve`, `precision_recall_curve`) para ligar probabilidades calibradas ao limiar ótimo",
      "Documento curto de decisão (one-pager) com premissas, custos, teto de oráculo e cenários",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (alinhar objetivo, linha de base e métrica real)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "The Effect: conectar estimativas empíricas a decisões reais",
        url: "https://theeffectbook.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title:
          "scikit-learn: Model Evaluation e ajuste de limiar por custo (`TunedThresholdClassifierCV`)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Monte primeiro sua matriz de custos e a simulação de política no histórico fora da amostra. Use a IA para questionar premissas otimistas (como assumir adesão perfeita dos operadores ou ignorar custos de manutenção) e revisar a clareza do texto executivo.",
      prompt:
        "Revise minha tradução de métricas offline para impacto operacional e aponte premissas frágeis.\n\nProblema: [ex.: modelo de alerta de geada da Rede Serra Clara que aciona aquecedores em talhões].\nDesempenho fora da amostra (linha de base versus modelo novo): [informe PR-AUC, Brier score, falsos positivos e falsos negativos no limiar escolhido].\nPremissas de custo, benefício e capacidade operacional: [liste em unidades comparáveis].\n\nTarefa:\n1. Conferir se a conta de valor esperado usa probabilidades calibradas e respeita a restrição de capacidade.\n2. Apontar três custos ocultos ou efeitos de segunda ordem que podem reduzir o ganho estimado.\n3. Sugerir como estruturar uma análise de sensibilidade em três cenários (conservador, base e otimista) para apresentar a gestores não técnicos.\n\nRegras:\n- Não invente cifras de mercado nem prometa retornos; trabalhe apenas com as unidades informadas.\n- Não solicite dados pessoais.",
    },
    challenge:
      "Usando as previsões fora da amostra de um classificador calibrado de geada na Rede Serra Clara, construa em Python um simulador de política de decisão comparando: (1) regra heurística atual (`temperatura prevista <= 2°C`), (2) modelo novo no limiar padrão `0,5`, (3) modelo novo no limiar ótimo pela matriz de custos (custo de acionar proteção = 1 unidade; dano de geada não protegida = 12 unidades; capacidade máxima de 20% dos talhões por noite), e (4) modelo oráculo. Calcule o retorno líquido com intervalo de 95% via bootstrap (10.000 rodadas) e redija um resumo executivo de meia página.",
    mastery: [
      "Deriva o limiar ótimo de decisão a partir da matriz de custos e explica por que isso exige probabilidades calibradas.",
      "Calcula o teto de ganho de um modelo oráculo antes de investir em complexidade algorítmica adicional.",
      "Simula políticas de decisão sob restrições reais de capacidade e quantifica a incerteza do impacto via bootstrap.",
      "Comunica recomendações técnicas a áreas de negócio usando cenários e premissas auditáveis em vez de métricas isoladas.",
    ],
    selfCheck: [
      {
        question:
          "Um modelo novo reduziu o erro médio quadrático em 15%, mas a capacidade de atendimento da equipe só permite agir sobre os 10 talhões mais críticos por dia, e o ranking dos 10 primeiros não mudou. Qual é o impacto operacional esperado?",
        answer:
          "Praticamente zero. Se a política de decisão depende apenas do topo do ranking e o novo modelo seleciona os mesmos 10 talhões que o modelo anterior, a melhora na métrica global não se converte em ganho real.",
      },
      {
        question:
          "Por que simular um modelo oráculo antes de iniciar um ciclo longo de otimização economiza meses de trabalho?",
        answer:
          "O oráculo mostra o ganho máximo teórico possível sob as restrições atuais de ação e capacidade. Se mesmo acertando 100% das previsões o retorno líquido não cobrir o custo de desenvolvimento e operação, nenhum ajuste de algoritmo salvará o projeto.",
      },
      {
        question:
          "O que dá errado ao aplicar a regra `p * beneficio > custo` diretamente nas saídas brutas de um Gradient Boosting não calibrado?",
        answer:
          "Se as probabilidades estiverem sistematicamente superestimadas ou subestimadas, o limiar derivado pela fórmula do valor esperado dispara alertas demais ou de menos, desperdiçando recursos ou deixando eventos graves passarem sem proteção.",
      },
    ],
  }),

  defineTopic("dt-desenho-de-sistema-de-ml-no-quadro", {
    summary:
      "Como conduzir um desenho completo de sistema preditivo de ponta a ponta em entrevistas e reuniões de arquitetura: tradução de requisitos, formulação de ML, rótulos e vazamentos, features, escolha de modelo, métricas offline/online, serviço e monitoramento.",
    why: "Saber treinar um modelo isolado não basta quando é preciso projetar como ele nasce, recebe dados, responde no prazo e continua confiável meses depois. Um roteiro claro de desenho de sistemas de ML organiza decisões sob restrições reais de latência, escala, custo e qualidade dos dados.",
    subtopics: [
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--clarificar-objetivo-e-restricoes",
        text: "Abertura disciplinada no quadro: transformar um pedido vago em objetivo mensurável, horizonte de previsão, orçamento de latência, frequência de atualização, volume esperado e restrições regulatórias ou operacionais",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--formulacao-do-problema-de-ml",
        text: "Formulação técnica: escolher entre classificação, regressão, ranqueamento, previsão temporal, anomalia ou uplift, definindo exatamente a unidade de previsão, a função de perda e o que constitui uma linha de base não-ML",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--estrategia-de-dados-e-rotulos",
        text: "Estratégia de dados e rótulos: de onde vem o rótulo (explícito, implícito ou atrasado), riscos de viés de seleção ou censura, corte temporal para treino/validação/teste e mitigação de partida a frio (cold start)",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--engenharia-de-features-offline-online",
        text: "Arquitetura de features: separar atributos estáticos, agregações em janela histórica e sinais em tempo real, explicando como evitar vazamento temporal no treino e training-serving skew na inferência",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--selecao-iterativa-de-modelos",
        text: "Progressão de modelos com justificativa: começar por heurística ou modelo linear interpretável, avançar para GBDT ou arquitetura neural sob medida (duas torres em recomendação, encoder em texto, CNN em imagem) apenas onde o ganho justifica o custo",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--metricas-offline-e-online",
        text: "Alinhamento entre métricas offline (PR-AUC, NDCG, WAPE, Brier) e métricas online (experimento A/B, guardrails, taxa de adoção), prevendo como validar o impacto antes da adoção total",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--arquitetura-de-servico-e-gargalos",
        text: "Arquitetura de inferência e gargalos: escolher entre lote, online ou híbrido (geração de candidatos + ranqueamento), prever cache, limites de latência p99 e plano de fallback quando o modelo falha",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--monitoramento-retreino-e-feedback",
        text: "Operação contínua pós-lançamento: logs de features e previsões, alertas de drift e calibração sob rótulos atrasados, controle de feedback loops e cadência de retreino",
      },
      {
        id: "dt-desenho-de-sistema-de-ml-no-quadro--tradeoffs-e-comunicacao-no-quadro",
        text: "Condução em entrevista: gerenciar o tempo em blocos, declarar trade-offs abertamente (complexidade versus latência, precisão versus cobertura), responder mudanças de requisito e evitar pular direto para o algoritmo favorito",
      },
    ],
    tools: [
      "Quadro branco físico ou diagrama Mermaid em texto para desenhar fluxo de treino e fluxo de inferência separados",
      "Roteiro estruturado em 7 blocos (requisitos -> formulação -> dados/rótulos -> features -> modelo -> avaliação -> serviço/monitoramento)",
      "Cronômetro de 45 minutos para simular sessões reais de desenho de sistema",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (princípios de desenho de sistemas de ML)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title:
          "Google: Testing and Debugging in Machine Learning (confiabilidade de ponta a ponta)",
        url: "https://developers.google.com/machine-learning/testing-debugging",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google: Machine Learning Crash Course (formulação e sistemas em produção)",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Simule uma entrevista cronometrada de 45 minutos conduzindo o desenho sozinho primeiro, sem olhar gabaritos. Depois peça à IA que atue como entrevistadora exigente introduzindo restrições novas (atraso de rótulo, queda de orçamento de latência ou partida a frio) para testar a solidez da sua arquitetura.",
      prompt:
        "Atue como entrevistador(a) técnico(a) de ML System Design avaliando meu desenho de sistema preditivo.\n\nProblema escolhido: [ex.: sistema de alerta antecipado de geada e priorização de proteção para 5.000 talhões da Rede Serra Clara].\nMeu desenho em 7 blocos:\n[cole sua proposta cobrindo requisitos, formulação, dados/rótulos, features, modelo, métricas e serviço/monitoramento, sem dados pessoais]\n\nTarefa:\n1. Identificar os dois pontos mais fracos ou vagos do meu desenho (como vazamento oculto, desalinhamento offline/online ou gargalo de latência).\n2. Fazer três perguntas de aprofundamento realistas mudando uma restrição do cenário (ex.: sensores offline por 6 h, novos talhões sem histórico ou mudança de latência).\n3. Avaliar se minha escolha de modelo e de padrão de serviço (lote vs online) é proporcional ao problema.\n\nRegras:\n- Não entregue um desenho pronto substituindo o meu; critique e pressione com perguntas técnicas.\n- Mantenha o foco em ML preditivo clássico/profundo, não em agentes de LLM.",
    },
    challenge:
      "Escolha dois cenários distintos — (1) previsão horária de risco de geada e acionamento preventivo na Rede Serra Clara e (2) recomendação e ranqueamento de alertas técnicos prioritários para agrônomos em campo — e produza para cada um um documento de arquitetura em Markdown com diagrama Mermaid separando fluxo de treino e fluxo de inferência, definição de rótulo e corte temporal, tabela de features offline/online, linha de base e modelo candidato, métricas offline/online, plano de lançamento canário e mitigação de feedback loops.",
    mastery: [
      "Conduz um desenho completo de sistema de ML em 45 minutos sem pular requisitos, dados ou monitoramento.",
      "Separa claramente o fluxo de treino offline do fluxo de inferência online e aponta onde podem surgir vazamentos ou skew.",
      "Alinha função de perda, métrica offline, métrica online e restrições operacionais em uma narrativa coerente.",
      "Adapta a arquitetura sob novas restrições (cold start, rótulos atrasados, limite de latência) explicando os trade-offs.",
    ],
    selfCheck: [
      {
        question:
          "Por que começar uma entrevista de ML System Design propondo imediatamente treinar um Transformer ou XGBoost costuma ser mal avaliado?",
        answer:
          "Porque a escolha do algoritmo depende da formulação do problema, da disponibilidade e qualidade dos rótulos, do volume de dados, do orçamento de latência e do critério de sucesso. Pular para o modelo sem clarificar esses pontos demonstra foco em ferramenta em vez de engenharia de solução.",
      },
      {
        question:
          "Ao projetar um sistema de recomendação ou triagem para 1 milhão de itens com orçamento de 50 ms, por que separar geração de candidatos e ranqueamento resolve o gargalo?",
        answer:
          "Pontuar 1 milhão de itens com um modelo rico de dezenas de features em cada requisição estouraria a latência. Um estágio rápido de geração de candidatos reduz o universo para algumas centenas de itens, e o estágio de ranqueamento aplica o modelo complexo apenas sobre esse subconjunto pequeno.",
      },
      {
        question:
          "O que diferencia uma boa resposta sobre monitoramento em ML System Design de uma resposta genérica?",
        answer:
          "Uma boa resposta liga sinais concretos ao problema específico: distingue métricas imediatas (integridade das entradas, nulos, latência, distribuição de escores) de métricas com rótulo atrasado (calibração, PR-AUC, taxa de falso alerta), define gatilhos objetivos de ação e explica como lidar com feedback loops.",
      },
    ],
  }),

  defineTopic("dt-portfolio-cientifico-reprodutivel", {
    summary:
      "Como construir projetos de portfólio em ciência de dados que realmente convencem revisores técnicos: pergunta clara com restrição real, dados documentados, linha de base honesta, análise profunda de erros, código modular e execução reproduzível.",
    why: "Repositórios cheios de cadernos monolíticos treinados em conjuntos batidos como Titanic ou Iris não demonstram capacidade de trabalhar em problemas reais. Um portfólio enxuto com dois ou três projetos bem formulados, reproduzíveis e acompanhados de análise crítica de falhas comunica maturidade científica e rigor de engenharia em minutos de leitura.",
    subtopics: [
      {
        id: "dt-portfolio-cientifico-reprodutivel--escolha-do-problema-e-dados",
        text: "Seleção de problema com relevância e dados defensáveis: evitar conjuntos triviais e pré-limpos; preferir dados abertos públicos (clima, saúde pública, mobilidade, energia) ou conjuntos sintéticos com gerador transparente e documentado",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--estrutura-de-repositorio-modular",
        text: "Estrutura limpa de repositório: separar código reutilizável em `src/` (pré-processamento, treino, avaliação), testes em `tests/`, cadernos apenas para exploração final em `notebooks/` e configuração em arquivos dedicados",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--reprodutibilidade-em-um-comando",
        text: "Reprodutibilidade verificável: fixar versões de dependências (`pyproject.toml` ou `requirements.txt`), sementes aleatórias, comandos claros para baixar ou gerar dados (`dvc repro` ou script único) e garantir que tudo rode em máquina comum",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--linha-de-base-e-comparacao-honesta",
        text: "Narrativa científica no README: declarar a pergunta de decisão, a métrica ligada ao custo, a divisão temporal ou por grupo usada e a tabela comparando linha de base trivial, modelo linear e modelo final sob as mesmas regras",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--analise-de-erros-e-limites",
        text: "Diferencial técnico raro em portfólios: dedicar uma seção específica à análise de erros por fatia, calibração, casos em que o modelo falha e hipóteses descartadas que não funcionaram",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--model-card-e-decisao-de-negocio",
        text: "Incluir um Model Card enxuto e tradução de impacto: mostrar qual política de decisão o modelo habilita, qual limiar foi escolhido e quando o sistema não deve ser utilizado",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--qualidade-de-codigo-e-testes",
        text: "Sinais de cuidado de engenharia: funções curtas com nomes claros, checagem de estilo, testes `pytest` cobrindo ausência de vazamento e contrato de dados, e zero caminhos locais da sua máquina ou segredos no histórico Git",
      },
      {
        id: "dt-portfolio-cientifico-reprodutivel--apresentacao-curta-em-tres-niveis",
        text: "Leitura em camadas no README: resumo de 5 linhas para quem tem 1 minuto, tabela de resultados e gráficos diagnósticos para quem tem 5 minutos, e instruções completas de reprodução e arquitetura para quem vai inspecionar o código",
      },
    ],
    tools: [
      "Git e GitHub com histórico limpo de commits e `.gitignore` adequado (sem dados brutos pesados nem checkpoints binários)",
      "DVC ou scripts determinísticos de geração/download de dados + MLflow para evidenciar experimentos",
      "pytest e formatador/linter (como Ruff) para manter o repositório auditável",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "DVC Docs: pipelines reproduzíveis e versionamento de projetos de ML",
        url: "https://dvc.org/doc",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MLflow Docs: documentação oficial de rastreamento e empacotamento",
        url: "https://mlflow.org/docs/latest/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Pro Git (pt-BR): histórico limpo, branches e boas práticas de versionamento",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para atuar como revisora técnica lendo apenas o seu `README.md` e a estrutura de pastas do projeto, apontando onde falta evidência de validação ou onde há afirmação sem prova. Nunca peça à IA para inventar resultados ou escrever análises de erro que você não observou rodando o código.",
      prompt:
        "Atue como revisora técnica avaliando um projeto do meu portfólio de ciência de dados em 3 minutos.\n\nÁrvore de diretórios do repositório:\n[cole a lista de arquivos]\nConteúdo do `README.md`:\n[cole o texto, sem dados pessoais]\n\nTarefa:\n1. Dizer se a pergunta de decisão, a estratégia de validação (temporal/grupo) e a linha de base estão claras nos primeiros 30 segundos de leitura.\n2. Apontar qualquer afirmação de resultado sem prova, gráfico ou métrica acompanhada de incerteza.\n3. Listar três melhorias concretas de reprodutibilidade, análise de erros ou modularização que mais elevariam a confiança técnica no projeto.\n\nRegras:\n- Seja direta e baseada apenas no texto fornecido.\n- Não reescreva o README inteiro com linguagem promocional ou superlativos.",
    },
    challenge:
      "Escolha um dos seus projetos completos (como o sistema de alerta de geada da Rede Serra Clara) e refatore-o em um repositório público limpo seguindo a estrutura `src/`, `tests/`, `MODEL_CARD.md`, `pyproject.toml` e `README.md` em três camadas. Garanta que um único comando reproduza dados, linha de base, modelo calibrado, gráfico de erros por fatia e suíte `pytest` em um ambiente virtual virgem criado do zero.",
    mastery: [
      "Organiza projetos de ciência de dados em módulos Python testáveis em vez de depender de um único caderno fora de ordem.",
      "Documenta pergunta, estratégia de validação, linha de base, resultados calibrados e análise de erros em um README conciso.",
      "Garante reprodutibilidade real testando a execução completa em ambiente limpo sem caminhos locais nem arquivos ocultos.",
      "Inclui um Model Card e uma tradução clara de impacto operacional junto ao código.",
    ],
    selfCheck: [
      {
        question:
          "Por que incluir uma seção sobre hipóteses que falharam e fatias onde o modelo ainda erra fortalece um projeto de portfólio em vez de enfraquecê-lo?",
        answer:
          "Porque demonstra pensamento científico real e domínio do diagnóstico. Projetos que reportam apenas uma acurácia alta sem mostrar erros, vazamentos investigados ou limitações parecem exercícios mecânicos e levantam suspeita de avaliação mal feita.",
      },
      {
        question:
          "Qual é o teste definitivo para saber se seu repositório de portfólio é realmente reproduzível?",
        answer:
          "Clonar o repositório em uma pasta vazia, criar um ambiente virtual novo, instalar apenas o que está listado nas dependências versionadas e executar o comando documentado no README. Se falhar por arquivo faltante, caminho absoluto ou ordem oculta de células, ainda não está pronto.",
      },
      {
        question:
          "Por que subir arquivos CSV de centenas de megabytes ou checkpoints de modelo diretamente no Git prejudica o portfólio?",
        answer:
          "Infla permanentemente o histórico do repositório, torna o clone lento e sinaliza falta de prática com versionamento de dados e artefatos. O código deve baixar dados públicos via script verificável, gerar dados sintéticos ou usar ponteiros DVC.",
      },
    ],
  }),

  defineTopic("dt-entrevistas-e-carreira-em-ciencia-de-dados", {
    summary:
      "Como navegar as especializações da ciência de dados (experimentação e produto, ML aplicado, risco e crédito, previsão temporal), preparar-se com método para rodadas de estatística, SQL, ML e estudo de caso e planejar a evolução de júnior a staff.",
    why: "O título 'cientista de dados' cobre papéis muito diferentes entre empresas — de inferência causal em produto a modelos de risco regulados ou previsão de demanda. Entender essas trilhas e o que cada rodada de entrevista realmente avalia evita estudo disperso e orienta decisões de carreira sustentáveis.",
    subtopics: [
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--especializacoes-da-area",
        text: "Mapa real das especializações: Ciência de Produto e Experimentação (A/B, causalidade, métricas), ML Aplicado/Tabular (classificação, recomendação, MLOps), Risco e Crédito (calibração, equidade, governança) e Previsão/Séries Temporais (demanda, estoque, logística)",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--rodada-de-estatistica-e-causalidade",
        text: "Rodadas de probabilidade, estatística e experimentação: dominar Bayes condicional, poder, erro tipo I/II, SRM, viés de seleção, confundimento e interpretação clara de intervalos de confiança sem decorar fórmulas soltas",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--rodada-de-sql-e-python",
        text: "Rodadas práticas de SQL e Python de modelagem: funções de janela para atributos passados sem vazamento, joins com cuidado de grão, agregações condicionais e manipulação limpa de estruturas e métricas em Python",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--rodada-de-ml-teorico-e-pratico",
        text: "Rodadas de Machine Learning: explicar dilema viés-variância, regularização, diferenças entre bagging e boosting, métricas sob desbalanceamento, calibração e diagnóstico de vazamento conectando sempre matemática a decisões práticas",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--estudo-de-caso-de-negocio",
        text: "Estudos de caso abertos e desafios práticos (take-home): clarificar o problema antes de modelar, propor hipótese e linha de base, explicitar premissas, controlar o escopo no prazo e encerrar com recomendação concreta",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--comunicacao-de-projetos-passados",
        text: "Defender projetos próprios em profundidade: preparar-se para perguntas difíceis sobre por que você escolheu aquela métrica, qual alternativa descartou, o que deu errado na primeira versão e o que faria diferente com mais tempo",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--evolucao-junior-pleno-senior-staff",
        text: "Progressão de senioridade: júnior executa análises e pipelines bem definidos com rigor; pleno conduz problemas ponta a ponta do dado à avaliação; sênior enquadra problemas ambíguos e evita armadilhas caras; staff define padrões técnicos e alavanca múltiplas equipes",
      },
      {
        id: "dt-entrevistas-e-carreira-em-ciencia-de-dados--estudo-continuo-com-criterio",
        text: "Rotina sustentável de estudo contínuo: equilibrar fundamentos duradouros (estatística, causalidade, validação e engenharia de software) com leitura seletiva de documentação oficial, evitando correr atrás de toda novidade passageira",
      },
    ],
    tools: [
      "Banco pessoal de questões revisadas (estatística, SQL de modelagem, ML e estudos de caso) com registro dos próprios erros",
      "Simulações cronometradas em voz alta com colegas ou em caderno estruturado",
      "Matriz pessoal de lacunas comparando seu domínio atual com a especialização escolhida",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP): revisão de fundamentos",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Stanford CS229: notas oficiais de Machine Learning para revisão teórica",
        url: "https://cs229.stanford.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: Rules of Machine Learning (critério prático para estudos de caso)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para conduzir simulados de entrevista por rodada específica (estatística, SQL de modelagem ou estudo de caso) com cobrança de follow-ups difíceis. Responda sempre do zero antes de pedir avaliação e registre em um caderno de erros os conceitos em que você hesitou.",
      prompt:
        "Conduza um simulado técnico de entrevista para a trilha de [Ciência de Produto / ML Aplicado / Risco e Crédito / Séries Temporais], nível [júnior ou pleno].\n\nFormato da sessão:\n1. Faça uma pergunta por vez (total de 5 perguntas: 1 de probabilidade/estatística, 1 de SQL de tabela de treino, 1 de validação/vazamento, 1 de algoritmo/calibração e 1 mini estudo de caso).\n2. Espere minha resposta completa antes de avaliar ou passar para a próxima.\n3. Após cada resposta, faça uma pergunta de aprofundamento (follow-up) testando se eu domino o mecanismo por trás da resposta.\n4. Ao final das 5 perguntas, entregue uma tabela com: tema | o que acertei | lacuna observada | o que revisar com prioridade.\n\nRegras:\n- Não dê dicas antes da minha tentativa.\n- Seja rigorosa com erros conceituais de vazamento, causalidade ou interpretação de métricas.",
    },
    challenge:
      "Escolha uma das quatro especializações da área e monte seu plano prático de preparo de 4 semanas em um arquivo Markdown: mapeie seus 5 pontos mais fracos frente ao roteiro da área, escreva respostas próprias (sem consultar) para um mini simulado com 1 questão de Bayes/poder, 1 consulta SQL de janela sem vazamento sobre a Rede Serra Clara, 1 diagnóstico de vazamento/calibração e 1 estudo de caso de 20 minutos. Depois revise suas respostas contra as fontes oficiais e registre cada correção.",
    mastery: [
      "Diferencia as principais especializações da ciência de dados e alinha seu portfólio e preparo à trilha escolhida.",
      "Responde com clareza a perguntas fundamentais de estatística, SQL de modelagem, validação e algoritmos, sustentando follow-ups.",
      "Estrutura estudos de caso abertos começando pela decisão de negócio, hipótese, linha de base e validação honesta.",
      "Explica decisões técnicas, erros e aprendizados de seus próprios projetos com precisão e sem jargão vazio.",
    ],
    selfCheck: [
      {
        question:
          "Ao receber um desafio prático (take-home) com prazo curto, por que entregar uma linha de base sólida, validação temporal limpa e análise de erros costuma valer mais do que testar dez arquiteturas complexas?",
        answer:
          "Avaliadores observam como você enquadra o problema, protege contra vazamento, justifica a métrica e interpreta falhas. Um modelo simples bem validado e explicado demonstra maturidade operacional; dez modelos empilhados sem critério ou com vazamento sinalizam risco em produção.",
      },
      {
        question:
          "Qual é a diferença central entre o perfil de ciência de dados focado em produto/experimentação e o perfil focado em ML aplicado?",
        answer:
          "Ciência de produto e experimentação concentra-se em métricas, desenho de testes A/B, redução de variância e inferência causal para orientar decisões de produto. ML aplicado concentra-se em engenharia de features, modelos preditivos, calibração, empacotamento, latência e monitoramento contínuo em produção.",
      },
      {
        question:
          "Como reagir em uma entrevista técnica quando você não lembra uma fórmula exata ou nunca usou uma biblioteca específica?",
        answer:
          "Declare com transparência o que não sabe, raciocine em voz alta a partir dos primeiros princípios que você domina (por exemplo, derivar a intuição da perda ou do teste estatístico) e explique como validaria a resposta na documentação oficial. Inventar termos ou fingir domínio quebra a confiança imediatamente.",
      },
    ],
  }),
];
