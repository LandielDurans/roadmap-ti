#!/usr/bin/env node
// Pós-build: torna relativos todos os caminhos de assets em out/ (ADR 0001). Idempotente.
import fs from "node:fs";
import path from "node:path";
import { depthOf, relativizeCss, relativizeHtml, relativizeJs } from "./relativize-lib.mjs";

const outDir = path.resolve(process.argv[2] ?? "out");
if (!fs.existsSync(outDir)) {
  console.error(`relativize: pasta ${outDir} não existe (rode next build antes).`);
  process.exit(1);
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const exists = (p) => {
  const clean = decodeURIComponent(p);
  const full = path.join(outDir, clean);
  return full.startsWith(outDir) && fs.existsSync(full) && fs.statSync(full).isFile();
};

let changed = 0;
let scanned = 0;
for (const file of walk(outDir)) {
  const rel = path.relative(outDir, file);
  const ext = path.extname(file).toLowerCase();
  if (![".html", ".txt", ".json", ".css", ".js", ".webmanifest"].includes(ext)) continue;
  scanned++;
  const before = fs.readFileSync(file, "utf8");
  let after = before;
  if (ext === ".css") after = relativizeCss(before, rel);
  else if (ext === ".js") after = relativizeJs(before);
  else after = relativizeHtml(before, depthOf(rel), exists);
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed++;
  }
}
console.log(`relativize: ${scanned} arquivos analisados, ${changed} alterados em ${outDir}`);
