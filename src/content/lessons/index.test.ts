// @vitest-environment node
import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";

it("índices das aulas em dia (senão, rode `npm run lessons:index`)", () => {
  expect(() =>
    execFileSync(process.execPath, ["scripts/lessons-index.mjs", "--check"]),
  ).not.toThrow();
});
