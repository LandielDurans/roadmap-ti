// Domínios que a área acrescenta à política de links (ADR 0007). Um por linha, com justificativa.
export const DOMAINS: readonly string[] = [
  "pydantic.dev", // Documentação oficial do Pydantic: validação e configuração (docs.pydantic.dev, já liberado, redireciona para cá).
  "python-httpx.org", // Documentação oficial do HTTPX: prazo, transporte de teste e cliente assíncrono.
  "jsonlines.org", // Definição do formato JSON Lines.
  "psycopg.org", // Documentação oficial do driver Psycopg para PostgreSQL.
  "docs.celeryq.dev", // Documentação oficial do Celery: tarefa idempotente, repetição e confirmação.
  "docs.temporal.io", // Documentação oficial do Temporal: execução durável.
  "docs.dbos.dev", // Documentação oficial do DBOS: execução durável sobre PostgreSQL.
  "builder.aws.com", // AWS Builder Center: endereço atual dos artigos da Builders' Library sobre repetição, fila e descarte de carga.
  "aistudio.google.com", // Documentação oficial da API do Gemini (ai.google.dev, já liberado, redireciona para cá).
  "finops.org", // FinOps Foundation: medida de custo de IA por resultado.
  "docs.locust.io", // Documentação oficial do Locust: carga descrita em Python.
  "docs.livekit.io", // Documentação oficial do LiveKit Agents: turno e interrupção em voz.
  "w3c.github.io", // Rascunho de trabalho do W3C para WebRTC.
  "inspect.aisi.org.uk", // Documentação oficial do Inspect, do AI Security Institute do Reino Unido.
  "promptfoo.dev", // Documentação oficial do Promptfoo: asserções e integração com CI.
  "mlflow.org", // Documentação oficial do MLflow: avaliação e acompanhamento.
  "evidentlyai.com", // Documentação oficial do Evidently: mudança de distribuição.
  "labelstud.io", // Documentação oficial do Label Studio: anotação em dupla.
  "dvc.org", // Documentação oficial do DVC: versão de conjunto de dados.
  "a2a-protocol.org", // Especificação oficial do protocolo A2A.
  "gvisor.dev", // Documentação oficial do gVisor: isolamento de contêiner.
  "spiffe.io", // Especificação SPIFFE: identidade de carga de trabalho.
  "presidio.dataprivacystack.org", // Documentação oficial do Presidio: detecção de dado pessoal.
  "openfeature.dev", // Especificação OpenFeature: ligar e desligar por configuração.
  "argo-rollouts.readthedocs.io", // Documentação oficial do Argo Rollouts: publicação gradual.
  "docs.sglang.io", // Documentação oficial do SGLang: servidor de inferência.
  "kserve.github.io", // Documentação oficial do KServe: modelo em Kubernetes.
  "gateway-api-inference-extension.sigs.k8s.io", // Projeto do Kubernetes: roteamento de inferência.
  "c4model.com", // Site do autor do modelo C4 de diagramas.
  "adr.github.io", // Referência do registro de decisão de arquitetura.
  "research.google", // Publicações do Google Research: rubrica de prontidão para produção.
  "papers.nips.cc", // Anais oficiais da conferência NeurIPS.
  "microsoft.com", // Página oficial das diretrizes de interação entre pessoas e IA (HAX). Se preferir estreitar: www.microsoft.com.
  "ai-act-service-desk.ec.europa.eu", // Central oficial da Comissão Europeia com o texto do AI Act por artigo.
  "camara.leg.br", // Câmara dos Deputados: tramitação do projeto de lei de IA e texto atualizado da LGPD.
  "openai.com", // Documentação oficial da OpenAI.
  "opentelemetry.io", // Projeto OpenTelemetry: rastros e convenções semânticas.
  "langfuse.com", // Documentação oficial do Langfuse.
  "docs.vllm.ai", // Documentação oficial do vLLM.
  "sre.google", // Livros de SRE do Google, abertos.
  "arxiv.org", // Artigos citados como fonte primária.
];
