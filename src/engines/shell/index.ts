// Máquina Linux simulada: sistema de arquivos em memória, bash e utilitários (ADR 0011).
import type { ShellSetup, TerminalExercise } from "@/domain/lesson";

export interface ShellOutput {
  stdout: string;
  stderr: string;
  code: number;
  /** O comando existe no Linux, mas não neste simulador: não é erro da pessoa. */
  unsupported?: boolean;
  /** `clear`: a tela limpa o histórico. */
  clear?: boolean;
}

export interface Machine {
  /** Uma linha de comando, com pipes, redirecionamentos, variáveis e controle de fluxo. */
  exec(line: string): ShellOutput;
  /** "ana@lab:~$" */
  prompt(): string;
  /** Opções para Tab: comandos, caminhos e variáveis. */
  complete(line: string, cursor: number): { start: number; options: string[] };
  /** Resultado de cada `goal.check`, sem alterar a máquina. */
  check(goals: TerminalExercise["goals"]): { name: string; pass: boolean; hint?: string }[];
}

export function createMachine(_setup: ShellSetup): Machine {
  return {
    exec: () => ({
      stdout: "",
      stderr: "Simulador ainda não implementado.",
      code: 127,
      unsupported: true,
    }),
    prompt: () => "$",
    complete: (_line, cursor) => ({ start: cursor, options: [] }),
    check: (goals) => goals.map((g) => ({ name: g.name, pass: false, hint: g.hint })),
  };
}
