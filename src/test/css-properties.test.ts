// `@property` vale para o site inteiro: quem reusar o nome em outro lugar com outro tipo perde o
// valor em silêncio (foi assim que a trilha do controle deslizante da bancada sumiu). Classe que
// anima sem parar tem o mesmo risco: `flow` nasceu nos fios da página inicial, virou também o miolo
// dos capítulos e fazia o navegador redesenhar a aula inteira a cada quadro.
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

describe("classes que animam sem parar", () => {
  const css = files.filter((f) => f.path.endsWith(".css"));
  const endless = css.flatMap(({ path, text }) =>
    [...text.matchAll(/^\s*\.([\w-]+)\s*\{[^}]*animation:[^;}]*\binfinite\b/gm)].map((m) => ({
      name: m[1] as string,
      path,
    })),
  );

  it("há classe a proteger", () => {
    expect(endless.length).toBeGreaterThan(0);
  });

  it.each(endless)(".$name só tem estilo em $path", ({ name, path }) => {
    const use = new RegExp(`\\.${name}(?![\\w-])`);
    expect(css.filter((f) => f.path !== path && use.test(f.text)).map((f) => f.path)).toEqual([]);
  });
});
