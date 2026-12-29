import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "ed-cv-cargo-alvo",
    group: "curriculo",
    text: "Currículo em uma ou duas páginas com o cargo-alvo explícito no topo (Engenharia de Dados, Analytics Engineering ou Plataforma de Dados), alinhado ao vocabulário das vagas.",
    why: "A triagem decide em segundos se o perfil combina com a vaga; títulos genéricos de TI dificultam o encaixe.",
  },
  {
    id: "ed-cv-resultados-medidos",
    group: "curriculo",
    text: "Cada projeto ou experiência descrito com volume, tecnologia e resultado medido por você (ex.: tempo de consulta antes e depois da poda de partição ou tamanho reduzido de CSV para Parquet).",
    why: "Números medidos no seu laboratório ou trabalho geram conversa técnica concreta na entrevista.",
  },
  {
    id: "ed-cv-stack-por-camada",
    group: "curriculo",
    text: "Habilidades agrupadas por camada do pipeline (ingestão, armazenamento, transformação, orquestração, qualidade) em vez de uma lista solta de siglas.",
    why: "Mostra que você entende onde cada ferramenta entra na arquitetura e evita parecer coleção de palavras-chave.",
  },
  {
    id: "ed-cv-projetos-separados",
    group: "curriculo",
    text: "Projetos autorais e laboratórios listados em seção própria, claramente separados de experiência profissional em empresa.",
    why: "Projetos reproduzíveis comprovam prática para vagas de entrada; disfarçá-los de emprego quebra a confiança na entrevista.",
  },
  {
    id: "ed-cv-certificacoes-claras",
    group: "curriculo",
    text: "Certificações listadas com nome oficial, ano e link de verificação (ou data agendada se estiver em preparação).",
    why: "Quem contrata confere credenciais; colocar certificação sem data passa impressão de plano vago.",
  },

  // --- LinkedIn ---
  {
    id: "ed-in-titulo-objetivo",
    group: "linkedin",
    text: "Título profissional com foco concreto, como “Engenharia de Dados | Python, SQL, dbt, Airflow e Lakehouse”, além de cidade e modalidade preenchidas.",
    why: "O título é o principal campo indexado nas buscas de recrutamento antes de qualquer clique no perfil.",
  },
  {
    id: "ed-in-sobre-enxuto",
    group: "linkedin",
    text: "Seção Sobre em até seis linhas contando sua trajetória, quais problemas de dados resolve hoje, qual projeto comprova e que tipo de equipe procura.",
    why: "Quem faz transição de análise, desenvolvimento ou outra área precisa apresentar o fio condutor com clareza.",
  },
  {
    id: "ed-in-projeto-fixado",
    group: "linkedin",
    text: "Projeto ponta a ponta fixado em Destaque com diagrama limpo das camadas (bronze, prata e ouro) e link direto para o repositório reproduzível.",
    why: "Dá evidência visual e técnica imediata de que você constrói pipelines completos, não só consultas isoladas.",
  },
  {
    id: "ed-in-notas-tecnicas",
    group: "linkedin",
    text: "Três publicações curtas documentando problemas reais resolvidos no laboratório (ex.: cura de skew no Spark, idempotência em backfill ou poda de partição), sem dados sensíveis.",
    why: "Demonstra método de diagnóstico e comunicação clara, habilidades muito avaliadas em entrevistas técnicas.",
  },

  // --- GitHub ---
  {
    id: "ed-gh-tres-repos-fixados",
    group: "github",
    text: "Três repositórios fixados cobrindo frentes complementares: ingestão e reconciliação, modelagem em dbt com testes e plataforma ponta a ponta com orquestração.",
    why: "Avaliadores costumam abrir poucos repositórios; fixar os melhores evita que julguem um exercício inacabado.",
  },
  {
    id: "ed-gh-readme-reproduzivel",
    group: "github",
    text: "README com diagrama de arquitetura, um comando para subir o ambiente (`docker compose up` ou equivalente), dados sintéticos inclusos e comando de verificação final.",
    why: "Um pipeline que outra pessoa consegue rodar em minutos prova engenharia de verdade.",
  },
  {
    id: "ed-gh-zero-segredos",
    group: "github",
    text: "Histórico do Git revisado para garantir ausência de chaves de nuvem, senhas, arquivos `.env` e dados reais de pessoas, usando apenas `.env.example` e dados sintéticos.",
    why: "Apagar um segredo no commit seguinte não o remove do histórico; vazamento em portfólio desclassifica rápido.",
  },
  {
    id: "ed-gh-testes-e-lint-ci",
    group: "github",
    text: "Workflow de CI rodando `pytest`, testes de modelo (dbt ou SQL) e linter (`ruff` / `sqlfluff`) a cada pull request, com status verde visível.",
    why: "Prova que você trata código de dados com o mesmo rigor de engenharia de software.",
  },
  {
    id: "ed-gh-adr-decisoes",
    group: "github",
    text: "Pelo menos um documento de decisão arquitetural (ADR) em `docs/adr/` explicando por que escolheu determinado formato, motor ou estratégia de particionamento.",
    why: "Mostra maturidade de trade-off: saber por que descartou uma ferramenta é tão importante quanto saber usá-la.",
  },

  // --- Candidatura ---
  {
    id: "ed-ap-mapa-vagas",
    group: "candidatura",
    text: "Dez vagas reais lidas e tabuladas por requisitos recorrentes (SQL, Python, nuvem, dbt, Spark, streaming) para guiar os últimos ajustes de estudo.",
    why: "Evita dispersar energia em ferramentas raras enquanto deixa lacunas no que o mercado alvo cobra.",
  },
  {
    id: "ed-ap-sql-ao-vivo",
    group: "candidatura",
    text: "Prática semanal de SQL analítico cronometrado sem copiar resposta pronta: CTEs, `ROW_NUMBER()`, `LAG()`, anti-joins, mudança de grão e reconciliação de totais.",
    why: "A rodada técnica de SQL ao vivo é filtro recorrente em vagas de todos os níveis em dados.",
  },
  {
    id: "ed-ap-python-dados-ao-vivo",
    group: "candidatura",
    text: "Exercícios de Python focado em dados cronometrados: ler arquivos em fluxo com geradores, tratar nulos e datas em UTC, deduplicar e escrever testes unitários.",
    why: "Entrevistas de Engenharia de Dados cobram manipulação limpa de estruturas e arquivos, não apenas algoritmos abstratos.",
  },
  {
    id: "ed-ap-modelagem-no-quadro",
    group: "candidatura",
    text: "Três simulações de modelagem dimensional e desenho de pipeline no quadro em voz alta: declarar grão, escolher fatos, dimensões SCD, estratégia de carga e plano de falha.",
    why: "O entrevistador avalia as perguntas que você faz antes de desenhar caixas e como justifica trade-offs.",
  },
  {
    id: "ed-ap-perguntas-empresa",
    group: "candidatura",
    text: "Quatro perguntas preparadas para o time: como detectam dado atrasado, como lidam com quebra de esquema da origem, como testam mudanças em SQL e quem responde aos incidentes.",
    why: "Revela a maturidade real da plataforma onde você vai trabalhar e mostra domínio operacional.",
  },
  {
    id: "ed-ap-diario-entrevistas",
    group: "candidatura",
    text: "Registro organizado de candidaturas, etapas e perguntas em que travou, revisado toda semana para virar prática direcionada.",
    why: "Transforma cada processo seletivo em diagnóstico objetivo em vez de tentativa e erro.",
  },
];
