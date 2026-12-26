import { describe, expect, it } from "vitest";
import type { PinTrace } from "@/application/practice/runner";
import { compareTexts, type MarkedLine } from "./diff";
import { tablesOf } from "./schema";
import { frequency, levelAt, nextEdge, time, tracePath, waveAt } from "./scope";
import { lintCss, lintHtml } from "./web-lint";

const show = (lines: MarkedLine[]) =>
  lines.map((l) => l.map((p) => (p.odd ? `[${p.text}]` : p.text)).join(""));

describe("esperado e recebido", () => {
  it("marca só o trecho diferente", () => {
    const c = compareTexts("Olá, Ana!", "Ola, Ana!");
    expect(show(c.expected)).toEqual(["Ol[á], Ana!"]);
    expect(show(c.got)).toEqual(["Ol[a], Ana!"]);
  });
  it("linha a mais no meio não estraga as seguintes", () => {
    const c = compareTexts("a\nb\nc", "a\nx\nb\nc");
    expect(show(c.expected)).toEqual(["a", "b", "c"]);
    expect(show(c.got)).toEqual(["a", "[x]", "b", "c"]);
  });
  it("percebe quando a diferença é só espaço", () => {
    expect(compareTexts("1 2", "1  2").blank).toBe(true);
    expect(compareTexts("1 2", "1 3").blank).toBe(false);
    expect(compareTexts("1\n", "1").blank).toBe(false);
  });
});

describe("osciloscópio", () => {
  const pisca: PinTrace["events"] = [0, 300, 1000, 1300, 2000].map((atMs, i) => ({
    atMs,
    level: i % 2 === 0 ? 1 : 0,
  }));
  it("lê nível, período e ciclo de trabalho no cursor", () => {
    expect(levelAt(pisca, 299)).toBe(1);
    expect(levelAt(pisca, 300)).toBe(0);
    expect(waveAt(pisca, 900)).toBeNull();
    expect(waveAt(pisca, 1500)).toEqual({ periodMs: 1000, duty: 0.3 });
    expect(waveAt(pisca, 9000)).toBeNull();
  });
  it("anda entre as mudanças", () => {
    const t = [{ pin: 5, label: "x", events: pisca }];
    expect(nextEdge(t, 300, 1)).toBe(1000);
    expect(nextEdge(t, 300, -1)).toBe(0);
    expect(nextEdge(t, 2000, 1)).toBeNull();
  });
  it("desenha a janela com o nível de quem já vinha ligado", () => {
    expect(tracePath(pisca, 100, 500, 400, 0, 10)).toBe("M0 0H200V10H400");
  });
  it("sinal mais rápido que a tela vira barra, com poucos pontos", () => {
    const rapido: PinTrace["events"] = Array.from({ length: 20_000 }, (_, i) => ({
      atMs: i / 4,
      level: i % 2 === 0 ? 1 : 0,
    }));
    const d = tracePath(rapido, 0, 5000, 1000, 0, 10);
    expect(d.length).toBeLessThan(30_000);
    expect(d.endsWith("H1000")).toBe(true);
  });
  it("escreve tempo e frequência na unidade certa", () => {
    expect([time(0), time(0.25), time(12.5), time(1500)]).toEqual([
      "0 ms",
      "250 µs",
      "12,5 ms",
      "1,5 s",
    ]);
    expect([frequency(1000), frequency(0.05)]).toEqual(["1 Hz", "20 kHz"]);
  });
});

describe("estrutura do banco", () => {
  it("lê colunas, chaves e restrições de tabela", () => {
    expect(
      tablesOf(`
        -- CREATE TABLE fantasma (id INTEGER);
        CREATE TABLE "autor" (id INTEGER PRIMARY KEY, nome TEXT NOT NULL DEFAULT 'a, b (c)');
        CREATE TABLE IF NOT EXISTS livro_autor (
          livro_id INTEGER NOT NULL REFERENCES livro(id) ON DELETE CASCADE,
          autor_id INTEGER,
          nota NUMERIC(3, 1) CHECK (nota BETWEEN 0 AND 10),
          PRIMARY KEY (livro_id, autor_id),
          FOREIGN KEY (autor_id) REFERENCES autor(id)
        );`),
    ).toEqual([
      {
        name: "autor",
        columns: [
          { name: "id", type: "INTEGER", key: true, ref: undefined },
          { name: "nome", type: "TEXT", key: false, ref: undefined },
        ],
      },
      {
        name: "livro_autor",
        columns: [
          { name: "livro_id", type: "INTEGER", key: true, ref: "livro" },
          { name: "autor_id", type: "INTEGER", key: true, ref: "autor" },
          { name: "nota", type: "NUMERIC(3, 1)", key: false, ref: undefined },
        ],
      },
    ]);
  });
});

describe("avisos da prévia web", () => {
  const known: Record<string, RegExp> = {
    color: /^(red|inherit)$/,
    padding: /^(\d+px|inherit)$/,
    background: /^(url\(.+\)|inherit)$/,
  };
  const css = (code: string) => lintCss(code, (p, v) => known[p]?.test(v) ?? false);
  it("propriedade, valor e ponto e vírgula", () => {
    expect(css("a {\n  colr: red;\n  padding: 8;\n}").map((n) => n.line)).toEqual([2, 3]);
    expect(css("a {\n  color: red\n  padding: 8px;\n}")).toEqual([
      { line: 2, text: "Falta ponto e vírgula no fim de `color`." },
    ]);
  });
  it("não reclama do que está certo", () => {
    expect(
      css(
        "a { color: red; --cor: qualquer; padding: var(--x); background: url(data:image/png;base64,AA==); }\n@media (min-width: 40em) { a:hover { color: red !important; } }",
      ),
    ).toEqual([]);
  });
  it("etiqueta aberta e etiqueta sobrando", () => {
    expect(lintHtml("<main>\n  <h1>Oi</h2>\n</main>")).toEqual([
      { line: 2, text: "`<h1>` abriu e quem fechou foi `</h2>`." },
    ]);
    expect(lintHtml("<div>\n<p>oi").map((n) => n.text)).toEqual(["`<div>` abriu e não fechou."]);
    expect(lintHtml("<ul><li>a<li>b</ul><br><img src=x><input>")).toEqual([]);
  });
});
