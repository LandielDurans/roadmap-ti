import { describe, expect, it } from "vitest";
import {
  depthOf,
  prefixForDepth,
  relativizeCss,
  relativizeHtml,
  relativizeJs,
} from "./relativize-lib.mjs";

describe("relativize-lib", () => {
  it("calcula prefixo por profundidade", () => {
    expect(prefixForDepth(0)).toBe("./");
    expect(prefixForDepth(1)).toBe("../");
    expect(prefixForDepth(3)).toBe("../../../");
    expect(() => prefixForDepth(-1)).toThrow();
    expect(depthOf("index.html")).toBe(0);
    expect(depthOf("404/index.html")).toBe(1);
    expect(depthOf("a/b/index.html")).toBe(2);
  });

  it("HTML: src/href e payload RSC escapado", () => {
    const html =
      '<script src="/_next/static/chunks/a.js"></script><link href="/_next/static/a.css" rel="stylesheet">' +
      '<script>self.__next_f.push([1,"2:\\"/_next/static/chunks/b.js\\""])</script>(/_next/x)';
    const out = relativizeHtml(html, 0);
    expect(out).toContain('src="./_next/static/chunks/a.js"');
    expect(out).toContain('href="./_next/static/a.css"');
    expect(out).toContain('\\"./_next/static/chunks/b.js\\"');
    expect(out).toContain("(./_next/x)");
    expect(out).not.toMatch(/(?<![\w.\-/])\/_next\//);
  });

  it("HTML: profundidade e arquivos da raiz existentes", () => {
    const html =
      '<link rel="icon" href="/icon.svg?icon.123.svg"><a href="/nao-existe">x</a><a href="//cdn.example">y</a><a href="#top">z</a>';
    const out = relativizeHtml(html, 1, (p) => p === "icon.svg");
    expect(out).toContain('href="../icon.svg?icon.123.svg"');
    expect(out).toContain('href="/nao-existe"');
    expect(out).toContain('href="//cdn.example"');
    expect(out).toContain('href="#top"');
  });

  it("CSS: url() relativa ao próprio arquivo, com e sem aspas", () => {
    const css =
      "a{src:url(/_next/static/media/x.woff2)}b{src:url('/_next/static/media/y.woff2')}c{src:url(\"/_next/z.png\")}d{src:url(data:abc)}";
    const out = relativizeCss(css, "_next/static/css/a.css");
    expect(out).toContain("url(../media/x.woff2)");
    expect(out).toContain("url('../media/y.woff2')");
    expect(out).toContain('url("../../z.png")');
    expect(out).toContain("url(data:abc)");
  });

  it("JS: literais com aspas simples, duplas e crase", () => {
    const tpl = "$" + "{x}";
    const js = `a="/_next/";b='/_next/static';c=\`/_next/${tpl}\`;d="https://x.com/_next/"`;
    const out = relativizeJs(js);
    expect(out).toBe(
      `a="./_next/";b='./_next/static';c=\`./_next/${tpl}\`;d="https://x.com/_next/"`,
    );
  });

  it("é idempotente", () => {
    const html = '<script src="/_next/a.js"></script>\\"/_next/b.js\\"';
    const once = relativizeHtml(html, 2);
    expect(relativizeHtml(once, 2)).toBe(once);
    const js = 'x="/_next/"';
    expect(relativizeJs(relativizeJs(js))).toBe(relativizeJs(js));
    const css = "a{src:url(/_next/static/media/x.woff2)}";
    const c1 = relativizeCss(css, "_next/static/chunks/a.css");
    expect(relativizeCss(c1, "_next/static/chunks/a.css")).toBe(c1);
  });
});
