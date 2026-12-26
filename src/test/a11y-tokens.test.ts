// Contraste dos tokens (AA) e varredura de tamanhos de fonte (nada abaixo de 13px), 02 §7.2.
// Lê os arquivos com readFileSync (Livro vitest-css-raw-vazio) e exige coleções não vazias.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { AreaTheme } from "@/components/area/visual";
import { THEMES } from "@/components/areas/themes";
import { AREAS } from "@/content";
import type { AreaId } from "@/domain/ids";

const PUBLISHED = AREAS.map((a) => a.area.id);
const ROOT = path.resolve(__dirname, "../..");
const CSS = fs.readFileSync(path.join(ROOT, "src/app/globals.css"), "utf8");

function walk(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(p);
  }
  return out;
}

const HEX = /#[0-9a-fA-F]{6}/;

/** Folhas de estilo do site: as gerais e a de cada área. */
const SHEETS = walk(path.join(ROOT, "src"), [".css"]).map(
  (f) => [path.relative(ROOT, f), fs.readFileSync(f, "utf8")] as const,
);

function siteVar(name: string): string {
  const v = new RegExp(`${name}:\\s*([^;]+);`).exec(CSS)?.[1];
  if (!v) throw new Error(`${name} ausente`);
  return v;
}
/** Valor de uma variável no tema; o que não é do tema das áreas vem do padrão do site. */
function cssVar(theme: AreaId | "site", name: string): string {
  const own = theme === "site" ? undefined : THEMES[theme]?.[name as keyof AreaTheme];
  return own ?? siteVar(name);
}
/** Variável que só uma área usa, no `theme.css` dela. */
function ownVar(area: AreaId, name: string): string {
  const css = SHEETS.find(([f]) => f.endsWith(path.join("areas", area, "theme.css")))?.[1] ?? "";
  const v = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6});`).exec(css)?.[1];
  if (!v) throw new Error(`${name} ausente em ${area}`);
  return v;
}

/** Declarações da folha, cada uma com os blocos em que está (`@media …`, `.seletor`). */
function declarations(css: string): { blocks: string[]; text: string }[] {
  const out: { blocks: string[]; text: string }[] = [];
  const blocks: string[] = [];
  let from = 0;
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"[^"]*"/g, '""');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c !== "{" && c !== "}" && c !== ";") continue;
    const text = src.slice(from, i).trim();
    from = i + 1;
    if (c === "{") blocks.push(text);
    else {
      if (text) out.push({ blocks: [...blocks], text });
      if (c === "}") blocks.pop();
    }
  }
  return out;
}

function hexVar(theme: AreaId | "site", name: string): string {
  const m = HEX.exec(cssVar(theme, name));
  if (!m) throw new Error(`${name} sem cor hex em ${theme}`);
  return m[0];
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (ch[0] ?? 0) + 0.7152 * (ch[1] ?? 0) + 0.0722 * (ch[2] ?? 0);
}
function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

it("calcula contraste conhecido (controle)", () => {
  expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 0);
  expect(contrast("#777777", "#ffffff")).toBeLessThan(4.5);
});

it("cada área tem tema próprio (controle: as cores não caem todas no padrão)", () => {
  expect(new Set(PUBLISHED.map((a) => hexVar(a, "--color-primary"))).size).toBe(PUBLISHED.length);
  expect(new Set(PUBLISHED.map((a) => hexVar(a, "--color-bg"))).size).toBe(PUBLISHED.length);
});

describe.each(["site" as const, ...PUBLISHED])("contraste do tema %s", (theme) => {
  const token = (name: string) => hexVar(theme, `--color-${name}`);
  const backgrounds = ["bg", "bg-2", "surface", "surface-2", "surface-3"].map(token);
  const texts = ["text", "text-muted", "primary-text", "blue-text", "success", "warning", "danger"];

  it.each(texts)("%s ≥ 4.5:1 em todos os fundos", (t) => {
    for (const bg of backgrounds) expect(contrast(token(t), bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("text-subtle ≥ 4.5:1 em bg, bg-2, surface e surface-2 (rótulos)", () => {
    for (const bg of ["bg", "bg-2", "surface", "surface-2"].map(token))
      expect(contrast(token("text-subtle"), bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("texto branco no botão primário (normal e hover) e no perigo sólido", () => {
    expect(contrast("#ffffff", token("primary-strong"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", hexVar(theme, "--primary-hover"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#b91c1c")).toBeGreaterThanOrEqual(4.5);
  });

  it("anel de foco ≥ 3:1 sobre os fundos", () => {
    expect(CSS).toMatch(/:focus-visible\s*{\s*outline:\s*2px solid var\(--focus-ring\)/);
    for (const bg of backgrounds)
      expect(contrast(hexVar(theme, "--focus-ring"), bg)).toBeGreaterThanOrEqual(3);
  });

  it("título em degradê (texto grande) e anéis de progresso ≥ 3:1", () => {
    const stops = cssVar(theme, "--gradient-brand").match(/#[0-9a-fA-F]{6}/g) ?? [];
    expect(stops).toHaveLength(3);
    const rings = [1, 2, 3].map((n) => hexVar(theme, `--ring-${n}`));
    for (const c of [...stops, ...rings])
      for (const bg of ["bg", "bg-2", "surface"].map(token))
        expect(contrast(c, bg)).toBeGreaterThanOrEqual(3);
  });
});

describe("destaques próprios de cada área", () => {
  const surfaces = (theme: AreaId) =>
    ["bg", "bg-2", "surface", "surface-2"].map((b) => hexVar(theme, `--color-${b}`));

  it("IA: as três camadas são cores diferentes e legíveis como texto", () => {
    const layers = [1, 2, 3].map((n) => {
      const m = new RegExp(`\\[data-layer="${n}"\\] \\{\\s*--layer: (#[0-9a-f]{6});`).exec(
        SHEETS.map(([, css]) => css).join("\n"),
      );
      if (!m?.[1]) throw new Error(`camada ${n} sem cor`);
      return m[1];
    });
    expect(new Set(layers).size).toBe(3);
    for (const c of layers)
      for (const bg of surfaces("ia")) expect(contrast(c, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("Front-end: contorno e alças da seleção ≥ 3:1, e o foco não se confunde com eles", () => {
    const handle = ownVar("frontend", "--handle");
    expect(handle).toBe(hexVar("frontend", "--color-primary"));
    for (const bg of surfaces("frontend")) expect(contrast(handle, bg)).toBeGreaterThanOrEqual(3);
    expect(hexVar("frontend", "--focus-ring")).not.toBe(handle);
  });

  it("Linux: o texto escuro se lê no amarelo cheio, normal e com o ponteiro em cima", () => {
    const on = ownVar("linux", "--on-primary");
    expect(contrast(on, hexVar("linux", "--color-primary"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(on, hexVar("linux", "--color-primary-text"))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("cores das trilhas legíveis como texto de chip", () => {
  it.each(AREAS.map((a) => [a.area.id, a.tracks] as const))("%s", (area, tracks) => {
    expect(tracks.length).toBeGreaterThanOrEqual(8);
    for (const tr of tracks)
      for (const bg of ["surface", "surface-2"])
        expect(contrast(tr.color, hexVar(area, `--color-${bg}`))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("tamanho mínimo de fonte (13px)", () => {
  const files = [...walk(path.join(ROOT, "src"), [".css", ".tsx", ".ts"])].filter(
    (f) => !f.endsWith("a11y-tokens.test.ts") && !f.includes(`${path.sep}content${path.sep}`),
  );

  it("varre arquivos reais", () => {
    expect(files.length).toBeGreaterThan(30);
    expect(CSS.length).toBeGreaterThan(5000);
  });

  it("token text-xs = 13px", () => {
    expect(CSS).toMatch(/--text-xs:\s*0\.8125rem/);
  });

  it("nenhum font-size, text-[..] ou fontSize abaixo de 13px", () => {
    const offenders: string[] = [];
    const checks: [RegExp, (m: RegExpExecArray) => number][] = [
      [/font-size:\s*([\d.]+)px/g, (m) => Number(m[1])],
      [/font-size:\s*([\d.]+)rem/g, (m) => Number(m[1]) * 16],
      [/text-\[([\d.]+)px\]/g, (m) => Number(m[1])],
      [/text-\[([\d.]+)rem\]/g, (m) => Number(m[1]) * 16],
      [/fontSize=\{?["']?([\d.]+)/g, (m) => Number(m[1])],
      [/fontSize:\s*["']?([\d.]+)/g, (m) => Number(m[1])],
    ];
    let seen = 0;
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8");
      for (const [re, size] of checks) {
        for (const m of src.matchAll(re)) {
          seen++;
          const px = size(m as RegExpExecArray);
          if (px < 13) offenders.push(`${path.relative(ROOT, f)}: ${m[0]}`);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(offenders).toEqual([]);
  });

  it("controle negativo: o detector pega 12px", () => {
    expect(/text-\[([\d.]+)px\]/.exec("text-[12px]")?.[1]).toBe("12");
  });
});

describe("regras proibidas (02 §7.1)", () => {
  const code = walk(path.join(ROOT, "src"), [".tsx", ".ts", ".css"]).filter(
    (f) => !f.endsWith("a11y-tokens.test.ts"),
  );
  // O conteúdo ensina essas APIs (XSS, Spring AI): ali, o que está entre aspas é texto, não código.
  const isContent = (f: string) => f.startsWith(path.join(ROOT, "src/content") + path.sep);
  // Vale para "…" e para `…` sem interpolação (prompts de várias linhas); com ${}, continua contando.
  const dropStrings = (src: string) =>
    src.replace(/"(?:[^"\\\n]|\\.)*"/g, '""').replace(/`(?:[^`\\$]|\\.|\$(?!\{))*`/g, "``");
  // Comentários podem citar as regras ("nunca innerHTML"); só o código conta.
  const read = (f: string) => {
    const raw = fs.readFileSync(f, "utf8");
    return (isContent(f) ? dropStrings(raw) : raw)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  };

  it("controle negativo: tirar as aspas do conteúdo não esconde código", () => {
    expect(dropStrings('text: "evite `innerHTML` e \\"eval(x)\\"", n: 1')).toBe('text: "", n: 1');
    expect(dropStrings('el.innerHTML = "x"; eval(y)')).toBe('el.innerHTML = ""; eval(y)');
    expect(dropStrings("prompt: `linha 1\nprocure innerHTML`, n: 1")).toBe("prompt: ``, n: 1");
    // biome-ignore lint/suspicious/noTemplateCurlyInString: é o texto que o detector precisa manter
    expect(dropStrings("`${eval(x)}`; el.innerHTML = y")).toContain("eval(x)");
  });

  it("controle negativo: o detector acha innerHTML em código e ignora comentário", () => {
    const re = /innerHTML|dangerouslySetInnerHTML/;
    expect(re.test("el.innerHTML = x")).toBe(true);
    expect(re.test("// nunca innerHTML".replace(/(^|[^:"'`])\/\/.*$/gm, "$1"))).toBe(false);
  });

  it("sem innerHTML, dangerouslySetInnerHTML, eval ou execCommand", () => {
    // `*eval(sh, c)` é o comando do bash no terminal simulado, um método do interpretador.
    const banned = /innerHTML|dangerouslySetInnerHTML|(?<!\*)\beval\(|execCommand/;
    for (const s of ["eval(x)", "globalThis.eval(x)", "yield* eval(x)"])
      expect(banned.test(s), s).toBe(true);
    expect(code.filter((f) => banned.test(read(f)))).toEqual([]);
  });

  it("sem 100vh e sem overflow-x hidden no body", () => {
    // As aulas citam `100vh` para ensinar o defeito.
    const site = code.filter((f) => !f.includes("/content/lessons/"));
    expect(site.length).toBeGreaterThan(100);
    expect(site.filter((f) => /100vh/.test(read(f)))).toEqual([]);
    expect(CSS).not.toMatch(/body\s*{[^}]*overflow-x:\s*hidden/);
  });

  it("sem alert/confirm/prompt nativos", () => {
    // `prompt(): string` e `prompt() {` são declarações de método (o terminal simulado tem uma).
    const native = /(?<![\w.])(alert|confirm|prompt)\((?!\)\s*[:{])/;
    expect(native.test('if (confirm("Apagar?")) return;')).toBe(true);
    expect(code.filter((f) => native.test(read(f)))).toEqual([]);
  });

  it("animações só dentro de prefers-reduced-motion: no-preference e sem scale", () => {
    const calm = (d: { blocks: string[] }) =>
      d.blocks.some((b) => /^@media .*prefers-reduced-motion: no-preference/.test(b));
    const animates = (d: { text: string }) => /^animation(-name)?:(?! none$)/.test(d.text);
    const control = declarations("@media print { .a { animation: x 1s } } .b { color: red; }");
    expect(control.filter((d) => animates(d) && !calm(d))).toHaveLength(1);
    let seen = 0;
    for (const [file, css] of SHEETS) {
      const all = declarations(css);
      seen += all.filter(animates).length;
      expect(
        all.filter((d) => animates(d) && !calm(d)),
        file,
      ).toEqual([]);
      // Fora do laboratório (pratica.css), onde a peça que surge é o resultado do exercício.
      if (file.endsWith("pratica.css")) continue;
      const inKeyframes = all.filter((d) => d.blocks.some((b) => b.startsWith("@keyframes")));
      expect(
        inKeyframes.filter((d) => /scale/.test(d.text)),
        file,
      ).toEqual([]);
    }
    expect(seen).toBeGreaterThan(20);
  });
});
