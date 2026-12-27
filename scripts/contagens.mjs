#!/usr/bin/env node
// `npm run readme:contagens`: refaz a tabela "O que tem dentro" do README a partir do conteúdo, uma
// linha por roadmap publicado. Conflito de merge na tabela se resolve rodando de novo.
// `-- --print` só mostra na tela.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const START = "<!-- contagens:início (gerado por npm run readme:contagens) -->";
const END = "<!-- contagens:fim -->";

const vite = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  cacheDir: path.join(root, "node_modules/.vite-contagens"),
  resolve: { alias: { "@": path.join(root, "src") } },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});
const { AREAS } = await vite.ssrLoadModule("/src/content/index.ts");
const { LESSON_LOADERS } = await vite.ssrLoadModule("/src/content/lessons/loaders.ts");
const { lessonExercises } = await vite.ssrLoadModule("/src/domain/lesson.ts");
const { CONTENT_REVISION_LABEL } = await vite.ssrLoadModule("/src/content/meta.ts");
const lessons = (await Promise.all(Object.values(LESSON_LOADERS).map((load) => load()))).flatMap(
  (m) => m.LESSONS,
);
await vite.close();

const sum = (list, of) => list.reduce((n, x) => n + of(x), 0);
/** [título, conta de uma área] */
const COLUMNS = [
  ["Fases", (a) => a.phases.length],
  ["Trilhas", (a) => a.tracks.length],
  ["Tópicos", (a) => a.topics.length],
  ["Subtópicos", (a) => sum(a.topics, (t) => t.subtopics.length)],
  ["Horas", (a) => sum(a.topics, (t) => t.hours)],
  ["Essenciais (h)", (a) => sum(a.topics, (t) => (t.priority === "essencial" ? t.hours : 0))],
  ["Projetos", (a) => a.projects.length],
  ["Perguntas", (a) => a.questions.length],
  ["Termos", (a) => a.glossary.length],
  ["Cursos", (a) => a.courses.length],
  ["Aulas", (a) => lessonsOf(a).length],
  ["Exercícios", (a) => sum(lessonsOf(a), (l) => lessonExercises(l).length)],
];
function lessonsOf(a) {
  const ids = new Set(a.topics.map((t) => t.id));
  return lessons.filter((l) => ids.has(l.topicId));
}

const rows = AREAS.map((a) => [a.area.short, ...COLUMNS.map(([, count]) => count(a))]);
const totals = COLUMNS.map((_, i) => sum(rows, (r) => r[i + 1]));
if (rows.length === 0 || totals.some((n) => n === 0)) {
  console.error("contagens: alguma coluna deu zero no site inteiro", totals);
  process.exit(1);
}
const cell = (v) => (typeof v === "number" ? v.toLocaleString("pt-BR") : v);
const table = [
  ["Roadmap", ...COLUMNS.map(([title]) => title)],
  ...rows,
  ["**Total**", ...totals],
].map((r) => r.map(cell));
const widths = table[0].map((_, i) => Math.max(...table.map((r) => r[i].length)));
const line = (r) =>
  `| ${r.map((c, i) => (i ? c.padStart(widths[i]) : c.padEnd(widths[i]))).join(" | ")} |`;
const rule = `| ${widths.map((w, i) => (i ? `${"-".repeat(w - 1)}:` : "-".repeat(w))).join(" | ")} |`;
const [head, ...body] = table.map(line);
const text = [
  START,
  `${AREAS.length} roadmaps publicados. Revisão do conteúdo: ${CONTENT_REVISION_LABEL}.`,
  "",
  head,
  rule,
  ...body,
  END,
].join("\n");

if (process.argv.includes("--print")) console.log(text);
else {
  const file = path.join(root, "README.md");
  const readme = fs.readFileSync(file, "utf8");
  const [from, to] = [readme.indexOf(START), readme.indexOf(END)];
  if (from < 0 || to < from) {
    console.error("contagens: o README não tem as marcas de início e fim da tabela");
    process.exit(1);
  }
  fs.writeFileSync(file, readme.slice(0, from) + text + readme.slice(to + END.length));
  console.log(`contagens: README com ${rows.length} roadmaps`);
}
