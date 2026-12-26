// Monta o documento isolado a partir dos três arquivos da pessoa.
import type { WebFiles } from "@/domain/lesson";
import { createInspector } from "@/engines/js/inspect";
import { guardLoops } from "@/engines/js/parse";
import { HELPERS, pageRuntime, shellRuntime, TEST_SIZE } from "./page-runtime";

/** A página não busca nem envia nada: imagem e fonte só embutidas, sem rede e sem sair daqui. */
export const PAGE_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "media-src data: blob:",
  "font-src data:",
  "connect-src 'none'",
  "form-action 'none'",
  "frame-src 'none'",
  "base-uri 'none'",
].join("; ");

/** Quanto um laço pode segurar a página: em alguns navegadores ela divide a linha com o site. */
const LOOP_MS = 600;
/** `</script>` dentro de um texto do JavaScript não pode fechar a etiqueta. */
const safeJs = (js: string) => js.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
const safeCss = (css: string) => css.replace(/<\/(style)/gi, "<\\/$1");
const lines = (s: string) => s.split("\n").length - 1;

/** Laços dentro do próprio HTML: `<script>` embutido e atributos `on…`. */
function guardHtml(html: string): string {
  return html
    .replace(
      /(<script\b(?![^>]*\bsrc\b)[^>]*>)([\s\S]*?)(<\/script>)/gi,
      (_all, open: string, body: string, close: string) => open + guardLoops(body) + close,
    )
    .replace(
      /(\son[a-z]+\s*=\s*)(["'])([\s\S]*?)\2/gi,
      (_all, attr: string, q: string, body: string) => attr + q + guardLoops(body) + q,
    );
}

export type WebFile = keyof WebFiles;
export interface BuiltPage {
  html: string;
  /** Linha do documento montado → arquivo e linha da pessoa. Vale a primeira que for dela. */
  locate(candidates: readonly number[]): { file: WebFile; line: number } | null;
}

export function buildPage(files: WebFiles, check?: string): BuiltPage {
  const hasJs = files.js.trim() !== "";
  const runtime = `(${pageRuntime})((${createInspector})(),${JSON.stringify({ hasJs, loopMs: LOOP_MS })});`;
  const own = (js: string) => `<script data-ide>${js}</script>`;
  const head =
    `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${PAGE_CSP}">` +
    own(`\n${safeJs(runtime)}\n`);
  const test =
    check === undefined
      ? ""
      : own("__temProva=true") + own(`__prova(async(${HELPERS.join(",")})=>{${safeJs(check)}\n})`);
  const css = `<style>${safeCss(files.css)}</style>`;
  const before = `${head}${test}`;
  const html = guardHtml(files.html);
  const js = safeJs(guardLoops(files.js));
  const cssStart = lines(before) + 1;
  const htmlStart = cssStart + lines(css);
  const jsStart = htmlStart + lines(html) + 1;
  return {
    html: `${before}${css}${html}\n<script data-ide>${js}\n</script>${own("__rodouJs=true")}`,
    locate(candidates) {
      for (const n of candidates) {
        if (n >= jsStart && n <= jsStart + lines(js)) return { file: "js", line: n - jsStart + 1 };
        if (n >= htmlStart && n < jsStart) return { file: "html", line: n - htmlStart + 1 };
      }
      return null;
    },
  };
}

/** Documento da moldura que segura as páginas. A página herda a política dela. */
export function buildShell(): string {
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${PAGE_CSP}"><style>html,body{margin:0;height:100%;overflow:hidden;background:#fff}iframe{position:absolute;top:0;left:0;border:0;background:#fff;transform-origin:0 0;color-scheme:light}.teste{z-index:0}.previa{z-index:1}.nova{visibility:hidden}</style><body><script>(${shellRuntime})(${JSON.stringify(TEST_SIZE)})</script>`;
}
