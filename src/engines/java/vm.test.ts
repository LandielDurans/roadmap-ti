// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { OP } from "./ops";

it("os números das instruções na máquina são os mesmos do gerador de código", () => {
  const text = readFileSync(join(__dirname, "vm.ts"), "utf8");
  const cases = [...text.matchAll(/case (\d+) \/\* (\w+) \*\/:/g)].map((m) => [m[2], Number(m[1])]);
  expect(Object.fromEntries(cases)).toEqual(OP);
  expect(cases.length).toBe(Object.keys(OP).length);
});
