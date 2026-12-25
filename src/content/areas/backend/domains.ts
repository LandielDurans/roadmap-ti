// Domínios que a área acrescenta à política de links (ADR 0007). Um por linha, com justificativa.
export const DOMAINS: readonly string[] = [
  "dev.java", // Site oficial da Oracle para aprender Java.
  "docs.oracle.com", // Documentação oficial do Java SE (API e guias).
  "openjdk.org", // Projeto oficial OpenJDK (JEPs).
  "adoptium.net", // Distribuição oficial Eclipse Temurin.
  "maven.apache.org", // Documentação oficial do Maven.
  "gradle.org", // Documentação oficial do Gradle.
  "junit.org", // Documentação oficial do JUnit.
  "assertj.github.io", // Documentação oficial do AssertJ.
  "site.mockito.org", // Site oficial do Mockito.
  "testcontainers.com", // Site oficial do Testcontainers (guias).
  "spring.io", // Documentação oficial do Spring.
  "springdoc.org", // Documentação oficial do springdoc-openapi (OpenAPI no Spring Boot).
  "jakarta.ee", // Especificações oficiais Jakarta EE.
  "jdbc.postgresql.org", // Driver oficial do PostgreSQL.
  "documentation.red-gate.com", // Documentação oficial do Flyway (Redgate).
  "docs.liquibase.com", // Documentação oficial do Liquibase.
  "redis.io", // Documentação oficial do Redis.
  "mongodb.com", // Documentação oficial do MongoDB.
  "kafka.apache.org", // Documentação oficial do Kafka.
  "rabbitmq.com", // Documentação oficial do RabbitMQ.
  "resilience4j.readme.io", // Documentação oficial do Resilience4j.
  "projectreactor.io", // Documentação oficial do Reactor.
  "graphql.org", // Especificação e guia oficiais do GraphQL.
  "grpc.io", // Documentação oficial do gRPC.
  "openapis.org", // OpenAPI Initiative: especificação oficial.
  "openid.net", // OpenID Foundation: especificação OIDC.
  "prometheus.io", // Documentação oficial do Prometheus.
  "opentelemetry.io", // Documentação oficial do OpenTelemetry.
  "kubernetes.io", // Documentação oficial do Kubernetes.
  "helm.sh", // Documentação oficial do Helm.
  "aws.amazon.com", // Fornecedor de nuvem: documentação oficial.
  "cloud.google.com", // Fornecedor de nuvem: documentação oficial.
  "gatling.io", // Documentação oficial do Gatling.
  "docs.langchain4j.dev", // Documentação oficial do LangChain4j.
  "djl.ai", // Documentação oficial do Deep Java Library.
  "microservices.io", // Catálogo de padrões de Chris Richardson, autor de referência do tema.
  "12factor.net", // Manifesto oficial The Twelve-Factor App.
  "martinfowler.com", // Artigos de referência de Martin Fowler (padrões, refatoração).
  "sre.google", // Livros abertos de SRE do Google.
  "refactoring.com", // Catálogo oficial de refatorações.
  "jetbrains.com", // Fabricante da IDE IntelliJ IDEA: documentação.
  "google.github.io", // Guias de estilo oficiais do Google.
];
