// Empacotamento do export (out/) como página hospedada no Claude. Funções puras, sem
// dependências; testadas em scripts/claude-page-lib.test.mjs.
//
// O host recusa qualquer caminho publicado com segmento iniciado por "_" (nomes reservados ao
// servidor). O export do Next tem `_next/`, `_not-found/`, `__next.*.txt` e `_buildManifest.js`.
// Para a rota única com roteamento por hash, só são necessários o index.html e os assets que ele
// referencia (direta ou transitivamente). `_next/` vira `assets/`.
import path from "node:path";

export const ASSET_DIR = "assets";
const NEXT_DIR = "_next";

/** Segmento de caminho iniciado por "_" (proibido no host). */
export function hasUnderscoreSegment(relPath) {
  return relPath
    .split(/[\\/]/)
    .filter(Boolean)
    .some((seg) => seg.startsWith("_"));
}

/** Caminho de out/ → caminho publicado (só `_next/` muda de nome). */
export function mapPath(relPath) {
  const norm = relPath.split(path.sep).join("/");
  return norm.startsWith(`${NEXT_DIR}/`) ? `${ASSET_DIR}/${norm.slice(NEXT_DIR.length + 1)}` : norm;
}

/**
 * Reescreve referências a `_next/` (com ou sem `./`/`../`, em HTML, JS, CSS e no payload RSC
 * embutido) para `assets/`. Não toca identificadores como `self.__next_f` nem textos como
 * "'_next' folder": exige `_next/` sem caractere de identificador antes.
 * Idempotente: depois da primeira passada não sobra `_next/` para trocar.
 */
export function rewriteRefs(text) {
  return text.replace(/(?<![\w$])_next\//g, `${ASSET_DIR}/`);
}

/**
 * Referências locais a arquivos dentro de um texto já reescrito, normalizadas para caminhos
 * relativos à raiz do pacote. `fileRel` é o caminho do arquivo que contém o texto (para
 * resolver `url(../media/x)` em CSS). Também acha os caminhos "static/chunks/..." que o
 * runtime do Turbopack resolve contra a base `./assets/`.
 */
export function collectRefs(text, fileRel) {
  const refs = new Set();
  const dir = path.posix.dirname(fileRel);
  // ./assets/static/..., ../assets/static/... O Next só publica arquivos em `_next/static/`; um
  // `assets/index-abc.js` solto é texto de aula (a saída de um build, por exemplo).
  for (const m of text.matchAll(/(?:\.{1,2}\/)*assets\/(static\/[A-Za-z0-9._\-/]+)/g)) {
    refs.add(`${ASSET_DIR}/${m[1]}`);
  }
  // runtime do Turbopack: "static/chunks/x.js" relativo a TURBOPACK_CHUNK_BASE_PATH
  for (const m of text.matchAll(/["'`]static\/((?:chunks|media)\/[A-Za-z0-9._\-/]+)["'`]/g)) {
    refs.add(`${ASSET_DIR}/static/${m[1]}`);
  }
  // Motores de código, baixados por fetch: "motores/x" por extenso em src/engines/*/assets.ts
  for (const m of text.matchAll(/["'`]motores\/([A-Za-z0-9._\-/]+)["'`]/g)) {
    refs.add(`motores/${m[1]}`);
  }
  // Texto da busca, pedido por <script>: os nomes vêm no índice, dentro do payload do index.html
  // (por isso a barra invertida antes da aspa final).
  for (const m of text.matchAll(/["'`](busca\/[a-z]+\.[0-9a-f]+\.js)\\?["'`]/g)) refs.add(m[1]);
  // CSS url(...) relativa ao arquivo
  if (fileRel.endsWith(".css")) {
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)) {
      const target = m[1] ?? "";
      if (/^(?:data:|https?:|#)/.test(target)) continue;
      refs.add(path.posix.normalize(path.posix.join(dir, target)));
    }
  }
  // HTML: src/href relativos a arquivos da raiz (ex.: ./icon.svg?...)
  if (fileRel.endsWith(".html")) {
    for (const m of text.matchAll(/\s(?:src|href)=["']\.\/([^"'?#]+)[^"']*["']/g)) {
      refs.add(path.posix.normalize(m[1] ?? ""));
    }
  }
  return [...refs].map((r) => r.replace(/\/+$/, "")).filter(Boolean);
}

/**
 * Referências com cara de caminho local que ainda tenham segmento iniciado por "_".
 * Usado como trava final (exit ≠ 0). Ignora identificadores JS (`__next_f`) porque exige
 * contexto de caminho: começo de string/atributo seguido de `./`, `../` ou de `assets/`.
 */
export function underscoreRefs(text) {
  const bad = new Set();
  for (const m of text.matchAll(/(?<![\w$])_next\//g)) bad.add(m[0]);
  for (const m of text.matchAll(/(?:\.{1,2}\/)+([A-Za-z0-9._\-/]+)/g)) {
    if (hasUnderscoreSegment(m[1] ?? "")) bad.add(m[0]);
  }
  for (const m of text.matchAll(/assets\/([A-Za-z0-9._\-/]+)/g)) {
    if (hasUnderscoreSegment(m[1] ?? "")) bad.add(m[0]);
  }
  return [...bad];
}
