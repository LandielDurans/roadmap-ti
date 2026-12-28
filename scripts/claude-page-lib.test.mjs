import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  collectRefs,
  hasUnderscoreSegment,
  mapPath,
  rewriteRefs,
  underscoreRefs,
} from "./claude-page-lib.mjs";
import { packageClaudePage } from "./package-claude-page.mjs";

describe("claude-page-lib", () => {
  it("detecta segmento iniciado por _ em qualquer posição", () => {
    expect(hasUnderscoreSegment("_next/a.js")).toBe(true);
    expect(hasUnderscoreSegment("assets/static/_buildManifest.js")).toBe(true);
    expect(hasUnderscoreSegment("assets/static/chunks/24l_zyj.js")).toBe(false);
  });

  it("mapPath só renomeia _next/", () => {
    expect(mapPath("_next/static/media/a.woff2")).toBe("assets/static/media/a.woff2");
    expect(mapPath("icon.svg")).toBe("icon.svg");
  });

  it("rewriteRefs troca caminhos e preserva identificadores; é idempotente", () => {
    const src =
      '<script src="./_next/static/chunks/a.js"></script>' +
      'TURBOPACK_CHUNK_BASE_PATH:"./_next/";self.__next_f=1;"You can not have a \'_next\' folder"' +
      '\\"../_next/static/media/b.woff2\\"';
    const once = rewriteRefs(src);
    expect(once).toContain('src="./assets/static/chunks/a.js"');
    expect(once).toContain('"./assets/"');
    expect(once).toContain("../assets/static/media/b.woff2");
    expect(once).toContain("self.__next_f=1");
    expect(once).toContain("'_next' folder");
    expect(rewriteRefs(once)).toBe(once);
    expect(underscoreRefs(once)).toEqual([]);
  });

  it("collectRefs acha HTML, runtime do Turbopack e url() do CSS", () => {
    const html =
      '<link href="./icon.svg?x"/><script src="./assets/static/chunks/a.js"></script>' +
      '{"otherChunks":["static/chunks/b.js"]}';
    expect(collectRefs(html, "index.html").sort()).toEqual([
      "assets/static/chunks/a.js",
      "assets/static/chunks/b.js",
      "icon.svg",
    ]);
    expect(collectRefs("a{src:url(../media/f.woff2)}", "assets/static/chunks/c.css")).toEqual([
      "assets/static/media/f.woff2",
    ]);
  });

  it("collectRefs ignora `assets/` escrito no texto de uma aula", () => {
    const js =
      'x="dist/assets/index-BMxdUDk3.js 1 kB",y="campos de assets/modelo-de-ficha.docx.",z="./assets/static/chunks/falta.js"';
    expect(collectRefs(js, "assets/static/chunks/a.js")).toEqual(["assets/static/chunks/falta.js"]);
  });

  it("collectRefs acha os motores de código baixados por fetch", () => {
    const js = '[{path:"motores/sqljs-1.0.0/sql-wasm.wasm",bytes:1}];let a="motores/";';
    expect(collectRefs(js, "assets/static/chunks/a.js")).toEqual([
      "motores/sqljs-1.0.0/sql-wasm.wasm",
    ]);
  });

  it("collectRefs acha o texto da busca, no índice com aspas escapadas e sem elas", () => {
    const html = String.raw`[1,"{\"searchFiles\":{\"linux\":\"busca/linux.0a1b2c3d4e.js\"}}"]`;
    expect(collectRefs(html, "index.html")).toEqual(["busca/linux.0a1b2c3d4e.js"]);
    expect(collectRefs('{"ia":"busca/ia.00ff.js"}', "index.html")).toEqual(["busca/ia.00ff.js"]);
    expect(collectRefs('"a busca/por.nome"', "index.html")).toEqual([]);
  });

  it("controle negativo: underscoreRefs acusa caminhos com _", () => {
    expect(underscoreRefs('"./_next/x.js"').length).toBeGreaterThan(0);
    expect(underscoreRefs('"./assets/_priv/x.js"').length).toBeGreaterThan(0);
    expect(underscoreRefs('href="../_not-found/index.html"').length).toBeGreaterThan(0);
  });

  it("controle negativo: o empacotador falha (errors) se sobrar referência com _", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cpl-"));
    const out = path.join(tmp, "out");
    fs.mkdirSync(path.join(out, "_extra"), { recursive: true });
    fs.writeFileSync(path.join(out, "index.html"), '<script src="./_extra/x.js"></script>');
    fs.writeFileSync(path.join(out, "_extra", "x.js"), "1");
    const r = packageClaudePage({ outDir: out, destDir: path.join(tmp, "dist") });
    fs.rmSync(tmp, { recursive: true, force: true });
    expect(r.errors.length).toBeGreaterThan(0);
  });
});
