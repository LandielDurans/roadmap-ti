// Contraste dos tokens (AA) e varredura de tamanhos de fonte (nada abaixo de 13px), 02 §7.2.
// Lê os arquivos com readFileSync (Livro vitest-css-raw-vazio) e exige coleções não vazias.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TRACKS } from "@/content/tracks";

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

function token(name: string): string {
  const m = new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`).exec(CSS);
  if (!m?.[1]) throw new Error(`token ${name} ausente`);
  return m[1];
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

describe("contraste dos tokens", () => {
  const backgrounds = ["bg", "bg-2", "surface", "surface-2", "surface-3"].map(token);
  const texts = ["text", "text-muted", "primary-text", "blue-text", "success", "warning", "danger"];

  it("calcula contraste conhecido (controle)", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrast("#777777", "#ffffff")).toBeLessThan(4.5);
  });

  for (const t of texts) {
    it(`${t} ≥ 4.5:1 em todos os fundos`, () => {
      for (const bg of backgrounds) expect(contrast(token(t), bg)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("text-subtle ≥ 4.5:1 em bg, surface e surface-2 (rótulos)", () => {
    for (const bg of ["bg", "surface", "surface-2"].map(token))
      expect(contrast(token("text-subtle"), bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("texto branco no botão primário e no perigo sólido", () => {
    expect(contrast("#ffffff", token("primary-strong"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#b91c1c")).toBeGreaterThanOrEqual(4.5);
  });

  it("anel de foco ≥ 3:1 sobre os fundos", () => {
    expect(CSS).toMatch(/:focus-visible\s*{\s*outline:\s*2px solid #c4b5fd/);
    for (const bg of backgrounds) expect(contrast("#c4b5fd", bg)).toBeGreaterThanOrEqual(3);
  });

  it("cores das trilhas legíveis como texto de chip", () => {
    expect(TRACKS.length).toBe(8);
    for (const tr of TRACKS) {
      expect(contrast(tr.color, token("surface"))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(tr.color, token("surface-2"))).toBeGreaterThanOrEqual(4.5);
    }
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
  // Comentários podem citar as regras ("nunca innerHTML"); só o código conta.
  const read = (f: string) =>
    fs
      .readFileSync(f, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

  it("controle negativo: o detector acha innerHTML em código e ignora comentário", () => {
    const re = /innerHTML|dangerouslySetInnerHTML/;
    expect(re.test("el.innerHTML = x")).toBe(true);
    expect(re.test("// nunca innerHTML".replace(/(^|[^:"'`])\/\/.*$/gm, "$1"))).toBe(false);
  });

  it("sem innerHTML, dangerouslySetInnerHTML, eval ou execCommand", () => {
    const bad = code.filter((f) =>
      /innerHTML|dangerouslySetInnerHTML|\beval\(|execCommand/.test(read(f)),
    );
    expect(bad).toEqual([]);
  });

  it("sem 100vh e sem overflow-x hidden no body", () => {
    expect(code.filter((f) => /100vh/.test(read(f)))).toEqual([]);
    expect(CSS).not.toMatch(/body\s*{[^}]*overflow-x:\s*hidden/);
  });

  it("sem alert/confirm/prompt nativos", () => {
    const bad = code.filter((f) => /(?<![\w.])(alert|confirm|prompt)\(/.test(read(f)));
    expect(bad).toEqual([]);
  });

  it("animações só dentro de prefers-reduced-motion: no-preference e sem scale", () => {
    const idx = CSS.indexOf("@media (prefers-reduced-motion: no-preference)");
    expect(idx).toBeGreaterThan(0);
    const before = CSS.slice(0, idx);
    expect(before).not.toMatch(/animation:/);
    expect(CSS).not.toMatch(/@keyframes[^}]*scale/);
  });
});
