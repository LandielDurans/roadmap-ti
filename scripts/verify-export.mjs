#!/usr/bin/env node
// Gate do export relativo (ADR 0001 / 02 §2.4 A). Node puro, sem navegador.
// 1) varredura estática de out/; 2) serve out/ só sob /x/y/ e resolve todos os assets.
import fs from "node:fs";
import path from "node:path";
import { createServer } from "./serve-out.mjs";

const outDir = path.resolve(process.argv[2] ?? "out");
const PORT = Number(process.env.VERIFY_PORT ?? 3211);
const BASE = "/x/y/";
const failures = [];
let total = 0;
const fail = (msg) => failures.push(msg);

if (!fs.existsSync(path.join(outDir, "index.html"))) {
  console.error(`verify-export: ${outDir}/index.html não existe. Rode "npm run build" antes.`);
  process.exit(1);
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else yield full;
  }
}

// ---------- 1) Varredura estática ----------
const SCAN_EXT = new Set([".html", ".css", ".js", ".txt", ".json", ".webmanifest", ".svg"]);
const checks = [
  { re: /(?<![\w.\-/])\/_next\//g, msg: "/_next/ absoluto" },
  {
    re: /<(?:script|link|img|source|meta)\b[^>]*\s(?:src|href)=["']\/(?![/#])[^"']*["']/gi,
    msg: "atributo src/href absoluto (começa com /)",
    attr: true,
  },
  { re: /url\(\s*["']?\/(?!\/)/gi, msg: "url() absoluta em CSS", only: ".css" },
  { re: /<script\b[^>]*\ssrc=["']https?:\/\//gi, msg: "<script src> externo" },
  {
    re: /<link\b[^>]*rel=["'](?:stylesheet|preload|icon|modulepreload)["'][^>]*href=["']https?:\/\//gi,
    msg: "<link> externo",
  },
  {
    re: /<link\b[^>]*href=["']https?:\/\/[^"']*["'][^>]*rel=["'](?:stylesheet|preload|icon|modulepreload)["']/gi,
    msg: "<link> externo",
  },
  { re: /<img\b[^>]*\ssrc=["']https?:\/\//gi, msg: "<img src> externo" },
  { re: /fonts\.(?:googleapis|gstatic)\.com/gi, msg: "referência a servidor de fontes externo" },
];
// Num .js, HTML pode ser texto de aula (a saída de um build): só conta se o arquivo existe em out/.
const targetExists = (tag) => {
  const target = /\s(?:src|href)=["']\/([^"'?#]+)/i.exec(tag)?.[1];
  return target !== undefined && fs.existsSync(path.join(outDir, target));
};
for (const file of walk(outDir)) {
  const ext = path.extname(file).toLowerCase();
  if (!SCAN_EXT.has(ext)) continue;
  const rel = path.relative(outDir, file);
  const text = fs.readFileSync(file, "utf8");
  for (const c of checks) {
    if (c.only && c.only !== ext) continue;
    if (c.msg.includes("<") && ![".html"].includes(ext)) continue;
    total++;
    const m = (text.match(c.re) ?? []).filter((t) => !c.attr || ext !== ".js" || targetExists(t));
    if (m.length > 0) fail(`${rel}: ${c.msg} (${m.length}x, ex.: ${m[0].slice(0, 80)})`);
  }
}
const staticFailures = failures.length;

// ---------- 2) Resolução real sob /x/y/ ----------
const server = createServer({ root: outDir, base: BASE });
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const origin = `http://127.0.0.1:${PORT}`;
const seen = new Map();
async function get(url) {
  if (seen.has(url)) return seen.get(url);
  const p = fetch(url).then(async (res) => ({
    status: res.status,
    text: res.ok ? await res.text() : "",
  }));
  seen.set(url, p);
  return p;
}
async function expectOk(url, from) {
  total++;
  const r = await get(url);
  if (r.status !== 200) fail(`${from}: ${url} → HTTP ${r.status}`);
  return r;
}

try {
  // Fora do subcaminho deve dar 404 (prova que nada depende da raiz do host).
  total++;
  const rootRes = await fetch(`${origin}/_next/`);
  if (rootRes.status !== 404)
    fail(`/_next/ na raiz do host respondeu ${rootRes.status} (esperado 404)`);

  for (const docPath of [BASE, `${BASE}index.html`]) {
    const docUrl = `${origin}${docPath}`;
    const doc = await expectOk(docUrl, "documento");
    const refs = new Set();
    for (const m of doc.text.matchAll(
      /<(?:script|link|img|source)\b[^>]*\s(?:src|href)=["']([^"']+)["']/gi,
    ))
      refs.add(m[1]);
    for (const m of doc.text.matchAll(/\.{1,2}\/_next\/[^"'\\\s)]+/g)) refs.add(m[0]);
    const packs = [...doc.text.matchAll(/["'](busca\/[^"'\\]+\.js)\\?["']/g)].map(
      (m) => `./${m[1]}`,
    );
    if (packs.length === 0) fail(`${docPath}: nenhum arquivo de texto da busca no índice`);
    for (const p of packs) refs.add(p);
    if (refs.size === 0) fail(`${docPath}: nenhum asset encontrado (varredura vazia)`);
    const jsFiles = [];
    const cssFiles = [];
    for (const ref of refs) {
      if (/^(?:https?:|data:|#|mailto:)/.test(ref)) continue;
      const url = new URL(ref.replaceAll("&amp;", "&"), docUrl).href;
      const r = await expectOk(url, `${docPath} → ${ref}`);
      if (url.split("?")[0].endsWith(".js")) jsFiles.push({ url, text: r.text });
      if (url.split("?")[0].endsWith(".css")) cssFiles.push({ url, text: r.text });
    }
    for (const css of cssFiles) {
      for (const m of css.text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
        if (/^(?:data:|#)/.test(m[1])) continue;
        await expectOk(new URL(m[1], css.url).href, `CSS ${css.url}`);
      }
    }
    for (const js of jsFiles) {
      for (const m of js.text.matchAll(/["'`](\.\/_next\/[^"'`]+\.(?:js|css|woff2))["'`]/g)) {
        await expectOk(new URL(m[1], docUrl).href, `JS ${js.url}`);
      }
    }
  }
} finally {
  server.close();
}

console.log(
  `verify-export: Total ${total} · OK ${total - failures.length} · Falhas ${failures.length} (estáticas ${staticFailures})`,
);
if (failures.length) {
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(
  "verify-export: 0 referências absolutas, 0 assets externos, 100% dos assets resolvidos sob /x/y/ e /x/y/index.html",
);
