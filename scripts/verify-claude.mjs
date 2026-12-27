#!/usr/bin/env node
// `npm run verify:claude`: gate do pacote dist-claude/ (página hospedada no Claude). Node puro.
// 1) nenhum arquivo nem referência com segmento iniciado por "_"; nada de "_next";
// 2) determinismo/idempotência: empacotar out/ duas vezes dá bytes idênticos a dist-claude/,
//    e reescrever o que já foi reescrito não muda nada;
// 3) serve dist-claude/ num subdiretório arbitrário e resolve todos os assets (HTTP 200),
//    incluindo chunks do runtime do Turbopack e url() do CSS.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  collectRefs,
  hasUnderscoreSegment,
  rewriteRefs,
  underscoreRefs,
} from "./claude-page-lib.mjs";
import { packageClaudePage } from "./package-claude-page.mjs";
import { createServer } from "./serve-out.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dist = path.join(root, "dist-claude");
const outDir = path.join(root, "out");
const PORT = Number(process.env.VERIFY_PORT ?? 3213);
const BASE = "/qualquer/sub/pasta/";
const failures = [];
let total = 0;
const check = (ok, msg) => {
  total++;
  if (!ok) failures.push(msg);
};

if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("verify:claude: dist-claude/index.html não existe. Rode npm run package:claude.");
  process.exit(1);
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else yield path.relative(dist, full).split(path.sep).join("/");
  }
}
const files = [...walk(dist)].sort();
const TEXT = /\.(?:html|js|css|svg|txt|json)$/;

// ---------- 1) caminhos e referências ----------
for (const f of files) {
  check(!hasUnderscoreSegment(f), `arquivo com segmento "_": ${f}`);
  if (!TEXT.test(f)) continue;
  const text = fs.readFileSync(path.join(dist, f), "utf8");
  check(!/(?<![\w$])_next\//.test(text), `${f}: ainda referencia _next/`);
  const bad = underscoreRefs(text);
  check(bad.length === 0, `${f}: referências com "_": ${bad.slice(0, 3).join(", ")}`);
  for (const ref of collectRefs(text, f)) {
    check(files.includes(ref), `${f}: referência a arquivo ausente: ${ref}`);
  }
}
// O nome de um chunk é sorteado e pode começar com "404": só conta a página inteira.
check(
  !files.some((f) => /(^|\/)(404|_not-found)(\.html)?(\/|$)/.test(f)),
  "páginas 404/_not-found no pacote",
);
check(!files.some((f) => f.endsWith(".txt")), "payload RSC .txt no pacote");

// ---------- 2) determinismo e idempotência ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "claude-page-"));
try {
  const again = packageClaudePage({ outDir, destDir: tmp });
  check(again.errors.length === 0, `reempacotar: ${again.errors.join("; ")}`);
  const re = again.files.map((f) => f.path);
  check(JSON.stringify(files) === JSON.stringify(re), "reempacotar gerou outra lista de arquivos");
  for (const f of again.files) {
    const a = fs.readFileSync(path.join(tmp, f.path));
    const b = fs.readFileSync(path.join(dist, f.path));
    check(a.equals(b), `reempacotar mudou bytes de ${f.path}`);
    if (TEXT.test(f.path)) {
      const t = b.toString("utf8");
      check(rewriteRefs(t) === t, `reescrita não idempotente em ${f.path}`);
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------- 3) resolução real sob um subdiretório arbitrário ----------
const server = createServer({ root: dist, base: BASE });
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const origin = `http://127.0.0.1:${PORT}${BASE}`;
try {
  const queue = ["index.html"];
  const seen = new Set(queue);
  while (queue.length) {
    const rel = queue.shift() ?? "";
    const res = await fetch(new URL(rel, origin));
    check(res.status === 200, `${BASE}${rel} → HTTP ${res.status}`);
    if (!res.ok || !TEXT.test(rel)) continue;
    const text = await res.text();
    for (const ref of collectRefs(text, rel)) {
      if (seen.has(ref)) continue;
      seen.add(ref);
      queue.push(ref);
    }
  }
  check(seen.size === files.length, `servidos ${seen.size} de ${files.length} arquivos do pacote`);
} finally {
  server.close();
}

// ---------- 4) limites do host ----------
// 32 MiB por arquivo; 256 arquivos e 64 MiB por envio; resumo da busca com menos de 600 caracteres.
const MIB = 1024 * 1024;
const sizes = files.map((f) => ({ f, size: fs.statSync(path.join(dist, f)).size }));
for (const { f, size } of sizes) check(size <= 32 * MIB, `${f}: ${size} bytes, acima de 32 MiB`);
const search = /<meta name="claude:search" content="([^"]*)"/.exec(
  fs.readFileSync(path.join(dist, "index.html"), "utf8"),
);
check((search?.[1] ?? "").length > 0, "index.html sem o resumo claude:search");
check((search?.[1] ?? "").length < 600, `claude:search com ${search?.[1]?.length} caracteres`);

const bytes = sizes.reduce((s, { size }) => s + size, 0);
const sends = Math.max(Math.ceil(files.length / 256), Math.ceil(bytes / (64 * MIB)));
console.log(
  `verify:claude: Total ${total} · OK ${total - failures.length} · Falhas ${failures.length} · ${files.length} arquivos, ${(bytes / 1024).toFixed(1)} KiB, ${sends} envio(s)`,
);
if (failures.length) {
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(
  `verify:claude: 0 caminhos/referências com "_", reempacotamento idêntico, 100% dos assets resolvidos sob ${BASE}`,
);
