// Worker isolado para o código da pessoa (ADR 0011), usado pelos motores JS, Python e SQL.
//
// No navegador, o worker nasce dentro de um iframe `sandbox="allow-scripts"`: origem opaca, sem
// acesso ao site, ao `localStorage`, ao IndexedDB nem aos cookies. A política de segurança do
// iframe vale também para o worker e corta a rede. Laço infinito fica no worker: a página
// continua respondendo e o worker é encerrado de fora.
//
// No Node (testes das aulas), o mesmo código roda numa `worker_thread`.

export interface WorkerCrash {
  message: string;
  line?: number;
  /** O navegador não deixou criar o worker (política de segurança do host). */
  blocked?: boolean;
}
export interface WorkerEvents {
  onMessage(data: unknown): void;
  /** Erro que o próprio worker não pegou: sintaxe do código ou bloqueio. */
  onCrash(crash: WorkerCrash): void;
}
export interface IsolatedWorker {
  post(data: unknown): void;
  terminate(): void;
}
/**
 * Código do worker. Ele fala com a plataforma por `__canal.send(dado)` e `__canal.on(função)`,
 * definidos aqui, que somem do alcance do programa se o motor quiser.
 */
export interface WorkerSource {
  browser: string;
  node: string;
}

/** Motor que não pôde ser usado aqui. Nunca é culpa de quem escreveu o código. */
export class EngineUnavailable extends Error {}

export const BROWSER_CHANNEL =
  "const __canal={send:postMessage.bind(self),on:f=>addEventListener('message',e=>f(e.data))};";
const NODE_CHANNEL =
  "const {parentPort:__porta}=require('node:worker_threads');const __canal={send:d=>__porta.postMessage(d),on:f=>__porta.on('message',f)};";

/** Sem rede e sem carregar nada de fora. `wasm-unsafe-eval` só libera WebAssembly. */
export const WORKER_FRAME_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:",
  "worker-src blob:",
  "connect-src 'none'",
].join("; ");

export const inNode = (): boolean =>
  typeof process !== "undefined" && typeof process.versions?.node === "string";

type ToFrame =
  | { type: "start"; id: number; source: string }
  | { type: "post"; id: number; data: unknown }
  | { type: "stop"; id: number };
type FromFrame =
  | { type: "ready" }
  | { type: "message"; id: number; data: unknown }
  | { type: "crash"; id: number; crash: WorkerCrash };

/** Roda dentro do iframe, como texto: nada de fora dela pode ser usado. */
function frameRuntime() {
  const workers = new Map<number, Worker>();
  const up = (m: FromFrame) => parent.postMessage(m, "*");
  addEventListener("message", (e: MessageEvent<ToFrame>) => {
    if (e.source !== parent) return;
    const m = e.data;
    if (m.type === "stop") {
      workers.get(m.id)?.terminate();
      workers.delete(m.id);
      return;
    }
    if (m.type === "post") {
      workers.get(m.id)?.postMessage(m.data);
      return;
    }
    const { id } = m;
    try {
      const url = URL.createObjectURL(new Blob([m.source], { type: "text/javascript" }));
      // Clássico de propósito: worker de módulo a partir de `blob:` não nasce em origem opaca.
      const worker = new Worker(url);
      workers.set(id, worker);
      worker.onmessage = (ev) => up({ type: "message", id, data: ev.data });
      worker.onerror = (ev) => {
        ev.preventDefault();
        up({
          type: "crash",
          id,
          crash: { message: ev.message ?? "", line: ev.lineno || undefined, blocked: !ev.message },
        });
      };
    } catch (error) {
      up({ type: "crash", id, crash: { message: String(error), blocked: true } });
    }
  });
  up({ type: "ready" });
}

interface Frame {
  send(m: ToFrame): void;
  listeners: Map<number, WorkerEvents>;
}
let frame: Promise<Frame> | null = null;

function openFrame(): Promise<Frame> {
  frame ??= new Promise<Frame>((resolve, reject) => {
    const el = document.createElement("iframe");
    el.setAttribute("sandbox", "allow-scripts");
    el.setAttribute("aria-hidden", "true");
    el.title = "Área isolada de execução";
    el.tabIndex = -1;
    el.style.display = "none";
    const listeners = new Map<number, WorkerEvents>();
    const timer = setTimeout(() => {
      frame = null;
      el.remove();
      removeEventListener("message", onMessage);
      reject(new EngineUnavailable("O navegador bloqueou a área isolada onde o código roda."));
    }, 8_000);
    function onMessage(e: MessageEvent<FromFrame>) {
      if (e.source !== el.contentWindow || !el.contentWindow) return;
      const m = e.data;
      if (m.type === "ready") {
        clearTimeout(timer);
        resolve({ listeners, send: (out) => el.contentWindow?.postMessage(out, "*") });
      } else if (m.type === "message") listeners.get(m.id)?.onMessage(m.data);
      else listeners.get(m.id)?.onCrash(m.crash);
    }
    addEventListener("message", onMessage);
    el.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${WORKER_FRAME_CSP}"><script>(${frameRuntime})()</script>`;
    document.body.append(el);
  });
  return frame;
}

let nextId = 1;

export async function startWorker(
  source: WorkerSource,
  events: WorkerEvents,
): Promise<IsolatedWorker> {
  if (inNode()) return startNodeWorker(source, events);
  const f = await openFrame();
  const id = nextId++;
  f.listeners.set(id, events);
  f.send({ type: "start", id, source: source.browser });
  return {
    post: (data) => f.send({ type: "post", id, data }),
    terminate: () => {
      f.listeners.delete(id);
      f.send({ type: "stop", id });
    },
  };
}

function startNodeWorker(source: WorkerSource, events: WorkerEvents): IsolatedWorker {
  // Sem `import`: o empacotador do site não pode nem ver um módulo do Node.
  const { Worker } = process.getBuiltinModule("node:worker_threads");
  const worker = new Worker(`${NODE_CHANNEL}\n${source.node}`, { eval: true });
  let live = true;
  worker.on("message", (data: unknown) => live && events.onMessage(data));
  worker.on("error", (error: unknown) => {
    if (live) events.onCrash({ message: String(error) });
  });
  // O processo dos testes pode terminar com um motor parado à espera de trabalho.
  worker.unref();
  return {
    post: (data) => worker.postMessage(data),
    terminate: () => {
      live = false;
      void worker.terminate();
    },
  };
}

let wasm: Promise<boolean> | null = null;
/** O host aceita WebAssembly? Pergunta antes de gastar o download da pessoa. */
export function wasmAllowed(): Promise<boolean> {
  if (inNode()) return Promise.resolve(true);
  wasm ??= new Promise<boolean>((resolve, reject) => {
    // O menor módulo válido: só o cabeçalho.
    const browser = `${BROWSER_CHANNEL}WebAssembly.instantiate(new Uint8Array([0,97,115,109,1,0,0,0])).then(()=>__canal.send(true),()=>__canal.send(false))`;
    startWorker(
      { browser, node: "" },
      { onMessage: (ok) => resolve(ok === true), onCrash: () => resolve(false) },
    ).catch(reject);
  });
  wasm.catch(() => {
    wasm = null;
  });
  return wasm;
}

export const WASM_BLOCKED =
  "O site onde esta página está embutida não deixa executar WebAssembly, que este motor usa. Abra o roadmap no endereço próprio dele para praticar. O resto da aula funciona normalmente.";
