import { expect, it } from "vitest";
import { runSimulated } from "./judge";
import cases from "./judge.fixture.json";

// Respostas gravadas do bash e dos utilitários GNU por `scripts/compare-shell.mjs --record`.
it.each(cases)("responde como o bash de verdade: $name", (group) => {
  const files = Object.fromEntries(Object.entries(group.files).map(([k, v]) => [k, String(v)]));
  const mine = runSimulated(
    files,
    group.cases.map((c) => c.line),
  );
  expect(group.cases.map((c, i) => ({ line: c.line, ...mine[i] }))).toEqual(group.cases);
});
