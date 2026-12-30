import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "ed-terminal-e-arquivos-de-dados",
    to: "lx-sed-awk-e-jq",
    kind: "aprofunda",
    why: "Quando a inspeção rápida de arquivos no terminal precisa virar limpeza ou extração complexa, lá você domina `sed`, `awk` e `jq` a fundo.",
  },
  {
    from: "ed-sql-analitico-agregacoes",
    to: "bd-juntar-tabelas",
    kind: "prepara",
    why: "Se a previsão de quantas linhas voltam em um `JOIN` ainda gera dúvida, comece pela base de junções em Banco de dados.",
  },
  {
    from: "ed-sql-ctes-e-janelas",
    to: "bd-janelas-vizinhas",
    kind: "aprofunda",
    why: "Aqui você usa janelas para deduplicar cargas; lá você pratica séries, empates e recortes linha a linha no PostgreSQL.",
  },
  {
    from: "ed-ingestao-de-apis-rest",
    to: "dv-conversar-com-api",
    kind: "aprofunda",
    why: "Os mesmos princípios de paginação, limite de taxa e retentativa vistos do ângulo de automação operacional de serviços.",
  },
  {
    from: "ed-ingestao-de-bancos-relacionais",
    to: "bd-replica-por-fluxo",
    kind: "aprofunda",
    why: "Para extrair sem derrubar a produção, ajuda entender por dentro como a réplica recebe o registro do líder e por que pode atrasar.",
  },
  {
    from: "ed-cdc-captura-de-mudancas",
    to: "bd-replicacao-logica",
    kind: "aprofunda",
    why: "O Debezium lê o log do banco; em Banco de dados você vê como a replicação lógica e os slots funcionam dentro do PostgreSQL.",
  },
  {
    from: "ed-oltp-versus-olap",
    to: "bd-dependencia-e-forma-normal",
    kind: "prepara",
    why: "Antes de desnormalizar para análise, vale entender por que o banco da aplicação foi normalizado para proteger escrita.",
  },
  {
    from: "ed-historico-em-dimensoes-scd",
    to: "bd-valor-com-prazo",
    kind: "aprofunda",
    why: "O mesmo desafio de guardar o valor que valia em cada data, visto do lado de quem projeta tabelas transacionais.",
  },
  {
    from: "ed-camada-semantica-e-metricas",
    to: "an-ficha-do-indicador",
    kind: "prepara",
    why: "A camada semântica garante uma conta só; em Análise de dados você aprende a definir nome, dono e o que o indicador não mede.",
  },
  {
    from: "ed-empacotamento-de-jobs-em-conteiner",
    to: "dv-imagem-enxuta",
    kind: "aprofunda",
    why: "Quando o contêiner do pipeline fica pesado e demora para subir, lá estão camadas, build em estágios e o que deixar de fora.",
  },
  {
    from: "ed-otimizacao-de-consultas-analiticas",
    to: "bd-ler-um-plano",
    kind: "aprofunda",
    why: "Ler planos analíticos fica ainda mais claro quando você conhece a fundo como um motor relacional estima custos e executa junções.",
  },
  {
    from: "ed-kafka-para-engenharia-de-dados",
    to: "be-mensageria-kafka-e-rabbitmq",
    kind: "aprofunda",
    why: "Aqui o foco é levar eventos para o Lakehouse; em Back-end você vê o lado de quem produz e consome mensagens entre serviços.",
  },
  {
    from: "ed-observabilidade-de-dados",
    to: "dv-alerta-que-acorda",
    kind: "aprofunda",
    why: "O mesmo cuidado contra fadiga de alerta aplicado a metas e janelas de consumo de erro em sistemas em produção.",
  },
  {
    from: "ed-incidentes-de-dados-e-sla",
    to: "dv-analise-sem-culpa",
    kind: "aprofunda",
    why: "Para que o pós-incidente de um pipeline atrasado gere conserto real em vez de caça a culpados, veja o método completo de análise.",
  },
  {
    from: "ed-privacidade-lgpd-e-anonimizacao",
    to: "an-grupo-pequeno",
    kind: "aprofunda",
    why: "Além de mascarar e apagar no Lakehouse, quem publica tabelas agregadas precisa evitar reidentificação em grupos pequenos.",
  },
  {
    from: "ed-finops-em-engenharia-de-dados",
    to: "dv-conta-com-dono",
    kind: "aprofunda",
    why: "A lógica de atribuir gasto por equipe e unidade atendida aplicada à infraestrutura inteira da empresa.",
  },
  {
    from: "ed-infraestrutura-de-dados-como-codigo",
    to: "dv-estado-e-trava",
    kind: "aprofunda",
    why: "Quando mais de uma pessoa provisiona buckets e bancos no mesmo repositório, o estado compartilhado e a trava evitam sobrescritas.",
  },
  {
    from: "ed-dados-nao-estruturados-para-ia",
    to: "ae-ingestao-todo-dia",
    kind: "aprofunda",
    why: "Depois que o pipeline entrega documentos limpos e versionados, Engenharia de IA cuida da indexação contínua e da busca para o modelo.",
  },
  {
    from: "ed-pipelines-para-ml-e-feature-stores",
    to: "dt-vazamento-de-dados",
    kind: "aprofunda",
    why: "Mostra pelo lado da modelagem como auditar vazamento temporal, de alvo e de estatísticas quando os dados chegam da feature store.",
  },
  {
    from: "ed-observabilidade-de-dados",
    to: "dt-drift-e-monitoramento-de-modelos",
    kind: "aprofunda",
    why: "Estende o monitoramento de tabelas e esquemas para data drift, concept drift, degradação de calibração e gatilhos de retreino.",
  },
];
