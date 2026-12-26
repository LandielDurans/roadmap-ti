// `@property` vale para o site inteiro: quem reusar o nome em outro lugar com outro tipo perde o
// valor em silêncio (foi assim que a trilha do controle deslizante da bancada sumiu).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");
const files = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\.tsx?$/.test(f))
  .map((f) => ({ path: f, text: readFileSync(join(SRC, f), "utf8") }));

const registered = files.flatMap(({ path, text }) =>
  [...text.matchAll(/@property\s+(--[\w-]+)/g)].map((m) => ({ name: m[1] as string, path })),
);

describe("variáveis de CSS registradas", () => {
  it("há registro a proteger", () => {
    expect(registered.length).toBeGreaterThan(0);
  });

  it.each(registered)("$name só é usada em $path", ({ name, path }) => {
    const use = new RegExp(`${name}(?![\\w-])`);
    const others = files.filter((f) => f.path !== path && use.test(f.text)).map((f) => f.path);
    expect(others).toEqual([]);
  });
});
