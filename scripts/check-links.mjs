#!/usr/bin/env node
// Checagem manual (usa rede) dos links do conteúdo: `npm run links:check`.
// Não roda no `check`/CI: sites oficiais bloqueiam robôs (403) e isso não é erro do conteúdo.
// Só parte do conteúdo: `node scripts/check-links.mjs src/content/areas/ia` (arquivo ou pasta).
// Extrai as URLs dos arquivos de conteúdo por regex (url: "https://...") e testa HEAD → GET.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT_DIR = path.join(ROOT, "src", "content");
const TIMEOUT_MS = Number(process.env.LINKS_TIMEOUT ?? 15000);
const CONCURRENCY = Number(process.env.LINKS_CONCURRENCY ?? 6);
const UA = "Mozilla/5.0 (compatible; roadmap-link-check/1.0)";

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return e.name.endsWith(".ts") && !e.name.endsWith(".test.ts") ? [p] : [];
  });
}

const targets = process.argv.slice(2).map((a) => path.resolve(a));
const inTargets = (file) =>
  targets.length === 0 || targets.some((t) => file === t || file.startsWith(t + path.sep));

const urls = new Map();
for (const file of walk(CONTENT_DIR).filter(inTargets)) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(/url:\s*"(https:\/\/[^"]+)"/g)) {
    const list = urls.get(m[1]) ?? [];
    list.push(path.relative(ROOT, file));
    urls.set(m[1], list);
  }
}

if (targets.length > 0 && urls.size === 0) {
  console.error(`links:check: nenhuma URL em ${process.argv.slice(2).join(", ")} (caminho certo?)`);
  process.exit(2);
}

/** O site respondeu 200, mas em uma página bem mais rasa que a pedida: costuma ser a capa. */
function strayed(url, final) {
  const parts = (u) => new URL(u).pathname.split("/").filter(Boolean);
  return parts(url).length - parts(final).length >= 2;
}

async function probe(url) {
  for (const method of ["HEAD", "GET"]) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(url, {
        method,
        redirect: "follow",
        signal: ctrl.signal,
        headers: { "user-agent": UA, accept: "text/html,application/pdf,*/*" },
      });
      clearTimeout(t);
      if (r.ok)
        return { url, status: r.status, ok: true, final: strayed(url, r.url) ? r.url : null };
      if (method === "GET") return { url, status: r.status, ok: false };
    } catch (e) {
      clearTimeout(t);
      if (method === "GET")
        return { url, status: e.name === "AbortError" ? "timeout" : "erro", ok: false };
    }
  }
  return { url, status: "erro", ok: false };
}

const queue = [...urls.keys()];
const results = [];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) {
      const url = queue.shift();
      if (url) results.push(await probe(url));
    }
  }),
);

const failed = results.filter((r) => !r.ok).sort((a, b) => a.url.localeCompare(b.url));
const blocked = failed.filter((r) => r.status === 403 || r.status === 429 || r.status === 999);
const broken = failed.filter((r) => !blocked.includes(r));
for (const r of broken)
  console.log(`QUEBRADO ${r.status} ${r.url} (${urls.get(r.url)?.join(", ")})`);
for (const r of blocked)
  console.log(`BLOQUEIO ${r.status} ${r.url} (provável bloqueio de robô; conferir no navegador)`);
const stray = results.filter((r) => r.final).sort((a, b) => a.url.localeCompare(b.url));
for (const r of stray)
  console.log(
    `DESVIO ${r.url} → ${r.final} (respondeu, mas em outra página; conferir no navegador)`,
  );
console.log(
  `links:check: ${results.length} URLs únicas · OK ${results.length - failed.length} · bloqueio de robô ${blocked.length} · a revisar ${broken.length} · desvio ${stray.length}`,
);
process.exit(broken.length > 0 ? 1 : 0);
