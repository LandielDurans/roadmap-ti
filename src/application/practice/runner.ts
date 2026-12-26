// Contrato dos motores que executam o código da pessoa (ADR 0011). Cada motor vive em
// src/engines/<nome>/ e é baixado só quando alguém executa algo.
import type { BoardSpec, CodeRuntime, CodeTest } from "@/domain/lesson";

export interface RunRequest {
  code: string;
  /** Vazio: só executa e devolve a saída. */
  tests: readonly CodeTest[];
  setup?: string;
  board?: BoardSpec;
  /** Entrada padrão quando não há testes. */
  stdin?: string;
  signal?: AbortSignal;
}

export type RunStatus =
  | "ok"
  /** O código não compila. É erro da pessoa. */
  | "erro-compilacao"
  /** Exceção, acesso inválido, `exit` diferente de 0. É erro da pessoa. */
  | "erro-execucao"
  | "tempo-esgotado"
  /** O código pode estar certo, mas usa algo que o motor não simula. Nunca conta como erro. */
  | "nao-suportado"
  /** O motor não carregou (rede, bloqueio do navegador). */
  | "indisponivel";

export interface RunError {
  /** Em português, dizendo o que aconteceu e onde olhar. */
  message: string;
  line?: number;
  column?: number;
  /** Mensagem original da linguagem, para a pessoa aprender a ler. */
  original?: string;
}

export interface TestOutcome {
  name: string;
  pass: boolean;
  expected?: string;
  got?: string;
  hint?: string;
}

/** Nível de um pino ao longo do tempo virtual (motor C). */
export interface PinTrace {
  pin: number;
  label: string;
  /** Só as mudanças, em ordem. */
  events: { atMs: number; level: 0 | 1 }[];
}

/** Resultado de uma consulta (motor SQL). */
export interface ResultTable {
  columns: string[];
  rows: (string | number | null)[][];
}

export interface RunResult {
  status: RunStatus;
  stdout: string;
  error?: RunError;
  /** O programa rodou, mas o compilador ou a placa desconfia de algo (o `-Wall` do gcc). */
  warnings?: RunError[];
  /** Na ordem de `tests`. Vazio se o código não chegou a rodar. */
  tests: TestOutcome[];
  pins?: PinTrace[];
  tables?: ResultTable[];
}

export interface CodeRunner {
  /** Nunca rejeita por causa do código da pessoa: o problema volta em `status` e `error`. */
  run(req: RunRequest): Promise<RunResult>;
  dispose?(): void;
}

/** Passou: rodou até o fim e todos os testes deram certo. */
export function passed(r: RunResult): boolean {
  return r.status === "ok" && r.tests.length > 0 && r.tests.every((t) => t.pass);
}

export const unavailable = (message: string): RunResult => ({
  status: "indisponivel",
  stdout: "",
  error: { message },
  tests: [],
});

const LOADERS: Record<CodeRuntime, () => Promise<{ createRunner(): CodeRunner }>> = {
  java: () => import("@/engines/java"),
  c: () => import("@/engines/c"),
  js: () => import("@/engines/js"),
  python: () => import("@/engines/python"),
  sql: () => import("@/engines/sql"),
};
const cache = new Map<CodeRuntime, Promise<CodeRunner>>();

/** Baixa o motor uma vez. Se falhar (rede), a próxima chamada tenta de novo. */
export function loadRunner(runtime: CodeRuntime): Promise<CodeRunner> {
  const found = cache.get(runtime);
  if (found) return found;
  const loading = LOADERS[runtime]().then((m) => m.createRunner());
  cache.set(runtime, loading);
  loading.catch(() => cache.delete(runtime));
  return loading;
}
