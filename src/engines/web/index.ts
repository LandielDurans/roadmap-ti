// Página da pessoa num iframe isolado, com testes que rodam lá dentro (ADR 0011).
import type { RunResult } from "@/application/practice/runner";
import { unavailable } from "@/application/practice/runner";
import type { WebExercise, WebFiles } from "@/domain/lesson";

export interface WebSandbox {
  /** Mostra os arquivos na prévia. */
  render(files: WebFiles): Promise<void>;
  /** Mostra e roda os testes. `stdout` traz o console da página. */
  test(files: WebFiles, tests: WebExercise["tests"]): Promise<RunResult>;
  dispose(): void;
}

export function createWebSandbox(_iframe: HTMLIFrameElement): WebSandbox {
  return {
    render: async () => {},
    test: async () => unavailable("Motor ainda não implementado."),
    dispose: () => {},
  };
}
