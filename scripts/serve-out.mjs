#!/usr/bin/env node
// Servidor estático mínimo (sem dependências) que serve out/ SOMENTE sob um subcaminho.
// Usado por `npm run preview`, `verify-export.mjs` e pelo Playwright (ADR 0001).
// Também serve /host.html: página de teste com <iframe sandbox> apontando para o app.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".webmanifest": "application/manifest+json",
  ".wasm": "application/wasm",
  ".zip": "application/zip",
};

/**
 * CSP parecida com a do host estático: inline + próprios; fontes do próprio host ou Google.
 * `wasm-unsafe-eval` e `worker-src blob:` são o que os motores de código pedem (ADR 0011). Sem
 * eles, o exercício aparece como indisponível e o resto da aula funciona.
 */
export const TEST_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-src 'self'",
].join("; ");

const here = path.dirname(fileURLToPath(import.meta.url));
const HOST_TEMPLATE = path.join(here, "..", "e2e", "host.html");

const normalize = (b) => `/${b.replace(/^\/+|\/+$/g, "")}/`.replace(/\/{2,}/g, "/");

/** Subcaminho alternativo servido SEM cabeçalho CORS (prova o fallback de fontes no iframe). */
export const NO_CORS_BASE = "/sem-cors/app/";

/**
 * @param {{ root: string, base: string, csp?: boolean, cors?: boolean }} opts
 * `cors`: envia `Access-Control-Allow-Origin: *` sob `base`. Num iframe sandbox sem
 * allow-same-origin a origem é opaca e fontes exigem CORS; a premissa do briefing ("next/font
 * self-hosted funciona no host") implica um host que libera CORS. NO_CORS_BASE serve o mesmo
 * out/ sem esse cabeçalho, para provar que o app continua utilizável só com fontes de fallback.
 */
export function createServer({ root, base, csp = false, cors = false }) {
  const rootDir = path.resolve(root);
  const normBase = normalize(base);
  return http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const headers = csp ? { "Content-Security-Policy": TEST_CSP } : {};
    const hostPage = url.pathname === "/host.html" || url.pathname === "/host-sem-cors.html";
    if (hostPage && fs.existsSync(HOST_TEMPLATE)) {
      const appBase = url.pathname === "/host.html" ? normBase : NO_CORS_BASE;
      const html = fs
        .readFileSync(HOST_TEMPLATE, "utf8")
        .replaceAll("__APP_URL__", `${appBase}index.html`);
      res.writeHead(200, { "Content-Type": MIME[".html"], ...headers });
      res.end(html);
      return;
    }
    const activeBase = url.pathname.startsWith(NO_CORS_BASE) ? NO_CORS_BASE : normBase;
    if (activeBase === normBase && cors) headers["Access-Control-Allow-Origin"] = "*";
    if (url.pathname === activeBase.slice(0, -1)) {
      res.writeHead(301, { Location: activeBase });
      res.end();
      return;
    }
    if (!url.pathname.startsWith(activeBase)) {
      res.writeHead(404, { "Content-Type": MIME[".txt"] });
      res.end("404 (fora do subcaminho)");
      return;
    }
    let rel = decodeURIComponent(url.pathname.slice(activeBase.length));
    if (rel === "" || rel.endsWith("/")) rel += "index.html";
    const file = path.join(rootDir, rel);
    if (!file.startsWith(rootDir + path.sep) && file !== rootDir) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) {
        res.writeHead(404, { "Content-Type": MIME[".txt"] });
        res.end("404");
        return;
      }
      const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store", ...headers });
      fs.createReadStream(file).pipe(res);
    });
  });
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = arg("base", "/x/y/");
  const port = Number(arg("port", "3211"));
  const root = arg("root", "out");
  const csp = process.argv.includes("--csp");
  const cors = process.argv.includes("--cors");
  const server = createServer({ root, base, csp, cors });
  server.listen(port, "127.0.0.1", () => {
    console.log(
      `serve-out: http://127.0.0.1:${port}${base} (raiz ${root}${csp ? ", com CSP" : ""})`,
    );
  });
  const stop = () => server.close(() => process.exit(0));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
