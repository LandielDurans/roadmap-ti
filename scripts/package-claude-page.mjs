#!/usr/bin/env node
// `npm run package:claude`: gera dist-claude/ a partir de out/ para publicar como página
// hospedada no Claude (o host recusa caminhos com segmento iniciado por "_").
// - copia só index.html + o fecho transitivo de assets que ele referencia;
// - descarta 404*, _not-found/, __next.*.txt, index.txt e os manifests _*.js (não usados
//   pela rota única com hash; o e2e prova zero requisições falhas sem eles);
// - renomeia _next/ → assets/ e reescreve as referências (HTML, JS, CSS, runtime Turbopack);
// - determinístico e idempotente (recria a pasta do zero; mesma entrada → mesmos bytes);
// - exit ≠ 0 se sobrar arquivo ou referência com segmento iniciado por "_", ou referência
//   para arquivo inexistente.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  collectRefs,
  hasUnderscoreSegment,
  mapPath,
  rewriteRefs,
  underscoreRefs,
} from "./claude-page-lib.mjs";

const TEXT_EXT = new Set([".html", ".js", ".css", ".svg", ".txt", ".json"]);

function* walk(dir, base = dir) {
  for (const e of fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full, base);
    else yield path.relative(base, full).split(path.sep).join("/");
  }
}

/**
 * @param {{ outDir: string, destDir: string }} opts
 * @returns {{ files: { path: string, bytes: number, sha256: string }[], dropped: string[], errors: string[] }}
 */
export function packageClaudePage({ outDir, destDir }) {
  const errors = [];
  if (!fs.existsSync(path.join(outDir, "index.html"))) {
    return {
      files: [],
      dropped: [],
      errors: [`${outDir}/index.html não existe: rode npm run build`],
    };
  }
  const all = [...walk(outDir)];
  // Mapa: caminho publicado → caminho em out/
  const byPublished = new Map(all.map((rel) => [mapPath(rel), rel]));

  // Fecho transitivo a partir do index.html
  const keep = new Set(["index.html"]);
  const queue = ["index.html"];
  const contents = new Map();
  while (queue.length) {
    const pub = queue.shift();
    const src = byPublished.get(pub);
    if (!src) {
      errors.push(`referência a arquivo inexistente: ${pub}`);
      continue;
    }
    const ext = path.extname(pub).toLowerCase();
    if (!TEXT_EXT.has(ext)) continue;
    const text = rewriteRefs(fs.readFileSync(path.join(outDir, src), "utf8"));
    contents.set(pub, text);
    for (const ref of collectRefs(text, pub)) {
      if (keep.has(ref)) continue;
      keep.add(ref);
      queue.push(ref);
    }
  }

  const dropped = all.filter((rel) => !keep.has(mapPath(rel))).sort();

  fs.rmSync(destDir, { recursive: true, force: true });
  const files = [];
  for (const pub of [...keep].sort()) {
    const src = byPublished.get(pub);
    if (!src) continue;
    if (hasUnderscoreSegment(pub)) errors.push(`arquivo com segmento iniciado por "_": ${pub}`);
    const dest = path.join(destDir, pub);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const text = contents.get(pub);
    const buf = text === undefined ? fs.readFileSync(path.join(outDir, src)) : Buffer.from(text);
    if (text !== undefined) {
      for (const bad of underscoreRefs(text)) errors.push(`referência com "_" em ${pub}: ${bad}`);
    }
    fs.writeFileSync(dest, buf);
    files.push({
      path: pub,
      bytes: buf.length,
      sha256: crypto.createHash("sha256").update(buf).digest("hex"),
    });
  }
  return { files, dropped, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const outDir = path.resolve(root, process.argv[2] ?? "out");
  const destDir = path.resolve(root, process.argv[3] ?? "dist-claude");
  const r = packageClaudePage({ outDir, destDir });
  const total = r.files.reduce((s, f) => s + f.bytes, 0);
  for (const e of r.errors) console.error(`package:claude ERRO ${e}`);
  console.log(
    `package:claude: ${r.files.length} arquivos, ${(total / 1024).toFixed(1)} KiB em ${path.relative(root, destDir)}/ · descartados ${r.dropped.length} de out/: ${r.dropped.join(", ")}`,
  );
  process.exit(r.errors.length > 0 ? 1 : 0);
}
