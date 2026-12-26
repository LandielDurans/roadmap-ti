// Experimenta o terminal simulado sem abrir o site. É daqui que saem os blocos `terminal` das aulas.
//
//   node scripts/try-shell.mjs < comandos.txt                       na máquina padrão
//   node scripts/try-shell.mjs --setup setup.json < comandos.txt    com um ShellSetup
//   node scripts/try-shell.mjs --aula lx-permissoes                 exercícios de terminal da aula
//   node scripts/try-shell.mjs --aula lx-permissoes desfaca-o-777 < comandos.txt
//
// Na entrada, `^C`, `^Z` e `^D` são teclas, `^W` deixa o programa da frente rodar 5 segundos e `^Q`
// fecha a tela cheia (nano, less) sem salvar. No prompt o relógio só anda com comando: use `sleep 5`.
// Com `--aula` e um exercício, mostra os objetivos antes e depois. Sem comandos, usa a solução.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LESSONS = join(ROOT, "src/content/lessons");
const args = process.argv.slice(2);
const after = (flag, n = 1) => (args.includes(flag) ? args[args.indexOf(flag) + n] : undefined);
const topic = after("--aula");
const only = after("--aula", 2);
const setupFile = after("--setup");

const server = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  resolve: { alias: { "@": join(ROOT, "src") } },
});
const { createMachine, strip } = await server.ssrLoadModule("/src/engines/shell/index.ts");
/** Lê a entrada como fluxo: `readFileSync(0)` quebra com EAGAIN quando ela é um cano sem dados ainda. */
async function typed() {
  if (process.stdin.isTTY) return [];
  let text = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) text += chunk;
  return text.split("\n").filter((l, i, all) => l !== "" || i < all.length - 1);
}

/** Digita as linhas e escreve o que a tela mostraria. */
function run(machine, lines) {
  for (const line of lines) {
    const prompt = machine.prompt();
    process.stdout.write(`${prompt}${prompt ? " " : ""}${line}\n`);
    const key = /^\^([CZDWQ])$/.exec(line)?.[1];
    const r =
      key === "W"
        ? machine.wait()
        : key === "Q"
          ? machine.answer({ save: null })
          : key
            ? machine.key(key.toLowerCase())
            : machine.exec(line);
    process.stdout.write(strip((r.chunks ?? []).map((c) => c.text).join("")));
    if (r.unsupported) console.log("   [não simulado: não use numa solução]");
    const mode = machine.mode();
    if (mode === "screen") console.log(`   [tela cheia: ${machine.screen()?.title}]`);
    else if (mode !== "prompt") console.log(`   [${mode}]`);
  }
}
function goals(machine, list) {
  for (const g of machine.check(list)) console.log(`   ${g.pass ? "sim" : "não"}  ${g.name}`);
}

if (!topic) {
  run(createMachine(setupFile ? JSON.parse(readFileSync(setupFile, "utf8")) : {}), await typed());
} else {
  const file = readdirSync(LESSONS, { recursive: true }).find((f) => f.endsWith(`/${topic}.ts`));
  if (!file || !existsSync(join(LESSONS, file))) {
    console.error(`Não achei a aula "${topic}" em src/content/lessons.`);
    process.exit(1);
  }
  const { lesson } = await server.ssrLoadModule(`/src/content/lessons/${file}`);
  const { lessonExercises } = await server.ssrLoadModule("/src/domain/lesson.ts");
  const terminals = lessonExercises(lesson).filter((e) => e.kind === "terminal");
  const all = terminals.filter((e) => !only || e.id === only);
  if (all.length === 0) {
    const ids = terminals.map((e) => e.id).join(", ") || "nenhum";
    console.error(`Nenhum exercício de terminal com esse nome. Os desta aula: ${ids}.`);
    process.exitCode = 1;
  }
  const lines = only && all.length > 0 ? await typed() : [];
  for (const e of all) {
    const machine = createMachine(e.setup);
    console.log(`\n== ${e.id}\nAntes:`);
    goals(machine, e.goals);
    run(machine, lines.length > 0 ? lines : e.solution);
    console.log("Depois:");
    goals(machine, e.goals);
  }
}
await server.close();
