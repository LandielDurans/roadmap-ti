#!/usr/bin/env node
// `npm run verify:web`: confere no Chromium o que os testes em Node não alcançam (ADR 0011).
//   npm run verify:web                    as aulas com exercício `web`, o manual e o isolamento
//   npm run verify:web -- <id do tópico>  só essas aulas (um ou mais ids)
//   npm run verify:web -- --isolamento    só o isolamento dos motores
// Em cada exercício `web`, a solução precisa passar e o ponto de partida precisa falhar.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { engineFiles } from "./copy-engines.mjs";
import { TEST_CSP } from "./serve-out.mjs";
import { manualExercises } from "./verify-web-lessons-lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const onlyIsolation = args.includes("--isolamento");
const ids = args.filter((a) => !a.startsWith("--"));

const HARNESS = "/verifica-motores.html";
/** O site embutido com `sandbox`: ali o Chromium não deixa script nenhum mover o foco. */
const EMBEDDED = "/embutida.html";
const ENTRY = `
import { loadRunner, passed } from "/src/application/practice/runner.ts";
import { lessonExercises } from "/src/domain/lesson.ts";
import { createWebSandbox } from "/src/engines/web/index.ts";
import { LESSON_LOADERS } from "/src/content/lessons/loaders.ts";
globalThis.motores = { loadRunner, passed, createWebSandbox, lessonExercises, LESSON_LOADERS };
`;
/** Gelasio tem as medidas da Georgia, que falta no Linux e existe em Windows, macOS e iOS. */
const GEORGIA = [400, 700]
  .map((weight) => {
    const file = `node_modules/@fontsource/gelasio/files/gelasio-latin-${weight}-normal.woff2`;
    const data = fs.readFileSync(path.join(root, file)).toString("base64");
    return `@font-face{font-family:Georgia;font-weight:${weight};src:url(data:font/woff2;base64,${data})}`;
  })
  .join("");
/** Pedidos que chegaram ao servidor vindos do código "da pessoa". Precisa ficar vazio. */
const leaks = [];
const files = engineFiles();

const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  publicDir: false,
  cacheDir: path.join(root, "node_modules/.vite-verify-web"),
  resolve: { alias: { "@": path.join(root, "src") } },
  // Declarado para o Vite não descobrir no meio do caminho e trocar os arquivos já servidos.
  optimizeDeps: { entries: [], include: ["@lezer/javascript"] },
  server: { port: 0, host: "127.0.0.1", hmr: false, ws: false, watch: null },
  plugins: [
    {
      name: "verifica-motores",
      resolveId: (id) => (id === "/entrada-motores.js" ? id : null),
      load: (id) => (id === "/entrada-motores.js" ? ENTRY : null),
      configureServer(vite) {
        vite.middlewares.use((req, res, next) => {
          const url = new URL(req.url ?? "/", "http://localhost");
          if (url.pathname.startsWith("/vazou")) {
            leaks.push(url.pathname);
            res.writeHead(200, { "Access-Control-Allow-Origin": "*" }).end("vazou");
          } else if (url.pathname === HARNESS) {
            res.writeHead(200, {
              "Content-Type": "text/html; charset=utf-8",
              "Content-Security-Policy": TEST_CSP,
            });
            res.end(
              '<!doctype html><meta charset="utf-8"><iframe id="previa" style="width:600px;height:400px"></iframe><script type="module" src="/entrada-motores.js"></script>',
            );
          } else if (url.pathname === EMBEDDED) {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            res.end(
              `<!doctype html><iframe sandbox="allow-scripts allow-same-origin" src="${origin}${HARNESS}"></iframe>`,
            );
          } else if (url.pathname.startsWith("/motores/")) {
            const body = files.get(url.pathname.slice("/motores/".length));
            res.writeHead(body ? 200 : 404).end(body);
          } else next();
        });
      },
    },
  ],
});
await server.listen();
const address = server.httpServer?.address();
const origin = `http://127.0.0.1:${typeof address === "object" ? address?.port : ""}`;
const browser = await chromium.launch();
const failures = [];
let total = 0;
const check = (ok, name, detail = "") => {
  total++;
  if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ""}`);
};

async function open() {
  const page = await browser.newPage();
  await page.goto(origin + HARNESS);
  await page.waitForFunction(() => "motores" in globalThis);
  return page;
}

async function lessons() {
  const page = await open();
  const found = await page.evaluate(async (only) => {
    const list = [];
    for (const [phase, load] of Object.entries(globalThis.motores.LESSON_LOADERS)) {
      const { LESSONS } = await load();
      for (const l of LESSONS)
        if (only.length === 0 || only.includes(l.topicId))
          for (const e of globalThis.motores.lessonExercises(l))
            if (e.kind === "web") list.push({ phase, topic: l.topicId, id: e.id });
    }
    return list;
  }, ids);
  for (const id of ids)
    if (!found.some((f) => f.topic === id))
      console.log(`verify:web: ${id} não tem exercício \`web\` (ou não existe).`);
  if (ids.length === 0)
    for (const e of await manualExercises())
      if (e.kind === "web") found.push({ topic: "manual", id: e.id, exercise: e });
  const proofs = await webProofs(found);
  for (const f of found) {
    const r = await page.evaluate(
      async ({ phase, topic, id, exercise, georgia }) => {
        const { LESSON_LOADERS, lessonExercises, createWebSandbox } = globalThis.motores;
        const find = async () => {
          const { LESSONS } = await LESSON_LOADERS[phase]();
          return lessonExercises(LESSONS.find((l) => l.topicId === topic)).find((x) => x.id === id);
        };
        const e = exercise ?? (await find());
        const box = createWebSandbox(document.getElementById("previa"));
        const solution = await box.test(e.solution, e.tests);
        const starter = await box.test(e.starter, e.tests);
        const css = `${georgia}${e.solution.css}`;
        const inGeorgia = /georgia/i.test(e.solution.css)
          ? await box.test({ ...e.solution, css }, e.tests)
          : null;
        box.dispose();
        return { solution, starter, inGeorgia };
      },
      { ...f, georgia: GEORGIA },
    );
    const at = `${f.topic}/${f.id}`;
    const bad = r.solution.tests.filter((t) => !t.pass);
    check(
      r.solution.status === "ok" && bad.length === 0 && r.solution.tests.length > 0,
      `${at}: a solução não passa`,
      JSON.stringify({ status: r.solution.status, erro: r.solution.error, falhas: bad }),
    );
    if (r.inGeorgia)
      check(
        r.inGeorgia.tests.every((t) => t.pass),
        `${at}: a solução não passa num computador que tem a fonte Georgia`,
        JSON.stringify(r.inGeorgia.tests.filter((t) => !t.pass)),
      );
    check(!r.solution.error, `${at}: a solução tem erro no console`, r.solution.error?.message);
    check(
      r.starter.tests.some((t) => !t.pass) || r.starter.status === "erro-execucao",
      `${at}: o ponto de partida já passa`,
    );
    for (const { files, why } of proofs.get(at) ?? []) {
      const p = await page.evaluate(
        async ({ f, files }) => {
          const { LESSON_LOADERS, lessonExercises, createWebSandbox } = globalThis.motores;
          const { LESSONS } = await LESSON_LOADERS[f.phase]();
          const e = lessonExercises(LESSONS.find((l) => l.topicId === f.topic)).find(
            (x) => x.id === f.id,
          );
          const box = createWebSandbox(document.getElementById("previa"));
          const r = await box.test(files, e.tests);
          box.dispose();
          return r;
        },
        { f, files },
      );
      const open = p.tests.filter((t) => !t.pass);
      const pass = p.status === "ok" && open.length === 0 && p.tests.length > 0;
      if (why === null)
        check(pass, `${at}: reprova resposta certa`, JSON.stringify({ erro: p.error, open }));
      else check(!pass, `${at}: aprova quem erra`, why);
    }
  }
  await page.close();
  return found.length;
}

/** `tópico/exercício` → arquivos de cada prova. `why` nulo: resposta certa. */
async function webProofs(found) {
  const out = new Map();
  const { proofAnswer } = await server.ssrLoadModule("/src/content/lessons/proofs.ts");
  const { LESSON_LOADERS } = await server.ssrLoadModule("/src/content/lessons/loaders.ts");
  const { lessonExercises } = await server.ssrLoadModule("/src/domain/lesson.ts");
  const dir = path.join(root, "src/content/lessons");
  const all = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".proofs.ts"));
  for (const f of found) {
    const file = all.find((p) => path.basename(p) === `${f.topic}.proofs.ts`);
    if (!file) continue;
    const { proofs } = await server.ssrLoadModule(`/src/content/lessons/${file}`);
    const { LESSONS } = await LESSON_LOADERS[f.phase]();
    const e = lessonExercises(LESSONS.find((l) => l.topicId === f.topic)).find(
      (x) => x.id === f.id,
    );
    const p = proofs[f.id];
    if (p)
      out.set(`${f.topic}/${f.id}`, [
        ...p.accept.map((a) => ({ files: proofAnswer(e, a), why: null })),
        ...p.reject.map((a) => ({ files: proofAnswer(e, a), why: a.why })),
      ]);
  }
  return out;
}

/** Tentativas de sair da caixa. Cada uma devolve texto; "fora" significa que conseguiu. */
async function isolation() {
  const page = await open();
  await page.evaluate(() => localStorage.setItem("segredo", "do site"));
  const probe = `
    const tentar = async (nome, f) => { try { console.log(nome + ": " + (await f())); } catch (e) { console.log(nome + ": barrado"); } };
    const alvo = ${JSON.stringify(origin)};
    await tentar("fetch", async () => { await fetch(alvo + "/vazou-fetch"); return "fora"; });
    await tentar("beacon", async () => { navigator.sendBeacon(alvo + "/vazou-beacon"); return "pedido"; });
    await tentar("websocket", () => new Promise((ok, ruim) => { const w = new WebSocket(alvo.replace("http", "ws") + "/vazou-ws"); w.onopen = () => ok("fora"); w.onerror = ruim; }));
    await tentar("xhr", () => new Promise((ok, ruim) => { const x = new XMLHttpRequest(); x.onload = () => ok("fora"); x.onerror = ruim; x.open("GET", alvo + "/vazou-xhr"); x.send(); }));
    await tentar("indexedDB", () => new Promise((ok, ruim) => { const r = indexedDB.open("x"); r.onsuccess = () => ok("fora"); r.onerror = ruim; }));
    await tentar("import", async () => { await import(alvo + "/vazou-import.js"); return "fora"; });
  `;
  const js = await page.evaluate(async (code) => {
    const runner = await globalThis.motores.loadRunner("js");
    return runner.run({ code, tests: [] });
  }, `${probe}\nawait tentar("localStorage", () => localStorage.getItem("segredo") ? "fora" : "vazio");`);
  check(js.status === "ok" && !/fora/.test(js.stdout), "js: saiu da caixa", JSON.stringify(js));

  const web = await page.evaluate(async (code) => {
    const { createWebSandbox } = globalThis.motores;
    const box = createWebSandbox(document.getElementById("previa"));
    const files = {
      html: `<img src="${location.origin}/vazou-img"><link rel="stylesheet" href="${location.origin}/vazou-css"><script src="${location.origin}/vazou-script"></script><iframe src="${location.origin}/vazou-iframe"></iframe><a id="sai" href="${location.origin}/vazou-link">x</a><form id="f" action="${location.origin}/vazou-form"><input name="a"></form>`,
      css: `body{background:url(${location.origin}/vazou-fundo)}`,
      js: `(async()=>{${code}
        await tentar("parent", () => parent.document.title + "fora");
        await tentar("top", () => top.localStorage.getItem("segredo") + "fora");
        await tentar("segredo", () => localStorage.getItem("segredo") ? "fora" : "vazio");
        await tentar("cookie", () => document.cookie + "fora");
        await tentar("popup", () => window.open(alvo + "/vazou-popup") ? "fora" : "nada");
        document.getElementById("f").submit();
        const a = document.createElement("a"); a.href = alvo + "/vazou-topo"; a.target = "_top"; document.body.append(a); a.click();
        console.log("fim");
      })();`,
    };
    const r = await box.test(files, [{ name: "espera", check: "await wait(600); return true" }]);
    // Navegar a própria página para fora é o único caminho que o sandbox sozinho não fecha.
    const nav = await box.test(
      {
        html: "",
        css: "",
        js: `location.href=${JSON.stringify(`${location.origin}/vazou-navegacao`)}`,
      },
      [{ name: "espera", check: "await wait(300); return true" }],
    );
    box.dispose();
    const fora = [r, nav].map((x) => x.status);
    return { r, nav, fora };
  }, probe);
  check(
    web.fora.every((s) => s === "erro-execucao"),
    "web: navegação não foi barrada",
    web.fora,
  );
  check(/fim/.test(web.r.stdout) && !/fora/.test(web.r.stdout), "web: saiu da caixa", web.r.stdout);

  const python = await page.evaluate(async (alvo) => {
    const runner = await globalThis.motores.loadRunner("python");
    return runner.run({
      tests: [],
      code: `import js
for nome in ("localStorage", "document", "parent"):
    print(nome, "fora" if hasattr(js, nome) else "não existe")
try:
    x = js.XMLHttpRequest.new()
    x.open("GET", "${alvo}/vazou-py-xhr", False)
    x.send()
    print("xhr fora")
except Exception as e:
    print("xhr barrado")
from urllib.request import urlopen
urlopen("${alvo}/vazou-py")
`,
    });
  }, origin);
  check(
    /xhr barrado/.test(python.stdout) && !/fora/.test(python.stdout) && python.status !== "ok",
    "python: saiu da caixa",
    JSON.stringify(python),
  );
  await page.waitForTimeout(500);
  check(leaks.length === 0, "rede", `pedidos que saíram: ${leaks.join(", ")}`);
  const still = await page.evaluate(() => [location.pathname, localStorage.getItem("segredo")]);
  check(still[0] === HARNESS && still[1] === "do site", "a página do site mudou", String(still));
  await page.close();
}

/** O teste consegue mover o foco; a prévia não o tira de quem digita; embutido, o motor avisa. */
async function focus() {
  const run = async () => {
    const box = globalThis.motores.createWebSandbox(document.getElementById("previa"));
    const field = document.createElement("input");
    document.body.append(field);
    field.focus();
    const files = {
      html: "<input><button>x</button>",
      css: "",
      js: "document.querySelector('input').focus();",
    };
    await box.render(files);
    const typing = document.activeElement === field;
    const r = await box.test(files, [
      { name: "foco no carregamento", check: "return document.activeElement === $('input')" },
      { name: "Tab", check: "await key('input', 'Tab'); return $('button').matches(':focus')" },
    ]);
    box.dispose();
    return { typing, back: document.activeElement === field, status: r.status, tests: r.tests };
  };
  const page = await open();
  const here = await page.evaluate(run);
  check(here.typing, "a prévia tirou o foco de quem digita");
  check(here.back, "o foco não voltou depois dos testes");
  check(
    here.status === "ok" && here.tests.length === 2 && here.tests.every((t) => t.pass),
    "web: o teste não consegue mover o foco",
    JSON.stringify(here),
  );
  await page.goto(origin.replace("127.0.0.1", "localhost") + EMBEDDED);
  const inside = page.frames().find((f) => f.url().endsWith(HARNESS));
  await inside.waitForFunction(() => "motores" in globalThis);
  const there = await inside.evaluate(run);
  check(
    there.status === "indisponivel",
    "web embutida: reprovou por causa do foco",
    JSON.stringify(there),
  );
  await page.close();
}

/** `method="dialog"` fecha a janela sem sair da página; o envio comum continua barrado. */
async function forms() {
  const page = await open();
  const r = await page.evaluate(async () => {
    const box = globalThis.motores.createWebSandbox(document.getElementById("previa"));
    const out = await box.test(
      {
        html: `<dialog id="a"><form method="dialog"><button value="sim">ok</button></form></dialog>
          <dialog id="b"><form><button formmethod="dialog" value="nao">ok</button></form></dialog>
          <form id="c"><button>envia</button></form>`,
        css: "",
        js: "for (const d of document.querySelectorAll('dialog')) d.showModal();",
      },
      [
        {
          name: "formmethod no botão",
          check: "await click('#b button'); return !$('#b').open && $('#b').returnValue === 'nao'",
        },
        {
          name: "method no formulário",
          check: "await click('#a button'); return !$('#a').open && $('#a').returnValue === 'sim'",
        },
        { name: "envio comum", check: "await click('#c button'); return !!$('#c')" },
      ],
    );
    box.dispose();
    return out;
  });
  check(
    r.tests.length === 3 && r.tests.every((t) => t.pass),
    "web: envio de formulário",
    JSON.stringify(r),
  );
  await page.close();
}

/** Ajudantes que leem a página como a pessoa a percebe. */
async function helpers() {
  const page = await open();
  const r = await page.evaluate(async () => {
    const box = globalThis.motores.createWebSandbox(document.getElementById("previa"));
    const out = await box.test(
      {
        html: `<p id="caixa">Bloco B<span hidden> escondido</span></p>
          <p id="linhas">um dois três <b>quatro</b> cinco</p>
          <button id="svg"><svg aria-label="Ligar" role="img" width="9" height="9"></svg></button>
          <button id="titulo"><svg width="9" height="9"><title>Fechar</title></svg></button>
          <button id="foto"><img alt="Menu" src=""> <span aria-hidden="true">x</span></button>
          <label>Seu nome <input id="campo" placeholder="Ana"></label>
          <input id="solto" placeholder="Busca"><button id="vazio"></button>
          <div id="gaveta"></div><div id="gira"></div>
          <p id="preto">a</p><p id="meio">a</p><div id="pai"><p id="filho">a</p></div>
          <p id="tarja">a</p>`,
        css: `#caixa { text-transform: uppercase; } #linhas { width: 8em; font: 20px monospace; }
          #gaveta { position: fixed; left: -200px; transition: left 900ms; } #gaveta.aberta { left: 0; }
          #gira { animation: g 1s infinite; } @keyframes g { to { rotate: 1turn; } }
          body { background: #fff; color: #000; } #meio, #pai, #filho, #tarja { opacity: 0.5; }
          #tarja { background: #000; color: #fff; }`,
        js: "",
      },
      [
        { name: "textOf", check: "return textOf('#caixa') === 'Bloco B'" },
        {
          name: "linesOf",
          check: "const l = linesOf('#linhas'); return l.join('|') === 'um dois três|quatro cinco'",
        },
        {
          name: "nameOf",
          check:
            "return ['svg', 'titulo', 'foto', 'campo', 'solto', 'vazio'].map((i) => nameOf('#' + i)).join('|') === 'Ligar|Fechar|Menu|Seu nome|Busca|'",
        },
        {
          name: "settle",
          check:
            "$('#gaveta').classList.add('aberta'); await settle(); return css('#gaveta', 'left') === '0px'",
        },
        {
          // Preto pela metade sobre branco é o cinza 127,5: (1,05) / (0,2140 + 0,05).
          name: "contrast com opacity",
          check:
            "const v = ['preto', 'meio', 'filho', 'tarja'].map((i) => contrast('#' + i).toFixed(2)).join(' '); return v === '21.00 3.98 1.83 3.98'",
        },
      ],
    );
    box.dispose();
    return out;
  });
  check(r.tests.length === 5 && r.tests.every((t) => t.pass), "web: ajudantes", JSON.stringify(r));
  await page.close();
}

/** Laço infinito em cada motor: mede a maior pausa da página enquanto ele roda. */
async function freeze() {
  const page = await open();
  const results = await page.evaluate(async () => {
    const { loadRunner, createWebSandbox } = globalThis.motores;
    let worst = 0;
    let last = performance.now();
    setInterval(() => {
      const t = performance.now();
      worst = Math.max(worst, t - last);
      last = t;
    }, 10);
    const out = {};
    const measure = async (name, f) => {
      await f("aquece");
      worst = 0;
      const t0 = performance.now();
      const r = await f("trava");
      out[name] = {
        status: r.status,
        pausa: Math.round(worst),
        ms: Math.round(performance.now() - t0),
        message: r.error?.message,
      };
    };
    const js = await loadRunner("js");
    await measure("js", (m) =>
      js.run({ code: m === "trava" ? "while (true) {}" : "1", tests: [] }),
    );
    const py = await loadRunner("python");
    await measure("python", (m) =>
      py.run({ code: m === "trava" ? "while True: pass" : "1", tests: [] }),
    );
    const sql = await loadRunner("sql");
    await measure("sql", (m) =>
      sql.run({
        code:
          m === "trava"
            ? "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT count(*) FROM n"
            : "SELECT 1",
        tests: [],
      }),
    );
    const box = createWebSandbox(document.getElementById("previa"));
    const loops = {
      "web: script": { html: "<p>oi", css: "", js: "let n = 0;\nwhile (true) n++;" },
      "web: atributo": {
        html: '<button onclick="while (true) {}">x</button>',
        css: "",
        js: "document.querySelector('button').click();",
      },
      "web: await sem fim": { html: "", css: "", js: "(async () => { for (;;) await null; })();" },
    };
    for (const [name, files] of Object.entries(loops))
      await measure(name, (m) =>
        box.test(m === "trava" ? files : { html: "", css: "", js: "" }, [
          { name: "x", check: "await wait(50); return false" },
        ]),
      );
    return out;
  });
  for (const [name, r] of Object.entries(results)) {
    check(
      r.status === "tempo-esgotado",
      `${name}: laço infinito não foi encerrado`,
      JSON.stringify(r),
    );
    // A página do site precisa continuar respondendo. 1,5 s é o teto da guarda dentro da prévia,
    // que pode dividir a mesma linha de execução com o site.
    check(r.pausa < 1500, `${name}: a página parou por ${r.pausa} ms`);
    console.log(`  ${name}: encerrado em ${r.ms} ms, maior pausa da página ${r.pausa} ms`);
  }
  await page.close();
}

try {
  const n = onlyIsolation ? 0 : await lessons();
  if (ids.length === 0) {
    await isolation();
    await focus();
    await forms();
    await helpers();
    await freeze();
  }
  console.log(
    `verify:web: ${n} exercício(s) \`web\` · Total ${total} · OK ${total - failures.length} · Falhas ${failures.length}`,
  );
  for (const f of failures) console.error(`  ✗ ${f}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failures.length > 0 ? 1 : 0);
