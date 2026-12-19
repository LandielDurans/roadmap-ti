// Funções puras de relativização do export estático (ADR 0001).
// Sem dependências; testadas em scripts/relativize-lib.test.mjs.
import path from "node:path";

/** `/_next/` absoluto que não faz parte de `./_next/`, `../_next/` nem de uma URL/palavra. */
export const ABS_NEXT_RE = /(?<![\w.\-/])\/_next\//g;

/** Prefixo relativo para um arquivo na profundidade `depth` (0 = raiz de out/). */
export function prefixForDepth(depth) {
  if (!Number.isInteger(depth) || depth < 0) throw new Error(`profundidade inválida: ${depth}`);
  return depth === 0 ? "./" : "../".repeat(depth);
}

/** Profundidade de um caminho relativo a out/ (ex.: "404/index.html" → 1). */
export function depthOf(relPath) {
  const norm = relPath.split(path.sep).join("/");
  return norm.split("/").length - 1;
}

/**
 * HTML (e payload RSC .txt): troca `/_next/` absoluto pelo prefixo e relativiza atributos
 * src/href/content que apontam para arquivos existentes na raiz do export (ex.: /icon.svg).
 * @param {string} html
 * @param {number} depth
 * @param {(p: string) => boolean} [fileExists] recebe o caminho sem a barra inicial
 */
export function relativizeHtml(html, depth, fileExists = () => false) {
  const prefix = prefixForDepth(depth);
  let out = html.replace(ABS_NEXT_RE, `${prefix}_next/`);
  out = out.replace(
    /(\s(?:src|href|content)=)(["'])\/(?![/#])([^"'?#\s]*)([^"']*)\2/g,
    (match, attr, quote, filePath, rest) => {
      if (!filePath || !fileExists(filePath)) return match;
      return `${attr}${quote}${prefix}${filePath}${rest}${quote}`;
    },
  );
  return out;
}

/**
 * CSS: `url(/_next/...)` vira caminho relativo ao próprio arquivo CSS.
 * @param {string} css
 * @param {string} cssRelPath caminho do CSS relativo a out/ (ex.: "_next/static/css/a.css")
 */
export function relativizeCss(css, cssRelPath) {
  const dir = path.posix.dirname(cssRelPath.split(path.sep).join("/"));
  return css.replace(/url\(\s*(["']?)\/(?!\/)([^"')]+)\1\s*\)/g, (_match, quote, target) => {
    let rel = path.posix.relative(dir, target);
    if (!rel.startsWith(".")) rel = `./${rel}`;
    return `url(${quote}${rel}${quote})`;
  });
}

/**
 * JS: literais "/_next/, '/_next/ e `/_next/ viram ./_next/ (resolvidos contra a URL do
 * documento, que é sempre o index.html da raiz: há uma rota só).
 * @param {string} js
 */
export function relativizeJs(js) {
  return js.replace(/(["'`])\/_next\//g, "$1./_next/");
}
