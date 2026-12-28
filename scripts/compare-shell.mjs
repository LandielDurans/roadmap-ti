// Compara o terminal simulado com o bash e os utilitários GNU desta máquina.
//
//   node scripts/compare-shell.mjs             mostra as diferenças
//   node scripts/compare-shell.mjs --record    grava as respostas reais para o teste do Vitest
//   node scripts/compare-shell.mjs grep sed    só os grupos com esses nomes
//
// O bash real roda dentro do `bwrap`: sem rede, sem root, com /usr somente leitura e só uma pasta
// temporária (de SHELL_JUDGE_TMP ou do sistema) montada como /home. Nada fora dela é alcançável.
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import GROUPS from "./shell-cases.json" with { type: "json" };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = join(ROOT, "src/engines/shell/judge.fixture.json");
const args = process.argv.slice(2);
const record = args.includes("--record");
const only = args.filter((a) => !a.startsWith("--"));

if (spawnSync("bwrap", ["--version"]).status !== 0) {
  console.error("Instale o bubblewrap (`bwrap`): sem ele o bash real não roda isolado.");
  process.exit(1);
}
const server = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  resolve: { alias: { "@": join(ROOT, "src") } },
});
const { driver, normalize, runSimulated } = await server.ssrLoadModule(
  "/src/engines/shell/judge.ts",
);

/** Roda um grupo no bash de verdade, dentro da caixa. */
function runReal(group) {
  const base = mkdtempSync(join(process.env.SHELL_JUDGE_TMP ?? tmpdir(), "shell-judge-"));
  try {
    const home = join(base, "home", "ana");
    mkdirSync(join(home, "t"), { recursive: true });
    mkdirSync(join(home, ".judge"));
    mkdirSync(join(base, "etc"));
    writeFileSync(
      join(base, "etc/passwd"),
      "root:x:0:0:root:/root:/bin/bash\nana:x:1000:1000:Ana:/home/ana:/bin/bash\n",
    );
    writeFileSync(join(base, "etc/group"), "root:x:0:\nana:x:1000:\n");
    writeFileSync(join(base, "etc/hosts"), "127.0.0.1 localhost\n");
    writeFileSync(join(base, "etc/nsswitch.conf"), "passwd: files\ngroup: files\nhosts: files\n");
    for (const [name, text] of Object.entries(group.files ?? {})) {
      mkdirSync(dirname(join(home, "t", name)), { recursive: true });
      writeFileSync(join(home, "t", name), text);
    }
    const lines = joinLines(group.lines);
    for (const [i, l] of lines.entries()) writeFileSync(join(home, ".judge", String(i)), `${l}\n`);
    writeFileSync(join(home, ".judge", "run.sh"), driver(lines.length));
    chmodSync(home, 0o755);
    const r = spawnSync(
      "bwrap",
      [
        ["--ro-bind", "/usr", "/usr"],
        ["--symlink", "usr/bin", "/bin"],
        ["--symlink", "usr/bin", "/sbin"],
        ["--symlink", "usr/lib", "/lib"],
        ["--symlink", "usr/lib", "/lib64"],
        ["--ro-bind", join(base, "etc"), "/etc"],
        ["--bind", join(base, "home"), "/home"],
        ["--tmpfs", "/tmp"],
        ["--proc", "/proc"],
        ["--dev", "/dev"],
        ["--unshare-all", "--die-with-parent", "--new-session"],
        ["--uid", "1000", "--gid", "1000"],
        ["--clearenv"],
        ...Object.entries({
          HOME: "/home/ana",
          PATH: "/usr/bin",
          LC_ALL: "C.UTF-8",
          TZ: "UTC",
          USER: "ana",
          TERM: "dumb",
        }).map(([k, v]) => ["--setenv", k, v]),
        ["--chdir", "/home/ana/t"],
        ["bash", "/home/ana/.judge/run.sh"],
      ].flat(),
      { stdio: "ignore", timeout: 60_000 },
    );
    if (r.status !== 0)
      console.log(`\n[${group.name}] o roteiro real parou com ${r.status ?? r.signal}`);
    return lines.map((line, i) => {
      const read = (ext) => {
        const f = join(home, ".judge", `${i}.${ext}`);
        return existsSync(f) ? readFileSync(f, "utf8") : "";
      };
      return { line, out: read("o"), err: read("e"), code: Number(read("c")) };
    });
  } finally {
    // `chmod 000` de algum caso não pode impedir a limpeza da pasta temporária deste grupo.
    spawnSync("chmod", ["-R", "u+rwX", base]);
    rmSync(base, { recursive: true, force: true });
  }
}
/** Linha com aspas ou bloco aberto continua na seguinte. */
function joinLines(lines) {
  const out = [];
  let open = "";
  for (const l of lines) {
    const text = open ? `${open}\n${l}` : l;
    const ok = spawnSync("bash", ["-n"], { input: text, encoding: "utf8" });
    if (/unexpected (EOF|end of file)/.test(ok.stderr) && l !== lines[lines.length - 1])
      open = text;
    else if (/\\$/.test(l) && !open) open = text;
    else {
      out.push(text);
      open = "";
    }
  }
  if (open) out.push(open);
  return out;
}

const show = (s) =>
  s
    .split("\n")
    .map((l) => `      ${l}`)
    .join("\n");
const fixture = [];
let total = 0;
let equal = 0;
const started = Date.now();
for (const group of GROUPS) {
  if (only.length > 0 && !only.some((n) => group.name.includes(n))) continue;
  const real = runReal(group);
  const cases = real.map((c) => ({ ...c, out: normalize(c.out), err: normalize(c.err) }));
  fixture.push({ name: group.name, files: group.files ?? {}, cases });
  const mine = runSimulated(
    group.files ?? {},
    cases.map((c) => c.line),
  );
  for (const [i, c] of cases.entries()) {
    total++;
    const m = mine[i];
    if (m.out === c.out && m.err === c.err && m.code === c.code) {
      equal++;
      continue;
    }
    console.log(`\n[${group.name}] ${c.line}`);
    for (const [name, a, b] of [
      ["saída", c.out, m.out],
      ["erros", c.err, m.err],
      ["código", String(c.code), String(m.code)],
    ])
      if (a !== b) console.log(`  ${name}, real:\n${show(a)}\n  ${name}, simulado:\n${show(b)}`);
  }
}
const commands = fixture
  .flatMap((g) => g.cases)
  .reduce((n, c) => n + c.line.split(/[;\n]/).length, 0);
console.log(
  `\n${equal} de ${total} linhas iguais ao bash real (${commands} comandos) em ${((Date.now() - started) / 1000).toFixed(1)} s`,
);
if (record && only.length === 0) {
  writeFileSync(FIXTURE, `${JSON.stringify(fixture, null, 1)}\n`);
  // Sai no formato do projeto: sem isto, o `npm run lint` reclama e o diff mostra o arquivo inteiro.
  spawnSync("npx", ["biome", "format", "--write", FIXTURE]);
  console.log(`Gravado em ${FIXTURE}`);
}
await server.close();
process.exitCode = equal === total ? 0 : 1;
