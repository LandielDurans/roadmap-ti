import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "dt-cv-especialidade-clara",
    group: "curriculo",
    text: "Currículo em uma ou duas páginas indicando o foco principal (Modelagem Preditiva, Experimentação/Causalidade, Séries Temporais ou MLOps) alinhado às vagas escolhidas.",
    why: "O título Ciência de Dados cobre rotinas muito diferentes; explicitar o foco evita triagem desalinhada.",
  },
  {
    id: "dt-cv-ganho-sobre-baseline",
    group: "curriculo",
    text: "Cada projeto ou entrega descreve a métrica comparada contra uma linha de base clara (ex.: redução de WAPE sobre ingênuo sazonal ou ganho de PR-AUC e Brier score após calibração).",
    why: "Reportar uma métrica solta sem referência de partida não prova que o modelo realmente superou uma regra simples.",
  },
  {
    id: "dt-cv-decisao-de-negocio",
    group: "curriculo",
    text: "Resultados traduzidos para a decisão operacional ou política de limiar suportada pelo modelo, sem inflar números nem inventar impacto não medido.",
    why: "Avaliadores verificam se você conecta métricas técnicas à decisão concreta que o modelo orienta.",
  },
  {
    id: "dt-cv-pilha-organizada",
    group: "curriculo",
    text: "Ferramentas agrupadas por papel (SQL e dados, estatística e inferência, ML/DL, MLOps e testes) em vez de uma lista longa e desordenada de bibliotecas.",
    why: "Mostra domínio estruturado do ciclo de modelagem e evita passar a impressão de lista genérica de palavras-chave.",
  },
  {
    id: "dt-cv-projetos-separados",
    group: "curriculo",
    text: "Projetos autorais e campanhas de estudo em seção própria, claramente distintos de experiência profissional em empresa.",
    why: "Transparência constrói confiança na entrevista técnica; projetos bem documentados valem muito quando apresentados com clareza.",
  },

  // --- LinkedIn ---
  {
    id: "dt-in-titulo-concreto",
    group: "linkedin",
    text: "Título objetivo destacando especialidade e pilha central, como “Ciência de Dados | Python, SQL, Estatística, Machine Learning e Experimentação”, com cidade e modalidade atualizadas.",
    why: "Recrutadores filtram por termos específicos de competência antes de abrir o perfil completo.",
  },
  {
    id: "dt-in-resumo-trajetoria",
    group: "linkedin",
    text: "Seção Sobre em até seis linhas resumindo o tipo de problema que você modela, os métodos que domina, os projetos publicados e a área em que busca atuar.",
    why: "Facilita a leitura rápida para quem vem de análise, engenharia, pesquisa acadêmica ou transição de carreira.",
  },
  {
    id: "dt-in-campanha-destaque",
    group: "linkedin",
    text: "Projeto ponta a ponta fixado em Destaque com gráfico diagnóstico limpo (ex.: curva de calibração, backtesting ou análise por fatia) e link direto para o repositório.",
    why: "Evidência visual de rigor metodológico chama mais atenção do que capturas genéricas de cadernos.",
  },
  {
    id: "dt-in-notas-tecnicas",
    group: "linkedin",
    text: "Três publicações curtas explicando armadilhas reais resolvidas nos seus estudos (ex.: vazamento temporal em SQL, escolha de limiar por custo ou checagem de SRM em A/B), sem dados pessoais.",
    why: "Demonstra capacidade de comunicar incerteza e decisões estatísticas com clareza para públicos técnicos e de negócio.",
  },

  // --- GitHub ---
  {
    id: "dt-gh-tres-repos-fixados",
    group: "github",
    text: "Três repositórios fixados cobrindo frentes complementares: modelagem tabular calibrada com análise de erros, séries temporais ou causalidade, e serviço preditivo com testes e monitoramento.",
    why: "Quem avalia abre poucos repositórios; fixar os melhores evita que julgue cadernos de rascunho.",
  },
  {
    id: "dt-gh-codigo-modular",
    group: "github",
    text: "Lógica de pré-processamento, treino e avaliação organizada em módulos `.py` com sementes fixas e dependências pinadas, deixando cadernos apenas para exploração e relatório final.",
    why: "Cadernos soltos cheios de células fora de ordem dificultam reprodução e sinalizam pouca disciplina de engenharia.",
  },
  {
    id: "dt-gh-readme-com-erro",
    group: "github",
    text: "README apresentando pergunta de negócio, esquema da divisão de dados, tabela de comparação com linha de base, seção de análise de erros e comando único para reproduzir tudo localmente.",
    why: "Documentar onde o modelo ainda erra e como reproduzir os números comprova maturidade científica.",
  },
  {
    id: "dt-gh-testes-e-model-card",
    group: "github",
    text: "Suíte `pytest` cobrindo contrato de features, ausência de vazamento e invariância básica, acompanhada de um Model Card resumindo limites de uso e desempenho por fatia.",
    why: "Mostra que você trata modelos como software auditável, pronto para operar com segurança.",
  },
  {
    id: "dt-gh-zero-dados-sensiveis",
    group: "github",
    text: "Histórico do Git conferido sem credenciais, sem arquivos `.env` e sem dados pessoais reais, usando apenas bases públicas documentadas ou geradores sintéticos versionados.",
    why: "Vazamento de chave ou dado pessoal no histórico do Git pode desclassificar a candidatura imediatamente.",
  },

  // --- Candidatura ---
  {
    id: "dt-ap-mapa-vagas",
    group: "candidatura",
    text: "Dez vagas reais lidas e agrupadas por perfil (produto/experimentação, ML tabular, risco, previsão ou MLOps) para calibrar o estudo final ao que as equipes cobram.",
    why: "Permite focar nas habilidades centrais do nicho escolhido em vez de tentar decorar todas as áreas ao mesmo tempo.",
  },
  {
    id: "dt-ap-sql-modelagem-ao-vivo",
    group: "candidatura",
    text: "Prática cronometrada semanal de SQL voltado a tabelas de treino: agregações com janelas passadas, anti-joins, deduplicação e controle estrito de data de corte.",
    why: "A rodada de SQL ao vivo é etapa eliminatória frequente para verificar se você monta dados de treino sem vazar o futuro.",
  },
  {
    id: "dt-ap-estatistica-e-probabilidade",
    group: "candidatura",
    text: "Simulação semanal de perguntas de probabilidade condicional (Bayes), poder estatístico, leitura de intervalos de confiança e armadilhas de testes A/B em voz alta.",
    why: "Entrevistas técnicas testam se você raciocina sobre incerteza sem recitar fórmulas decoradas.",
  },
  {
    id: "dt-ap-estudo-caso-quadro",
    group: "candidatura",
    text: "Três sessões cronometradas de ML System Design no quadro cobrindo formulação do alvo, unidade de previsão, coleta de rótulo atrasado, métricas offline/online e plano de monitoramento.",
    why: "O entrevistador avalia a estrutura do seu raciocínio e os trade-offs explícitos antes de qualquer nome de algoritmo.",
  },
  {
    id: "dt-ap-perguntas-time",
    group: "candidatura",
    text: "Quatro perguntas prontas para a equipe: como os rótulos chegam da produção, como monitoram drift após o deploy, como decidem entre regra e modelo e qual é o fluxo com engenharia de dados.",
    why: "Ajuda a avaliar a maturidade real da vaga e demonstra vivência prática do ciclo completo de ML.",
  },
  {
    id: "dt-ap-diario-entrevistas",
    group: "candidatura",
    text: "Caderno de registro das entrevistas com as perguntas que geraram dúvida, revisado semanalmente para virar novos exercícios e simulações.",
    why: "Transforma cada processo seletivo em diagnóstico mensurável em vez de repetição dos mesmos deslizes.",
  },
];
