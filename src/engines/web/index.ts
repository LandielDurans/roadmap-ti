// Página da pessoa num iframe isolado, com testes que rodam lá dentro (ADR 0011).
//
// São dois iframes: a moldura (o que o componente entrega) e a página dentro dela. A moldura
// proíbe a página de navegar para fora, muda a largura e guarda a prévia separada dos testes.
import type { RunResult, TestOutcome } from "@/application/practice/runner";
import { unavailable } from "@/application/practice/runner";
import type { WebExercise, WebFiles } from "@/domain/lesson";
import { explainJs } from "@/engines/js/messages";
import { type BuiltPage, buildPage, buildShell, type WebFile } from "./page";
import type { FromShell, PageMessage, ToShell } from "./page-runtime";

export interface PageLog {
  level: "log" | "aviso" | "erro";
  text: string;
  file?: WebFile;
  line?: number;
}
export interface WebRunResult extends RunResult {
  /** Arquivo de `error.line`. */
  errorFile?: WebFile;
}

export interface WebSandbox {
  /** Mostra os arquivos na prévia. */
  render(files: WebFiles): Promise<void>;
  /** Mostra e roda os testes. `stdout` traz o console da página. */
  test(files: WebFiles, tests: WebExercise["tests"]): Promise<WebRunResult>;
  /** Largura da prévia em px; null ocupa o espaço que houver. */
  setWidth(px: number | null): void;
  dispose(): void;
}
export interface WebSandboxOptions {
  /** Console e erros da prévia, na ordem. Chamado com null quando a prévia recomeça. */
  onLog?(log: PageLog | null): void;
}

const LOAD_MS = 8_000;
const TEST_MS = 8_000;

const LEFT_TEXT =
  "O código tentou levar a página para outro endereço. Aqui dentro a navegação fica desligada: se for um formulário, trate o envio e chame `preventDefault()`.";
const LOOP_TEXT =
  "Um laço rodou por mais de meio segundo sem parar e foi interrompido. Confira a condição: em algum momento ela precisa ficar falsa.";
const NO_FOCUS_TEXT =
  "Este exercício testa o foco do teclado, e o site onde esta página está embutida não deixa mover o foco. Abra o roadmap direto no navegador para verificar.";
const USES_FOCUS = /focus|blur|activeElement|\bTab\b/;

export function createWebSandbox(
  iframe: HTMLIFrameElement,
  options: WebSandboxOptions = {},
): WebSandbox {
  let nextId = 1;
  let width: number | null = null;
  let shell: Promise<void> | null = null;
  let disposed = false;
  const listeners = new Map<number, (m: PageMessage) => void>();
  let onReady = () => {};
  /** Falso quando o site está embutido num lugar que não deixa mover o foco. */
  let canFocus = true;

  const send = (m: ToShell) => iframe.contentWindow?.postMessage(m, "*");
  function onMessage(e: MessageEvent<FromShell>) {
    if (!iframe.contentWindow || e.source !== iframe.contentWindow) return;
    if (e.data.type === "ready") {
      canFocus = e.data.focus;
      onReady();
    } else listeners.get(e.data.id)?.(e.data.message);
  }
  addEventListener("message", onMessage);

  function open(): Promise<void> {
    shell ??= new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        shell = null;
        reject(new Error("moldura bloqueada"));
      }, LOAD_MS);
      onReady = () => {
        clearTimeout(timer);
        send({ type: "view", width });
        resolve();
      };
      iframe.setAttribute("sandbox", "allow-scripts allow-forms");
      // Sem isto o Chromium ignora `focus()` lá dentro, e nenhum teste de teclado passaria.
      iframe.setAttribute("allow", "focus-without-user-activation *");
      iframe.srcdoc = buildShell();
    });
    return shell;
  }
  /** Página que não respondeu: joga a moldura inteira fora. */
  function reset() {
    shell = null;
    listeners.clear();
  }

  function describe(page: BuiltPage, m: Extract<PageMessage, { type: "error" }>) {
    const at = page.locate(m.lines);
    return {
      message: m.loop ? LOOP_TEXT : explainJs(m.head),
      original: m.loop ? undefined : m.head.replace(/^Uncaught /, ""),
      line: at?.line,
      file: at?.file,
    };
  }
  const NOT_RUN = "O JavaScript não chegou a rodar: alguma etiqueta do HTML ficou aberta.";

  async function render(files: WebFiles): Promise<void> {
    await open();
    if (disposed) return;
    const page = buildPage(files);
    const id = nextId++;
    options.onLog?.(null);
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, LOAD_MS);
      listeners.set(id, (m) => {
        if (m.type === "log") options.onLog?.({ level: m.level, text: m.text });
        else if (m.type === "error") {
          const e = describe(page, m);
          options.onLog?.({ level: "erro", text: e.message, file: e.file, line: e.line });
        } else if (m.type === "left") options.onLog?.({ level: "erro", text: LEFT_TEXT });
        else if (m.type === "loaded") {
          if (!m.ranJs) options.onLog?.({ level: "aviso", text: NOT_RUN, file: "html" });
          clearTimeout(timer);
          for (const old of listeners.keys()) if (old < id) listeners.delete(old);
          resolve();
        }
      });
      send({ type: "load", id, html: page.html, test: false });
    });
  }

  /** Cada teste recebe a página recém-carregada: um não estraga o outro. */
  function runOne(files: WebFiles, check: string) {
    const page = buildPage(files, check);
    const id = nextId++;
    return new Promise<{
      ok: boolean;
      error?: string;
      hung: boolean;
      logs: string[];
      problem?: ReturnType<typeof describe> & { loop: boolean };
    }>((resolve) => {
      const logs: string[] = [];
      let problem: (ReturnType<typeof describe> & { loop: boolean }) | undefined;
      const end = (r: { ok: boolean; error?: string; hung: boolean }) => {
        clearTimeout(timer);
        listeners.delete(id);
        send({ type: "drop", id });
        resolve({ ...r, logs, problem });
      };
      const timer = setTimeout(() => end({ ok: false, hung: true }), TEST_MS);
      listeners.set(id, (m) => {
        if (m.type === "log") logs.push(m.text);
        else if (m.type === "error") problem ??= { ...describe(page, m), loop: m.loop };
        else if (m.type === "left") {
          problem ??= {
            message: LEFT_TEXT,
            original: undefined,
            line: undefined,
            file: undefined,
            loop: false,
          };
          end({ ok: false, error: "a página saiu do ar", hung: false });
        } else if (m.type === "result") end({ ok: m.ok, error: m.error, hung: false });
      });
      send({ type: "load", id, html: page.html, test: true });
    });
  }

  async function test(files: WebFiles, tests: WebExercise["tests"]): Promise<WebRunResult> {
    const focused = document.activeElement;
    await open();
    const outcomes: TestOutcome[] = [];
    let logs: string[] = [];
    let problem: Awaited<ReturnType<typeof runOne>>["problem"];
    for (const [i, t] of tests.entries()) {
      const r = await runOne(files, t.check);
      if (r.hung) {
        reset();
        return {
          status: "tempo-esgotado",
          stdout: logs.join("\n"),
          tests: [],
          error: {
            message: "A página parou de responder e foi encerrada. Procure um laço sem fim.",
          },
        };
      }
      // Reprovar aqui seria chute: a resposta pode estar certa e o foco é que não se moveu.
      if (!r.ok && !canFocus && USES_FOCUS.test([t.check, files.html, files.css, files.js].join()))
        return unavailable(NO_FOCUS_TEXT);
      if (i === 0) logs = r.logs;
      problem ??= r.problem;
      outcomes.push({ name: t.name, hint: t.hint, pass: r.ok, got: r.error });
    }
    // Um teste que usa `focus()` leva o foco para dentro do iframe: devolve a quem apertou o botão.
    if (document.activeElement === iframe && focused instanceof HTMLElement) focused.focus();
    const failed = outcomes.some((t) => !t.pass);
    const error = problem && {
      message: problem.message,
      line: problem.line,
      original: problem.original,
    };
    const status = !failed || !problem ? "ok" : problem.loop ? "tempo-esgotado" : "erro-execucao";
    return { status, stdout: logs.join("\n"), tests: outcomes, error, errorFile: problem?.file };
  }

  return {
    render: (files) => render(files).catch(() => {}),
    test: (files, tests) =>
      test(files, tests).catch(() =>
        unavailable("O navegador bloqueou a área isolada onde a página roda."),
      ),
    setWidth(px) {
      width = px;
      send({ type: "view", width });
    },
    dispose() {
      disposed = true;
      removeEventListener("message", onMessage);
      listeners.clear();
      iframe.removeAttribute("srcdoc");
    },
  };
}
