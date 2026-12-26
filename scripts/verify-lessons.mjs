#!/usr/bin/env node
// `npm run verify:lessons`: abre o site exportado (out/) no Chromium e resolve os exercícios de
// código e de web como uma pessoa faria. O ponto de partida precisa reprovar e a solução, passar.
// Pega o que os testes em Node não veem: aula que a página não encontra, editor que não carrega,
// motor barrado pelo CSP.
//   npm run build && npm run verify:lessons            todas as aulas
//   npm run build && npm run verify:lessons -- <id>…   só estas
//   … -- --capturas <pasta>                            grava um PNG por exercício resolvido
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer as createVite } from "vite";
import { createServer } from "./serve-out.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const at = args.indexOf("--capturas");
const shots = at >= 0 ? path.resolve(args.splice(at, 2)[1] ?? "capturas") : null;
const TABS = 4;
const BASE = "/x/y/";

if (!fs.existsSync(path.join(root, "out/index.html"))) {
  console.error("verify:lessons: não há out/. Rode npm run build antes.");
  process.exit(2);
}

const vite = await createVite({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  cacheDir: path.join(root, "node_modules/.vite-verify-lessons"),
  resolve: { alias: { "@": path.join(root, "src") } },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});
const { LESSON_LOADERS } = await vite.ssrLoadModule("/src/content/lessons/loaders.ts");
const { lessonExercises } = await vite.ssrLoadModule("/src/domain/lesson.ts");
const lessons = (await Promise.all(Object.values(LESSON_LOADERS).map((load) => load())))
  .flatMap((m) => m.LESSONS)
  .filter((l) => args.length === 0 || args.includes(l.topicId));
await vite.close();

const unknown = args.filter((id) => !lessons.some((l) => l.topicId === id));
const jobs = lessons
  .map((lesson) => ({
    lesson,
    todo: lessonExercises(lesson).filter((e) => e.kind === "codigo" || e.kind === "web"),
  }))
  .filter((j) => j.todo.length > 0);
const total = jobs.reduce((n, j) => n + j.todo.length, 0);

const server = createServer({ root: path.join(root, "out"), base: BASE, csp: true });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
if (shots) fs.mkdirSync(shots, { recursive: true });

const problems = unknown.map((id) => `${id}: não há aula com este id`);
let done = 0;

/** Clica em Verificar e espera o veredito. */
async function verify(card) {
  await card.getByRole("button", { name: /^Verificar/ }).click();
  const say = card.locator(".ide-say");
  await say.filter({ hasNotText: /^(Verificando…)?$/ }).waitFor({ timeout: 60_000 });
  return (await say.innerText()).trim();
}

async function solve(page, e) {
  const title = e.title.replaceAll("`", "");
  const card = page
    .locator(".ex")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) })
    .first();
  await card.scrollIntoViewIfNeeded({ timeout: 10_000 });
  await card.locator(".cm-content:visible").first().waitFor({ timeout: 20_000 });
  const before = await verify(card);
  if (/^Tudo certo/.test(before)) return "o ponto de partida já passa";
  const parts = e.kind === "web" ? e.editable.map((f) => [f, e.solution[f]]) : [[null, e.solution]];
  for (const [file, code] of parts) {
    const tab = file ? card.getByRole("tab", { name: new RegExp(`^${file}`, "i") }) : null;
    if (tab && (await tab.count()) > 0) await tab.first().click();
    await card.locator(".cm-content:visible").first().click();
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(code);
  }
  const after = await verify(card);
  if (!/^Tudo certo/.test(after)) return `a solução não passa: ${after}`;
  await card.getByText("Resolvido").first().waitFor({ timeout: 5_000 });
  if (shots) await card.screenshot({ path: path.join(shots, `${e.id}.png`) });
  return null;
}

async function run({ lesson, todo }) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: "dark",
  });
  page.on("pageerror", (err) => {
    // Dentro da prévia o erro é do código do exercício, às vezes de propósito.
    if (err.stack?.includes("about:srcdoc")) return;
    problems.push(`${lesson.topicId}: erro na página: ${err.message}`);
  });
  await page.goto(`${origin}${BASE}#topico-${lesson.topicId}`);
  await page.locator("html[data-hydrated='true']").waitFor();
  for (const e of todo) {
    const why = await solve(page, e).catch((err) => String(err.message).split("\n")[0]);
    done++;
    if (why) problems.push(`${lesson.topicId} · ${e.id}: ${why}`);
  }
  await page.close();
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: TABS }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await run(job);
  }),
);
await browser.close();
server.close();
for (const p of problems) console.log(`  ✘ ${p}`);
console.log(
  `verify:lessons: ${jobs.length} aula(s) · ${done} de ${total} exercício(s) de código · problemas ${problems.length}`,
);
process.exit(problems.length > 0 ? 1 : 0);
