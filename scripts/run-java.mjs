// Roda um arquivo Java no motor do site e no JDK desta máquina, para quem escreve aula.
//
//   node scripts/run-java.mjs Main.java                      saída, erro e avisos do motor
//   node scripts/run-java.mjs Main.java --jdk                e compara com o JDK 21
//   node scripts/run-java.mjs Main.java -t 'soma(2, 3)=>5'   testa por expressão (pode repetir)
//
// A entrada padrão do programa é a deste comando: printf '3\\n4\\n' | node scripts/run-java.mjs …
import { fstatSync, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compare, jdk, loadEngine } from "./compare-java.mjs";

/** Quanto esperar pelo primeiro byte quando a entrada é um socket que talvez nunca feche. */
const SOCKET_WAIT_MS = 1000;
/**
 * Lê a entrada como fluxo até o fim. Quando quem chama é outro programa (um editor, um agente), a
 * entrada costuma ser um socket aberto em que ninguém escreve: aí a espera tem prazo.
 */
async function readInput() {
  if (process.stdin.isTTY) return "";
  process.stdin.setEncoding("utf8");
  let text = "";
  await new Promise((done, fail) => {
    const timer = fstatSync(0).isSocket() ? setTimeout(done, SOCKET_WAIT_MS) : undefined;
    process.stdin.on("data", (chunk) => {
      clearTimeout(timer);
      text += chunk;
    });
    process.stdin.once("end", done);
    process.stdin.once("error", fail);
  });
  // Um socket ainda aberto seguraria o processo no fim.
  process.stdin.destroy();
  return text;
}

const args = process.argv.slice(2);
const tests = [];
let file = "";
let withJdk = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--jdk") withJdk = true;
  else if (args[i] === "-t") {
    const [expr = "", expect = ""] = (args[++i] ?? "").split("=>");
    tests.push({ name: expr.trim(), expr: expr.trim(), expect: expect.trim() });
  } else file = args[i];
}
if (!file) {
  console.error("Uso: node scripts/run-java.mjs Main.java [--jdk] [-t 'expressão=>esperado']");
  process.exit(2);
}
const code = readFileSync(file, "utf8");
const stdin = await readInput();
const dir = await mkdtemp(join(process.env.COMPARE_TMP ?? tmpdir(), "roda-java-"));
try {
  const runner = await loadEngine(dir);
  const r = await runner.run({ code, tests, stdin });
  console.log(`== ${r.status}`);
  if (r.stdout) process.stdout.write(r.stdout.endsWith("\n") ? r.stdout : `${r.stdout}\n`);
  if (r.error) console.log(`-- mensagem\n${r.error.message}`);
  if (r.error?.original) console.log(`-- original\n${r.error.original}`);
  for (const w of r.warnings ?? []) console.log(`-- aviso\n${w.message}`);
  for (const t of r.tests)
    console.log(
      `${t.pass ? "passou" : "falhou"}: ${t.name}${t.pass ? "" : `  recebido: ${t.got}`}`,
    );
  if (withJdk) {
    const j = await jdk({ code, stdin }, join(dir, "jdk"));
    const alone = tests.length > 0 ? await runner.run({ code, tests: [], stdin }) : r;
    const diff = compare({ code, stdin }, j, alone);
    console.log(diff.length === 0 ? "== igual ao JDK" : `== diferente do JDK\n${diff.join("\n")}`);
    if (diff.length > 0) process.exitCode = 1;
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
