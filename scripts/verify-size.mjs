#!/usr/bin/env node
// `npm run verify:size`: quanto a pessoa baixa antes de escolher um roadmap, e quanto baixa ao abrir
// cada um. Mede o export pronto (out/), com gzip 9. Reprova se (ADR 0013):
//   - a primeira carga passar de BASE + POR_AREA × áreas publicadas;
//   - houver texto de aula ou de qualquer coleção de uma área nos arquivos da primeira carga;
//   - o arquivo de uma área passar de AREA_MAX;
//   - a medida não achar scripts no HTML, ou somar pouco demais para ser verdade.
// Primeira carga = index.html mais tudo que ele referencia por <script> e <link>.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { createServer as createVite } from "vite";

const BASE = 430_000;
// Áreas de 14 fases (~82–84 tópicos, Companion e tema) somam ~16–20 KB na primeira carga.
const POR_AREA = 16_000;
const AREA_MAX = 340_000;
/** Abaixo disto a medida não viu os arquivos; o site não ficou leve de repente. */
const PISO = 250_000;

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
const { LESSON_LOADERS } = await vite.ssrLoadModule("/src/content/lessons/loaders.ts");
const lessons = new Map();
for (const [phase, load] of Object.entries(LESSON_LOADERS))
  lessons.set(phase, (await load()).LESSONS);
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
if (!first.some((f) => f.rel.endsWith(".js")))
  problems.push("nenhum <script> achado no index.html: a medida não vale");
if (total < PISO) problems.push(`primeira carga abaixo de ${PISO} bytes: a medida não vale`);

// ---------- conteúdo de cada área ----------
/** Um trecho sem aspas, crase nem quebra: aparece igual no arquivo gerado. */
// Mede depois do trim: "FF" seguido de espaços (saída do pytest) viraria só "FF", que está em todo arquivo.
const sample = (text) =>
  (text.match(/[\p{L}\p{N} ,.:;()]{40,}/gu) ?? [])
    .map((t) => t.trim())
    .find((t) => t.length >= 40) ?? null;
/** Todo texto de dentro de um valor. */
const strings = (v) =>
  typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
/** O que só pode descer sob demanda, por coleção. Títulos ficam de fora: eles estão no índice. */
const ON_DEMAND = {
  tópico: (a) => a.topics.flatMap((t) => [t.why, t.challenge]),
  projeto: (a) => a.projects.map((p) => p.proves),
  pergunta: (a) => a.questions.flatMap((q) => q.answer),
  glossário: (a) => a.glossary.map((g) => g.definition),
  cargo: (a) => a.roles.map((r) => r.description),
  curso: (a) => a.courses.map((c) => c.focus),
  checklist: (a) => a.checklist.map((c) => c.why ?? ""),
  aula: (a) => a.phases.flatMap((p) => strings(lessons.get(p.id) ?? [])),
};
const dir = path.join(out, "_next/static/chunks");
const chunks = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => ({ f, text: fs.readFileSync(path.join(dir, f), "utf8") }));
console.log("conteúdo por área (gzip):");
for (const content of AREAS) {
  const { area, topics } = content;
  const samples = topics.map((t) => sample(t.why)).filter(Boolean);
  const leaked = Object.entries(ON_DEMAND).flatMap(([kind, read]) => {
    const texts = [...new Set(read(content).map(sample).filter(Boolean))];
    return first
      .filter((f) => texts.some((s) => f.text.includes(s)))
      .map(({ rel }) => ({ kind, rel }));
  });
  const own = chunks.filter((c) => samples.some((s) => c.text.includes(s)));
  const size = own.reduce((n, c) => n + gzip(c.text), 0);
  const initial = leaked.length > 0 ? "na primeira carga" : "sob demanda";
  console.log(`${kb(size)}  ${area.id} (${own.length} arquivo(s), ${initial})`);
  if (own.length === 0) problems.push(`${area.id}: o texto dos tópicos não está em nenhum arquivo`);
  for (const { kind, rel } of leaked)
    problems.push(`${area.id}: texto de ${kind} em ${rel}, na primeira carga`);
  if (size > AREA_MAX) problems.push(`${area.id}: ${size} bytes, acima de ${AREA_MAX}`);
}

// ---------- texto da busca: só informa, desce quando a pessoa digita ----------
const packs = fs.readdirSync(path.join(out, "busca"));
const packed = packs.reduce((n, f) => n + gzip(fs.readFileSync(path.join(out, "busca", f))), 0);
console.log(`${kb(packed)}  texto da busca (${packs.length} arquivos)`);

for (const p of problems) console.error(`  ✗ ${p}`);
console.log(problems.length ? `verify:size: ${problems.length} falha(s)` : "verify:size: OK");
process.exit(problems.length ? 1 : 0);
