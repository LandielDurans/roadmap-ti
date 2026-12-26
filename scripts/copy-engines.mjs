#!/usr/bin/env node
// Publica os motores de Python e SQL (ADR 0011): copia de node_modules para public/motores/, de
// onde o Next serve no `next dev` e leva para out/ no build. A pasta é gerada, fora do git.
//
// Os nomes levam a versão, então o host pode guardar em cache para sempre. Quem baixa é a página,
// com `fetch` de caminho relativo, só no primeiro uso (src/engines/{python,sql}).
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
/** Pasta do pacote, sem depender de o `exports` dele liberar o package.json. */
const pkgDir = (name) => {
  for (const base of require.resolve.paths(name) ?? []) {
    const dir = path.join(base, name);
    if (fs.existsSync(path.join(dir, "package.json"))) return dir;
  }
  throw new Error(`copy-engines: pacote ${name} não instalado. Rode npm ci.`);
};
const versionOf = (dir) =>
  JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).version;

/**
 * Embrulha um módulo ES numa função: dois módulos num arquivo só, que roda em worker clássico
 * (worker de módulo não nasce a partir de `blob:` dentro do iframe isolado).
 */
export function wrapModule(source, name, exportRe) {
  const text = source.replace(/^\/\/# sourceMappingURL=.*$/m, "");
  const m = exportRe.exec(text);
  if (!m?.[1]) throw new Error(`copy-engines: o ${name} mudou de formato (export não encontrado).`);
  const body = text.replace(exportRe, "").replaceAll("import.meta.url", "globalThis.location.href");
  return `const ${name}=(()=>{"use strict";${body}\nreturn ${m[1]}})();\n`;
}

/** Carregador e núcleo do Pyodide num texto só, que define `__carregarPyodide` e `__criarPyodide`. */
export function pyodideBundle(loader, core, version) {
  return [
    `/* Pyodide ${version}. Licença MPL-2.0. Código-fonte: https://github.com/pyodide/pyodide\n`,
    "   Junção de pyodide.mjs e pyodide.asm.mjs: mudam só a exportação e import.meta.url. */\n",
    wrapModule(loader, "__carregarPyodide", /export\s*\{\s*(\w+) as loadPyodide[^}]*\};?/),
    wrapModule(core, "__criarPyodide", /export default (\w+);?/),
  ].join("");
}

/** Caminho relativo a public/motores/ → conteúdo. */
export function engineFiles() {
  const py = pkgDir("pyodide");
  const sql = pkgDir("sql.js");
  const pyV = versionOf(py);
  const sqlV = versionOf(sql);
  const read = (dir, file) => fs.readFileSync(path.join(dir, file));
  const pyDir = `pyodide-${pyV}`;
  const sqlDir = `sqljs-${sqlV}`;
  return new Map([
    [
      `${pyDir}/pyodide.js`,
      Buffer.from(
        pyodideBundle(
          read(py, "pyodide.mjs").toString("utf8"),
          read(py, "pyodide.asm.mjs").toString("utf8"),
          pyV,
        ),
      ),
    ],
    [`${pyDir}/pyodide.asm.wasm`, read(py, "pyodide.asm.wasm")],
    [`${pyDir}/python_stdlib.zip`, read(py, "python_stdlib.zip")],
    [`${sqlDir}/sql-wasm.js`, read(sql, "dist/sql-wasm-browser.js")],
    [`${sqlDir}/sql-wasm.wasm`, read(sql, "dist/sql-wasm-browser.wasm")],
    ["LICENCAS.html", Buffer.from(licenses(pyV, sqlV, read(sql, "LICENSE").toString("utf8")))],
  ]);
}

const licenses = (pyV, sqlV, sqlLicense) => `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Licenças dos motores de código</title>
<style>:root{color-scheme:dark}body{max-width:70ch;margin:32px auto;padding:0 16px;font:16px/1.6 system-ui,sans-serif}pre{white-space:pre-wrap;font-size:14px}</style>
<h1>Licenças dos motores de código</h1>
<p>Este site serve estes programas de terceiros para rodar os exercícios no seu navegador.</p>
<h2>Pyodide ${pyV}</h2>
<p>Licença: <a href="https://www.mozilla.org/MPL/2.0/">Mozilla Public License 2.0</a>.
Código-fonte: <a href="https://github.com/pyodide/pyodide/tree/${pyV}">github.com/pyodide/pyodide</a>.</p>
<p>Inclui o CPython e a biblioteca padrão, sob a
<a href="https://docs.python.org/3/license.html">Python Software Foundation License 2.0</a>.</p>
<p>Arquivos: pyodide.asm.wasm e python_stdlib.zip, sem mudança, e pyodide.js, que junta pyodide.mjs e
pyodide.asm.mjs. Na junção mudam só a forma de exportar e o endereço em import.meta.url.</p>
<h2>sql.js ${sqlV}</h2>
<p>Código-fonte: <a href="https://github.com/sql-js/sql.js">github.com/sql-js/sql.js</a>.
Inclui o SQLite, de <a href="https://www.sqlite.org/copyright.html">domínio público</a>.</p>
<p>Arquivos: sql-wasm.js e sql-wasm.wasm, sem mudança.</p>
<pre>${sqlLicense.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>
</html>
`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dest = path.join(root, "public", "motores");
  const files = engineFiles();
  let written = 0;
  // Versão antiga não pode sobrar: iria inteira para o out/.
  const keep = new Set([...files.keys()].map((f) => f.split("/")[0]));
  if (fs.existsSync(dest))
    for (const e of fs.readdirSync(dest))
      if (!keep.has(e)) fs.rmSync(path.join(dest, e), { recursive: true });
  for (const [rel, content] of files) {
    const file = path.join(dest, rel);
    if (fs.existsSync(file) && fs.readFileSync(file).equals(content)) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    written++;
  }
  const total = [...files.values()].reduce((n, b) => n + b.length, 0);
  console.log(
    `copy-engines: ${files.size} arquivos, ${(total / 1024 / 1024).toFixed(1)} MiB em public/motores/ (${written} gravados)`,
  );
}
