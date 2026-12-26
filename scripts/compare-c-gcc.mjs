// Compara o motor C com o gcc desta máquina e grava as respostas do gcc em
// src/engines/c/programas/gcc.json, que é o que o teste usa. Fora do `npm test`: precisa do gcc.
//
//   node scripts/compare-c-gcc.mjs            compila tudo de novo, grava e compara
//   node scripts/compare-c-gcc.mjs nome ...   só os programas com esse começo (não grava)
//   node scripts/compare-c-gcc.mjs --sorteio 300 [semente]   expressões sorteadas
//
// O nome do arquivo diz o que se espera:
//   ub-*  o sanitizer (ou um aviso do -Wall) acusa um problema; o motor aponta a mesma linha
//   nc-*  não compila; o motor aponta a mesma linha do primeiro erro
//   resto  mesma saída, byte a byte
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";

const root = join(import.meta.dirname, "..");
const dir = join(root, "src/engines/c/programas");
const out = join(dir, "gcc.json");
const tmp = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), "compare-c-"));
const args = process.argv.slice(2);

/** Diferenças de propósito: programa → por quê. */
const KNOWN = {
  "nc-bool-sem-include":
    "o gcc recusa com -std=c11, mas aceita no padrão atual dele (C23), que é o que a pessoa usa em casa",
};

const run = (cmd, argv, stdin) =>
  new Promise((resolve) => {
    const p = execFile(
      cmd,
      argv,
      {
        timeout: 20_000,
        maxBuffer: 1 << 24,
        env: { ...process.env, LC_ALL: "C", LSAN_OPTIONS: "exitcode=0" },
      },
      (e, stdout, stderr) => resolve({ code: e ? (e.code ?? -1) : 0, stdout, stderr }),
    );
    // O programa pode terminar sem ler a entrada: o cano quebrado não é problema.
    p.stdin?.on("error", () => {});
    p.stdin?.end(stdin ?? "");
  });

const FLAGS = [
  "-std=c11",
  "-g",
  "-O0",
  "-fsanitize=address,undefined",
  "-fno-sanitize-recover=undefined",
];

/** O que o gcc diz de um programa. */
async function judge(file, name, cc = "gcc") {
  const exe = join(tmp, name);
  const stdin = existsSync(file.replace(/\.c$/, ".txt"))
    ? readFileSync(file.replace(/\.c$/, ".txt"), "utf8")
    : undefined;
  const c = await run(cc, [...FLAGS, "-Wall", "-Wextra", file, "-o", exe, "-lm"]);
  const where = (text, re) => Number(re.exec(text)?.[1]) || undefined;
  const at = `${name}\\.c:(\\d+)`;
  if (c.code !== 0) {
    const line = where(c.stderr, new RegExp(`${at}:\\d+: (?:fatal )?error`));
    return {
      tipo: "nao-compila",
      line,
      msg: /error: (.*)/.exec(c.stderr)?.[1] ?? "undefined reference",
    };
  }
  // Uso sem ordem definida (`i = i++`): só o aviso do compilador conta, e o resultado não vale.
  const seq = new RegExp(`${at}:\\d+: warning: (.*)\\[-W(?:sequence-point|unsequenced)\\]`).exec(
    c.stderr,
  );
  if (seq) return { stdin, stdout: "", tipo: "ub", line: Number(seq[1]), msg: seq[2] };
  const r = await run(exe, [], stdin);
  const base = { stdin, stdout: r.stdout };
  const ub = /runtime error: (.*)|ERROR: AddressSanitizer: (\S+)/.exec(r.stderr);
  if (ub && !/LeakSanitizer/.test(ub[0])) {
    const line = where(r.stderr, new RegExp(at));
    return { ...base, tipo: "ub", line, msg: ub[1] ?? ub[2] };
  }
  if (name.startsWith("ub-")) {
    // O que nenhum sanitizer pega (leitura sem valor, %d com double) o gcc avisa ao compilar.
    const w = new RegExp(`${at}:\\d+: warning: (.*)`).exec(c.stderr);
    if (w) return { ...base, tipo: "ub", line: Number(w[1]), msg: w[2] };
    const a = new RegExp(`${at}: .*Assertion`).exec(r.stderr);
    if (a) return { ...base, tipo: "ub", line: Number(a[1]), msg: "assert" };
    return { ...base, tipo: "sem-acusacao" };
  }
  return { ...base, tipo: "ok", vaza: /LeakSanitizer/.test(r.stderr) || undefined };
}

async function engine() {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { "@": join(root, "src") } },
  });
  const { runC } = await server.ssrLoadModule("/src/engines/c/index.ts");
  return { runC, close: () => server.close() };
}

function verdict(g, r) {
  const line = r.error?.line;
  if (g.tipo === "nao-compila") {
    if (r.status !== "erro-compilacao")
      return `gcc não compila (linha ${g.line}: ${g.msg}); motor: ${r.status}`;
    return g.line === line || g.line === undefined
      ? null
      : `linha ${line}, gcc linha ${g.line}: ${g.msg}`;
  }
  if (g.tipo === "ub") {
    if (r.status !== "erro-execucao" && r.status !== "tempo-esgotado")
      return `gcc acusa na linha ${g.line} (${g.msg}); motor: ${r.status} ${r.error?.message ?? ""}`;
    // Pilha estourada e salto para endereço nulo: o sanitizer não tem uma linha certa para dar.
    if (g.line === undefined || g.msg === "stack-overflow") return null;
    return g.line === line ? null : `linha ${line}, gcc linha ${g.line}: ${g.msg}`;
  }
  if (g.tipo !== "ok") return "o gcc não acusou nada";
  if (r.status !== "ok") return `motor: ${r.status}, linha ${line}: ${r.error?.message}`;
  if (r.stdout !== g.stdout) {
    const a = g.stdout.split("\n");
    const b = r.stdout.split("\n");
    const i = a.findIndex((l, k) => l !== b[k]);
    return `linha ${i + 1} da saída\n     gcc:   ${a[i]}\n     motor: ${b[i]}`;
  }
  if (!!g.vaza !== r.warnings.some((w) => /malloc/.test(w.message)))
    return `vazamento: gcc ${!!g.vaza}`;
  return null;
}

async function pool(items, size, fn) {
  const it = items.entries();
  await Promise.all(
    Array.from({ length: size }, async () => {
      for (const [i, x] of it) await fn(x, i);
    }),
  );
}

async function programs(filter) {
  const names = readdirSync(dir)
    .filter((f) => f.endsWith(".c"))
    .map((f) => f.slice(0, -2))
    .filter((n) => !filter.length || filter.some((f) => n.startsWith(f)))
    .sort();
  const judged = {};
  await pool(names, 4, async (n) => {
    judged[n] = await judge(join(dir, `${n}.c`), n);
  });
  const { runC, close } = await engine();
  let bad = 0;
  let known = 0;
  for (const n of names) {
    const g = judged[n];
    const r = await runC({
      code: readFileSync(join(dir, `${n}.c`), "utf8"),
      stdin: g.stdin,
      tests: [{ name: "saída", stdout: g.stdout ?? "" }],
    });
    const problem = verdict(g, r);
    if (problem && KNOWN[n]) {
      known++;
      g.difere = KNOWN[n];
      console.log(`diferença conhecida em ${n}: ${KNOWN[n]}`);
    } else if (problem) {
      bad++;
      console.log(`DIFERENTE ${n}: ${problem}`);
    }
  }
  await close();
  const count = (t) => names.filter((n) => judged[n].tipo === t).length;
  console.log(
    `${names.length} programas (${count("ok")} rodam, ${count("ub")} com comportamento indefinido, ${count("nao-compila")} não compilam): ${names.length - bad - known} iguais ao gcc, ${known} diferentes de propósito, ${bad} com erro`,
  );
  if (!filter.length)
    writeFileSync(
      out,
      `${JSON.stringify(Object.fromEntries(names.map((n) => [n, judged[n]])), null, 2)}\n`,
    );
  return bad;
}

// ---------- expressões sorteadas ----------

function lottery(seed) {
  let s = seed >>> 0;
  const rnd = (n) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s >>> 8) % n;
  };
  const pick = (a) => a[rnd(a.length)];
  const TYPES = [
    "int8_t",
    "uint8_t",
    "int16_t",
    "uint16_t",
    "int32_t",
    "uint32_t",
    "int64_t",
    "uint64_t",
    "float",
    "double",
    "char",
    "unsigned char",
    "long",
  ];
  const VALUES = [
    "0",
    "1",
    "-1",
    "2",
    "7",
    "100",
    "127",
    "128",
    "200",
    "255",
    "-128",
    "300",
    "32767",
    "65535",
    "-32768",
    "40000",
    "2147483647",
    "-2147483647",
    "4294967295u",
    "9007199254740993ll",
    "-9223372036854775807ll",
    "0xF0F0F0F0u",
  ];
  const vars = Array.from({ length: 6 }, (_, i) => ({
    n: `v${i}`,
    t: pick(TYPES),
    v: pick(VALUES),
  }));
  const ints = vars.filter((v) => !/float|double/.test(v.t));
  const leaf = (int) =>
    rnd(3) === 0
      ? pick(VALUES.slice(0, 14))
      : (int ? (ints.length ? pick(ints) : { n: "3" }) : pick(vars)).n;
  const expr = (d, int) => {
    if (d === 0) return leaf(int);
    const k = rnd(12);
    const e = (i = int) => expr(d - 1, i);
    if (k < 4) return `(${e()} ${pick(["+", "-", "*"])} ${e()})`;
    if (k === 4) return `(${e()} / ${pick(["3", "7", "-5", "10u", "2"])})`;
    if (k === 5) return `(${e(true)} % ${pick(["3", "7", "-5", "10u", "16"])})`;
    if (k === 6) return `(${e(true)} ${pick(["&", "|", "^"])} ${e(true)})`;
    if (k === 7) return `((unsigned)${e(true)} ${pick(["<<", ">>"])} ${rnd(32)})`;
    if (k === 8) return `(${pick(TYPES.filter((t) => !/float|double/.test(t)))})${e(true)}`;
    if (k === 9) return `(${e()} ${pick(["<", ">", "==", "!=", "<=", ">="])} ${e()})`;
    if (k === 10) return `(${e()} ? ${e()} : ${e()})`;
    return `${pick(["-", "~", "!", "+"])}${e(true)}`;
  };
  const list = Array.from({ length: 12 }, () => expr(1 + rnd(3), rnd(2) === 0));
  const same = `#define P(e) _Generic((e), float: pf, double: pf, default: _Generic((e), unsigned long: pu, unsigned long long: pu, default: pi))(e)`;
  return `#include <stdio.h>
#include <stdint.h>
static void pf(double x) { printf("%.17g\\n", x); }
static void pu(unsigned long long x) { printf("%llu\\n", x); }
static void pi(long long x) { printf("%lld\\n", x); }
${same}
int main(void) {
${vars.map((v) => `    ${v.t} ${v.n} = (${v.t})${/float|double/.test(v.t) ? v.v : `(${v.v})`};`).join("\n")}
${list.map((e) => `    P(${e});`).join("\n")}
    ${pick(ints.length ? ints : vars).n} += 3; ${vars[0].n}++; ${vars[1].n} *= 2;
${vars.map((v) => `    P(${v.n});`).join("\n")}
    return 0;
}
`;
}

async function random(count, seed) {
  const { runC, close } = await engine();
  let bad = 0;
  /** O gcc simplificou a conta antes do sanitizer, ou não avisou da falta de ordem; o clang viu. */
  let stricter = 0;
  const seen = { ok: 0, ub: 0, "nao-compila": 0 };
  await pool(
    Array.from({ length: count }, (_, i) => i),
    4,
    async (i) => {
      const code = lottery(seed + i * 7919);
      const file = join(tmp, `s${i}.c`);
      writeFileSync(file, code);
      const g = await judge(file, `s${i}`);
      seen[g.tipo]++;
      const r = await runC({ code, tests: [{ name: "saída", stdout: g.stdout ?? "" }] });
      const problem = verdict(g, r);
      if (
        problem &&
        r.status === "erro-execucao" &&
        !verdict(await judge(file, `s${i}`, "clang"), r)
      )
        stricter++;
      else if (problem) {
        bad++;
        console.log(`DIFERENTE (semente ${seed + i * 7919}): ${problem}`);
        const line = Number(/linha (\d+)(?! da saída)/.exec(problem)?.[1]);
        if (/^ {4}\w+ \w+ = .*$/m.test(code) && line)
          console.log(
            `${code.match(/^ {4}\w+ v\d = .*$/gm).join("\n")}\n  > ${code.split("\n")[line - 1]}`,
          );
      }
    },
  );
  await close();
  console.log(
    `${count} programas sorteados (${JSON.stringify(seen)}): ${count - bad - stricter} iguais ao gcc, ${stricter} que só o clang acusa, ${bad} diferentes`,
  );
  return bad;
}

let bad;
try {
  bad =
    args[0] === "--sorteio"
      ? await random(Number(args[1] ?? 200), Number(args[2] ?? 1))
      : await programs(args);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
