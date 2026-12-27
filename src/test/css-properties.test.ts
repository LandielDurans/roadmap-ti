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
  [...text.matchAll(/@property\s+(--[\w-]+)\s*\{\s*syntax:\s*"([^"]+)"/g)].map((m) => ({
    name: m[1] as string,
    syntax: m[2] as string,
    path,
  })),
);

/**
 * O desenho de cada área mora no `theme.css` dela, então lá o uso é legítimo quando todo seletor está
 * preso à área: não alcança mais nada. Quem só solta a classe ou a variável no tema continua reprovado.
 */
function scopedToArea(path: string, text: string, use: RegExp): boolean {
  const id = /^components\/areas\/([\w-]+)\/theme\.css$/.exec(path)?.[1];
  if (!id) return false;
  const own = new RegExp(`\\[data-(?:area|scene)="${id}"\\]`);
  const rules = [...text.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]*)\{([^{}]*)\}/g)];
  return rules
    .filter((m) => use.test(m[0]))
    .every((m) => (m[1] as string).split(/,(?![^(]*\))/).every((selector) => own.test(selector)));
}
/** Valores que o tipo registrado aceita. Tipo novo em tema de área pede uma linha aqui. */
const ACCEPTS: Readonly<Record<string, RegExp>> = { "<percentage>": /^[\d.]+%$/ };

describe("tema de área", () => {
  const use = /\.c-body(?![\w-])/;
  const theme = "components/areas/linux/theme.css";
  it.each([
    [true, theme, '.map[data-scene="linux"] .c-body { animation: x }'],
    [true, theme, ':root[data-area="linux"] :is(.a, .c-body) { color: red }'],
    [false, theme, ".c-body { animation: x }"],
    [false, theme, '[data-scene="linux"] .a, .c-body { animation: x }'],
    [false, theme, '[data-scene="ciber"] .c-body { animation: x }'],
    [false, "app/styles/aula.css", '[data-scene="linux"] .c-body { animation: x }'],
  ])("controle: preso à área = %s em %s: %s", (ok, path, text) => {
    expect(scopedToArea(path, text, use)).toBe(ok);
  });
});

describe("variáveis de CSS registradas", () => {
  it("há registro a proteger", () => {
    expect(registered.length).toBeGreaterThan(0);
  });

  it.each(registered)(
    "$name só é usada em $path e em desenho de área",
    ({ name, path, syntax }) => {
      const use = new RegExp(`${name}(?![\\w-])`);
      const others = files.filter((f) => f.path !== path && use.test(f.text));
      expect(others.filter((f) => !scopedToArea(f.path, f.text, use)).map((f) => f.path)).toEqual(
        [],
      );
      for (const f of others)
        for (const [, value = ""] of f.text.matchAll(new RegExp(`${name}\\s*:\\s*([^;}]+)`, "g")))
          expect(value.trim(), `${f.path}: ${name} é ${syntax}`).toMatch(ACCEPTS[syntax] ?? /^$/);
    },
  );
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

  it.each(endless)(".$name só tem estilo em $path e em tema de área", ({ name, path }) => {
    const use = new RegExp(`\\.${name}(?![\\w-])`);
    const loose = css.filter(
      (f) => f.path !== path && use.test(f.text) && !scopedToArea(f.path, f.text, use),
    );
    expect(loose.map((f) => f.path)).toEqual([]);
  });
});
