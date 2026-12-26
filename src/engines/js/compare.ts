// Comparação das respostas e separação dos testes por entrada, comuns a JS e Python.
import type { CodeTest } from "@/domain/lesson";

/** Tira espaço no fim das linhas e linha vazia no fim, que não contam. */
export const tidy = (s: string): string =>
  s
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trimEnd();

export const sameOutput = (a: string, b: string): boolean => tidy(a) === tidy(b);

function canonical(s: string): string {
  try {
    return JSON.stringify(JSON.parse(s));
  } catch {
    return s.trim();
  }
}
/** Mesmo valor em JSON; o espaçamento de quem escreveu o teste não conta. */
export const sameJson = (got: string, expected: string): boolean =>
  canonical(got) === canonical(expected);

export interface StdinGroup {
  stdin: string;
  tests: { test: CodeTest; index: number }[];
}
/** Testes com a mesma entrada dividem a mesma execução do programa. */
export function groupByStdin(tests: readonly CodeTest[], fallback = ""): StdinGroup[] {
  if (tests.length === 0) return [{ stdin: fallback, tests: [] }];
  const groups = new Map<string, StdinGroup>();
  for (const [index, test] of tests.entries()) {
    const stdin = test.stdin ?? "";
    const g = groups.get(stdin) ?? { stdin, tests: [] };
    groups.set(stdin, g);
    g.tests.push({ test, index });
  }
  return [...groups.values()];
}
