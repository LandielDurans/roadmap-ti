// Máquina Linux simulada: sistema de arquivos em memória, bash e utilitários (ADR 0011).
export { parseAnsi, type Span, type Style, strip } from "./ansi";
export type { Screen } from "./kernel";
export {
  type Chunk,
  createMachine,
  type Machine,
  type Mode,
  type ShellOutput,
} from "./machine";
