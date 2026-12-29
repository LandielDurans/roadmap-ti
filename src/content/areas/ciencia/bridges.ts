import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "dt-sql-para-tabelas-de-treino",
    to: "bd-janelas-vizinhas",
    kind: "aprofunda",
    why: "Aprofunda funções de janela em SQL para calcular agregações passadas e recortes linha a linha sem vazar eventos futuros.",
  },
  {
    from: "dt-sql-para-tabelas-de-treino",
    to: "ed-pipelines-para-ml-e-feature-stores",
    kind: "aprofunda",
    why: "Mostra como a engenharia de dados escala junções point-in-time e feature stores compartilhadas para múltiplos modelos.",
  },
  {
    from: "dt-pandas-e-polars-para-modelagem",
    to: "ed-processamento-em-maquina-unica",
    kind: "aprofunda",
    why: "Aprofunda o uso de DuckDB e Polars para processar volumes grandes em máquina única antes de recorrer a um cluster.",
  },
  {
    from: "dt-visualizacao-diagnostica-de-modelos",
    to: "an-grafico-que-se-le-sozinho",
    kind: "prepara",
    why: "Ajuda a transformar gráficos técnicos de diagnóstico de modelos em figuras legíveis para audiências de negócio.",
  },
  {
    from: "dt-testes-de-hipotese-e-poder",
    to: "an-diferenca-ou-sorte",
    kind: "prepara",
    why: "Conecta a intuição visual de permutação e valor-p de Análise aos testes formais, poder estatístico e controle de múltiplas comparações.",
  },
  {
    from: "dt-agrupamento-kmeans-e-hierarquico",
    to: "an-segmentar-sem-rotular",
    kind: "prepara",
    why: "Retoma a leitura prática de segmentações descritivas antes de avaliar silhueta, escalonamento e estabilidade de clusters.",
  },
  {
    from: "dt-anatomia-e-decomposicao-temporal",
    to: "an-tendencia-e-estacao",
    kind: "prepara",
    why: "Expande a leitura descritiva de tendência e sazonalidade em planilhas para decomposição STL e autocorrelação formal.",
  },
  {
    from: "dt-pytorch-tensores-e-laco-de-treino",
    to: "ia-pytorch-e-autograd",
    kind: "aprofunda",
    why: "Conecta o laço de treino sob medida em PyTorch ao aprofundamento de autograd e construção de modelos generativos em IA.",
  },
  {
    from: "dt-transformers-para-classificacao-e-ajuste",
    to: "ia-como-llms-funcionam",
    kind: "aprofunda",
    why: "Conecta o uso supervisionado de encoders pré-treinados à arquitetura de atenção e geração de modelos de linguagem grandes.",
  },
  {
    from: "dt-experimentos-ab-rigor-estatistico",
    to: "an-espiar-antes-da-hora",
    kind: "prepara",
    why: "Retoma os erros clássicos de experimentação em produto antes de avançar para detecção de SRM e testes sequenciais sempre válidos.",
  },
  {
    from: "dt-grafos-causais-e-confundimento",
    to: "an-causa-sem-pressa",
    kind: "prepara",
    why: "Parte da distinção inicial entre correlação e causa em Análise para formalizar DAGs, colisores e critério backdoor.",
  },
  {
    from: "dt-diferencas-em-diferencas-e-controle-sintetico",
    to: "an-quando-nao-da-para-sortear",
    kind: "prepara",
    why: "Parte da intuição de grupos de comparação sem sorteio para formalizar tendências paralelas, regressão descontínua e controle sintético.",
  },
  {
    from: "dt-empacotamento-e-servir-modelos",
    to: "ae-servico-http-em-python",
    kind: "aprofunda",
    why: "Mostra como robustecer serviços HTTP em Python com validação de entrada, contratos de erro e operação confiável em produção.",
  },
  {
    from: "dt-drift-e-monitoramento-de-modelos",
    to: "ed-observabilidade-de-dados",
    kind: "aprofunda",
    why: "Conecta o monitoramento de drift do modelo à observabilidade de frescor, volume e quebra de esquema na plataforma de dados.",
  },
  {
    from: "dt-governanca-privacidade-e-model-cards",
    to: "ed-privacidade-lgpd-e-anonimizacao",
    kind: "aprofunda",
    why: "Conecta a documentação e auditoria de modelos às práticas de minimização, pseudonimização e exclusão na camada de dados.",
  },
  {
    from: "dt-desenho-de-sistema-de-ml-no-quadro",
    to: "ae-desenho-de-sistema-no-quadro",
    kind: "aprofunda",
    why: "Contrasta o desenho de sistemas preditivos clássicos com o desenho de sistemas baseados em modelos de linguagem e agentes.",
  },
];
