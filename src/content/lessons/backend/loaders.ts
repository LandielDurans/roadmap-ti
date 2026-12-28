// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "be-fase-0": () => import("./be-fase-0"),
  "be-fase-1": () => import("./be-fase-1"),
  "be-fase-2": () => import("./be-fase-2"),
  "be-fase-3": () => import("./be-fase-3"),
  "be-fase-4": () => import("./be-fase-4"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "be-como-estudar-back-end",
  "be-logica-e-pensamento-computacional",
  "be-redes-e-http",
  "be-terminal-e-linux",
  "be-ambiente-java-e-jvm",
  "be-colecoes-e-generics",
  "be-excecoes-e-erros",
  "be-java-moderno",
  "be-java-sintaxe-e-tipos",
  "be-lambdas-e-streams",
  "be-orientacao-a-objetos",
  "be-arquivos-datas-e-serializacao",
  "be-build-com-maven-e-gradle",
  "be-codigo-limpo-solid-e-padroes",
  "be-concorrencia-e-virtual-threads",
  "be-estruturas-de-dados-e-algoritmos",
  "be-jvm-memoria-e-gc",
  "be-testes-unitarios",
  "be-jdbc-e-pool-de-conexoes",
  "be-jpa-e-hibernate",
  "be-migracoes-de-banco",
  "be-nosql-e-cache-com-redis",
  "be-postgresql-na-pratica",
  "be-sql-e-modelagem",
  "be-apis-rest-com-spring",
  "be-graphql-grpc-e-websockets",
  "be-spring-core-e-boot",
  "be-spring-data",
  "be-spring-security-oauth2-e-jwt",
  "be-testes-de-integracao",
  "be-validacao-erros-e-openapi",
];
