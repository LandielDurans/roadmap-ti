#!/usr/bin/env node
// `npm run lessons:index`: refaz os índices das aulas a partir das pastas.
//   src/content/lessons/<área>/<fase>/<tópico>.ts   → escrito à mão, exporta `lesson`
//   src/content/lessons/<área>/<fase>/index.ts      → gerado: aulas da fase
//   src/content/lessons/loaders.ts                  → gerado: um import() por fase
// Com `--check` só confere, sem gravar (usado por lessons.test.ts).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/content/lessons");
const HEAD = "// Gerado por `npm run lessons:index`. Não edite.\n";
/** `<tópico>.proofs.ts` só serve aos testes: não entra no site. */
const isLesson = (f) => f.endsWith(".ts") && f !== "index.ts" && !f.endsWith(".proofs.ts");
const dirs = (p) =>
  fs
    .readdirSync(p, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

/** Caminho relativo a ROOT → conteúdo esperado. */
export function expectedFiles(root = ROOT) {
  const out = new Map();
  const phases = [];
  for (const area of dirs(root))
    for (const phase of dirs(path.join(root, area))) {
      const topics = fs
        .readdirSync(path.join(root, area, phase))
        .filter(isLesson)
        .map((f) => f.slice(0, -3))
        .sort();
      if (topics.length === 0) continue;
      phases.push([phase, `./${area}/${phase}`]);
      out.set(
        `${area}/${phase}/index.ts`,
        `${HEAD}import type { Lesson } from "@/domain/lesson";\n${topics
          .map((t, i) => `import { lesson as l${i} } from "./${t}";\n`)
          .join("")}\nexport const LESSONS: readonly Lesson[] = [${topics
          .map((_, i) => `l${i}`)
          .join(", ")}];\n`,
      );
    }
  const topicIds = phases.flatMap(([phase, dir]) =>
    fs
      .readdirSync(path.join(root, dir))
      .filter(isLesson)
      .map((f) => [f.slice(0, -3), phase]),
  );
  out.set(
    "loaders.ts",
    `${HEAD}import type { Lesson } from "@/domain/lesson";\n\ntype Loader = () => Promise<{ LESSONS: readonly Lesson[] }>;\n/** Aulas de cada fase, baixadas juntas. */\nexport const LESSON_LOADERS: Readonly<Record<string, Loader>> = {\n${phases
      .map(([phase, dir]) => `  "${phase}": () => import("${dir}"),\n`)
      .join(
        "",
      )}};\n/** Tópicos que já têm aula. */\nexport const LESSON_TOPICS: ReadonlySet<string> = new Set([\n${topicIds
      .map(([t]) => `  "${t}",\n`)
      .join("")}]);\n`,
  );
  return out;
}

const norm = (s) => s.replace(/\s+/g, "").replace(/,(?=[\]}])/g, "");
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const [rel, content] of expectedFiles()) {
    const file = path.join(ROOT, rel);
    const now = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    // Compara sem espaços: o formatador pode quebrar linhas.
    if (norm(now) === norm(content)) continue;
    stale++;
    if (check) console.error(`desatualizado: src/content/lessons/${rel}`);
    else fs.writeFileSync(file, content);
  }
  if (check && stale) process.exit(1);
  console.log(
    check ? "índices das aulas em dia" : `índices das aulas: ${stale} arquivo(s) gravado(s)`,
  );
}
