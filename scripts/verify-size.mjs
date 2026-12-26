#!/usr/bin/env node
// `npm run verify:size`: quanto a pessoa baixa antes de escolher um roadmap, e quanto baixa ao abrir
// cada um. Mede o export pronto (out/), com gzip 9. Reprova se (ADR 0013):
//   - a primeira carga passar de BASE + POR_AREA × áreas publicadas;
//   - houver texto de aula ou tópico nos arquivos da primeira carga;
//   - o arquivo de uma área passar de AREA_MAX.
// Primeira carga = index.html mais tudo que ele referencia por <script> e <link>.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { createServer as createVite } from "vite";

const BASE = 430_000;
const POR_AREA = 13_500;
const AREA_MAX = 340_000;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.resolve(root, process.argv[2] ?? "out");
if (!fs.existsSync(path.join(out, "index.html"))) {
  console.error(`verify:size: ${out}/index.html não existe. Rode "npm run build" antes.`);
  process.exit(1);
}

const vite = await createVite({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  cacheDir: path.join(root, "node_modules/.vite-verify-size"),
  resolve: { alias: { "@": path.join(root, "src") } },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});
const { AREAS } = await vite.ssrLoadModule("/src/content/index.ts");
await vite.close();

const gzip = (buf) => zlib.gzipSync(buf, { level: 9 }).length;
const kb = (n) => n.toLocaleString("pt-BR").padStart(10);
const problems = [];

// ---------- primeira carga ----------
const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
const refs = new Set(["index.html"]);
for (const m of html.matchAll(/<(?:script|link)\b[^>]*\s(?:src|href)=["']([^"']+)["']/gi)) {
  const ref = (m[1] ?? "").split(/[?#]/)[0] ?? "";
  if (ref && !/^(?:https?:|data:)/.test(ref)) refs.add(path.posix.normalize(ref));
}
const first = [...refs].map((rel) => {
  const buf = fs.readFileSync(path.join(out, rel));
  return { rel, size: gzip(buf), text: /\.(?:html|js)$/.test(rel) ? buf.toString("utf8") : "" };
});
const total = first.reduce((n, f) => n + f.size, 0);
const max = BASE + POR_AREA * AREAS.length;
console.log("primeira carga (gzip):");
for (const f of first.toSorted((a, b) => b.size - a.size)) console.log(`${kb(f.size)}  ${f.rel}`);
console.log(`${kb(total)}  total · teto ${kb(max).trim()} com ${AREAS.length} áreas`);
if (total > max) problems.push(`primeira carga passou do teto em ${total - max} bytes`);

// ---------- conteúdo de cada área ----------
/** Um trecho sem aspas, crase nem quebra: aparece igual no arquivo gerado. */
const sample = (text) => /[\p{L}\p{N} ,.:;()]{40,}/u.exec(text)?.[0].trim() ?? null;
const dir = path.join(out, "_next/static/chunks");
const chunks = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => ({ f, text: fs.readFileSync(path.join(dir, f), "utf8") }));
console.log("conteúdo por área (gzip):");
for (const { area, topics } of AREAS) {
  const samples = topics.map((t) => sample(t.why)).filter(Boolean);
  const leaked = first.filter((f) => samples.some((s) => f.text.includes(s)));
  const own = chunks.filter((c) => samples.some((s) => c.text.includes(s)));
  const size = own.reduce((n, c) => n + gzip(c.text), 0);
  const initial = leaked.length > 0 ? "na primeira carga" : "sob demanda";
  console.log(`${kb(size)}  ${area.id} (${own.length} arquivo(s), ${initial})`);
  if (own.length === 0) problems.push(`${area.id}: o texto dos tópicos não está em nenhum arquivo`);
  for (const f of leaked)
    problems.push(`${area.id}: texto de tópico em ${f.rel}, na primeira carga`);
  if (size > AREA_MAX) problems.push(`${area.id}: ${size} bytes, acima de ${AREA_MAX}`);
}

// ---------- texto da busca: só informa, desce quando a pessoa digita ----------
const packs = fs.readdirSync(path.join(out, "busca"));
const packed = packs.reduce((n, f) => n + gzip(fs.readFileSync(path.join(out, "busca", f))), 0);
console.log(`${kb(packed)}  texto da busca (${packs.length} arquivos)`);

for (const p of problems) console.error(`  ✗ ${p}`);
console.log(problems.length ? `verify:size: ${problems.length} falha(s)` : "verify:size: OK");
process.exit(problems.length ? 1 : 0);
