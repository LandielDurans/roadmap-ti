// Compara o motor Java do site com o JDK instalado, programa por programa.
//
//   node scripts/compare-java.mjs            compara e mostra as diferenças
//   node scripts/compare-java.mjs --grava    também grava as respostas do JDK, que viram teste
//   node scripts/compare-java.mjs nome ...   só os programas com esses nomes
//
// Fica fora de `npm test` porque precisa do JDK 21 (`java` e `javac` no PATH).
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CASES = join(ROOT, "src/engines/java/casos");
const JOBS = Number(process.env.JOBS ?? 4);

/** Separa os programas de um arquivo de casos: `### nome`, `//stdin …`, código. */
export function parseCases(text, file) {
  return text
    .split(/^### /m)
    .slice(1)
    .map((part) => {
      const nl = part.indexOf("\n");
      const name = part.slice(0, nl).trim();
      let code = part.slice(nl + 1);
      let stdin = "";
      const m = /^\/\/stdin (.*)\n/.exec(code);
      if (m) {
        stdin = m[1].replaceAll("\\n", "\n");
        code = code.slice(m[0].length);
      }
      return { file, name, code, stdin };
    });
}

/** Identifica o programa: se o código mudar, a resposta gravada deixa de valer. */
export const hashOf = (c) =>
  createHash("sha256").update(`${c.stdin}\0${c.code}`).digest("hex").slice(0, 12);

/** Só as linhas de erro do código da pessoa: a exceção e as chamadas em Main.java. */
export function userTrace(text) {
  return text
    .split("\n")
    .filter((l) => !/^\tat /.test(l) || /\(Main\.java:\d+\)$/.test(l))
    .filter((l) => !/^\t\.\.\. \d+ more$/.test(l))
    .join("\n")
    .trimEnd();
}

/** Motor do site empacotado para rodar no Node. */
export async function loadEngine(dir) {
  const file = join(dir, "motor.mjs");
  const { rolldown } = await import("rolldown");
  const b = await rolldown({
    input: join(ROOT, "src/engines/java/index.ts"),
    resolve: { alias: { "@": join(ROOT, "src") } },
  });
  await b.write({ file, format: "esm" });
  const { createRunner } = await import(pathToFileURL(file).href);
  return createRunner();
}

/** Compila e roda no JDK instalado: `{ compile }` se não compila, senão `{ stdout, error? }`. */
export async function jdk(c, dir) {
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "Main.java"), c.code);
  const compact = !/^\s*(?:(?:public|final|abstract|sealed)\s+)*class\s+Main\b/m.test(c.code);
  const extra = compact ? ["--enable-preview", "--release", "21"] : [];
  try {
    await run(
      "javac",
      ["-g", "-Xlint:none", ...extra, "-J-Duser.language=en", "-d", dir, "Main.java"],
      { cwd: dir },
    );
  } catch (e) {
    const err = String(e.stderr)
      .replace(/^Note: .*(preview|Recompile).*\n/gm, "")
      .trimEnd();
    return { compile: err };
  }
  const args = [
    ...(compact ? ["--enable-preview"] : []),
    "-Duser.language=en",
    "-Duser.country=US",
    "-Duser.timezone=UTC",
    "-Dstdout.encoding=UTF-8",
    "-Dstderr.encoding=UTF-8",
    "-cp",
    dir,
    "Main",
  ];
  return new Promise((done) => {
    const p = execFile(
      "java",
      args,
      { cwd: dir, timeout: 30000, maxBuffer: 1 << 26 },
      (_e, stdout, stderr) =>
        done({ stdout, ...(stderr.trim() ? { error: userTrace(stderr) } : {}) }),
    );
    p.stdin.end(c.stdin);
  });
}

async function main() {
  const args = process.argv.slice(2);
  const save = args.includes("--grava");
  const only = args.filter((a) => !a.startsWith("--"));
  const files = (await readdir(CASES)).filter((f) => f.endsWith(".txt")).sort();
  let cases = [];
  for (const f of files) cases.push(...parseCases(await readFile(join(CASES, f), "utf8"), f));
  const names = cases.map((c) => c.name);
  const twice = names.filter((n, i) => names.indexOf(n) !== i);
  if (twice.length > 0) throw new Error(`nomes repetidos: ${twice.join(", ")}`);
  if (only.length > 0) cases = cases.filter((c) => only.includes(c.name) || only.includes(c.file));

  const tmp = await mkdtemp(join(process.env.COMPARE_TMP ?? tmpdir(), "compara-java-"));
  try {
    const runner = await loadEngine(tmp);

    const cache = join(CASES, "jdk.json");
    const old = existsSync(cache) ? JSON.parse(await readFile(cache, "utf8")) : {};
    const real = {};
    let next = 0;
    await Promise.all(
      Array.from({ length: JOBS }, async () => {
        while (next < cases.length) {
          const c = cases[next++];
          const id = hashOf(c);
          real[c.name] =
            process.env.RAPIDO && old[c.name]?.id === id
              ? old[c.name]
              : { id, ...(await jdk(c, join(tmp, c.name))) };
        }
      }),
    );

    const count = { ok: 0, bad: 0, compileOk: 0, compileBad: 0, textDiff: 0, unsupported: 0 };
    for (const c of cases) {
      const j = real[c.name];
      const r = await runner.run({ code: c.code, tests: [], stdin: c.stdin });
      const problems = compare(c, j, r);
      const kind = j.compile !== undefined;
      if (r.status === "nao-suportado") count.unsupported++;
      if (problems.length === 0) kind ? count.compileOk++ : count.ok++;
      else {
        kind ? count.compileBad++ : count.bad++;
        console.log(`\n=== ${c.name} (${c.file})\n${problems.join("\n")}`);
      }
      if (kind && problems.length === 0 && r.error?.original !== j.compile) {
        count.textDiff++;
        if (args.includes("--texto"))
          console.log(
            `\n=== ${c.name}: texto diferente\n--- jdk\n${j.compile}\n--- motor\n${r.error?.original}`,
          );
      }
    }
    console.log(
      `\nProgramas que compilam: ${count.ok} iguais, ${count.bad} diferentes.` +
        `\nProgramas com erro de compilação: ${count.compileOk} com a mesma linha, ${count.compileBad} diferentes (${count.textDiff} com o texto do javac diferente).` +
        `\nNão suportados: ${count.unsupported}.`,
    );
    if (save) {
      const out = only.length > 0 ? { ...old, ...real } : real;
      const sorted = Object.fromEntries(names.filter((n) => out[n]).map((n) => [n, out[n]]));
      await writeFile(cache, `${JSON.stringify(sorted, null, 2)}\n`);
      console.log(`Respostas do JDK gravadas em ${cache}`);
    }
    process.exitCode = count.bad + count.compileBad > 0 ? 1 : 0;
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

const show = (s) => (s === undefined ? "(nada)" : s.length > 1500 ? `${s.slice(0, 1500)}…` : s);
function firstDiff(a = "", b = "") {
  const x = a.split("\n");
  const y = b.split("\n");
  const i = x.findIndex((l, k) => l !== y[k]);
  return i < 0
    ? `linha ${x.length + 1}: a mais no motor: ${JSON.stringify(y[x.length])}`
    : `linha ${i + 1}\n  jdk:   ${JSON.stringify(x[i])}\n  motor: ${JSON.stringify(y[i])}`;
}
/**
 * O javac cria métodos-ponte (`next()` que devolve Object), que aparecem repetidos na pilha com a
 * linha da declaração da classe. O motor não mostra esses.
 */
const noBridge = (t, code) => {
  const src = code.split("\n");
  const at = /^(\tat [\w$.]+)\(Main\.java:(\d+)\)$/;
  let last = "";
  return t
    .split("\n")
    .filter((l) => {
      const m = at.exec(l);
      const bridge =
        m && m[1] === last && /\b(class|record|enum|new)\b/.test(src[Number(m[2]) - 1] ?? "");
      last = m?.[1] ?? "";
      return !bridge;
    })
    .join("\n");
};
/** Diferenças entre a resposta do JDK (`j`) e a do motor (`r`). */
export function compare(c, j, r) {
  const out = [];
  if (r.status === "nao-suportado")
    return [`não suportado: ${r.error?.message} ${r.error?.original ?? ""}`];
  if (j.compile !== undefined) {
    const line = Number(/^Main\.java:(\d+):/.exec(j.compile)?.[1]);
    if (r.status !== "erro-compilacao")
      return [`o motor aceitou (${r.status}); o javac diz:\n${j.compile}`];
    if (r.error?.line !== line)
      out.push(
        `linha do erro: jdk ${line}, motor ${r.error?.line}\n--- jdk\n${j.compile}\n--- motor\n${r.error?.original}`,
      );
    return out;
  }
  if (r.status === "erro-compilacao")
    return [`o motor recusou código que compila:\n${r.error?.original}`];
  if (j.error !== undefined) {
    if (r.status === "ok") out.push(`o JDK lança e o motor não:\n${show(j.error)}`);
    const got = userTrace(r.error?.original ?? "");
    if (got !== j.error && got !== noBridge(j.error, c.code) && !/StackOverflowError/.test(j.error))
      out.push(`exceção: ${firstDiff(j.error, got)}`);
  } else if (r.status !== "ok")
    out.push(`o motor falhou (${r.status}): ${r.error?.original ?? r.error?.message}`);
  if (r.stdout !== j.stdout) out.push(`saída: ${firstDiff(j.stdout, r.stdout)}`);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
