"use client";
// Exercício de front-end: três arquivos, prévia ao vivo e testes rodando dentro da página.
import { type KeyboardEvent, useCallback, useEffect, useId, useRef, useState } from "react";
import { passed } from "@/application/practice/runner";
import { SegmentedControl } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { WebExercise, WebFiles } from "@/domain/lesson";
import {
  createWebSandbox,
  type PageLog,
  type WebRunResult,
  type WebSandbox,
  type WebSandboxOptions,
} from "@/engines/web";
import CodeEditor, { type EditorHandle } from "./editor/CodeEditor";
import { ErrorBlock, scoreText, TestList } from "./editor/Results";
import { RunBar } from "./editor/RunBar";
import { useDraftSaver } from "./editor/useDraftSaver";
import { type Action, useRun } from "./editor/useRun";
import { lintCss, lintHtml } from "./editor/web-lint";
import type { LabProps } from "./types";

type FileKey = keyof WebFiles;
const NOT_CHECKED = "Não deu para conferir aqui";
const FILES: readonly FileKey[] = ["html", "css", "js"];
const NAME: Readonly<Record<FileKey, string>> = {
  html: "index.html",
  css: "style.css",
  js: "script.js",
};
const WIDTHS = [
  { value: "livre", label: "Livre", px: null },
  { value: "celular", label: "Celular", px: 360 },
  { value: "tablet", label: "Tablet", px: 768 },
  { value: "computador", label: "Computador", px: 1280 },
] as const;
type Width = (typeof WIDTHS)[number]["value"];

/** Rascunho: só os arquivos que a pessoa edita, em JSON. Rascunho estragado volta ao começo. */
export function readDraft(draft: string | null, e: WebExercise): WebFiles {
  const files = { ...e.starter };
  if (draft === null) return files;
  try {
    const saved: unknown = JSON.parse(draft);
    if (typeof saved !== "object" || saved === null) return files;
    for (const f of e.editable) {
      const text = (saved as Partial<Record<FileKey, unknown>>)[f];
      if (typeof text === "string") files[f] = text;
    }
  } catch {
    // Rascunho de outro formato.
  }
  return files;
}
const pick = (files: WebFiles, keys: readonly FileKey[]) =>
  Object.fromEntries(keys.map((k) => [k, files[k]]));

function lint(files: WebFiles, editable: readonly FileKey[]): PageLog[] {
  const supports = globalThis.CSS?.supports?.bind(globalThis.CSS);
  return [
    ...(editable.includes("html") ? lintHtml(files.html) : []).map((n) => ({
      ...n,
      file: "html" as const,
    })),
    ...(editable.includes("css") && supports ? lintCss(files.css, supports) : []).map((n) => ({
      ...n,
      file: "css" as const,
    })),
  ].map((n) => ({ ...n, level: "aviso" as const }));
}

export default function WebLab({
  exercise: e,
  solved,
  onSolved,
  draft,
  onDraft,
  sandbox: createSandbox = createWebSandbox,
}: LabProps<WebExercise> & {
  sandbox?(iframe: HTMLIFrameElement, options: WebSandboxOptions): WebSandbox;
}) {
  const id = useId();
  const [start] = useState(() => readDraft(draft, e));
  const files = useRef<WebFiles>({ ...start });
  const editors = useRef<Partial<Record<FileKey, EditorHandle | null>>>({});
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<WebSandbox | null>(null);
  const tabRefs = useRef<Partial<Record<FileKey, HTMLButtonElement | null>>>({});
  const [tab, setTab] = useState<FileKey>(e.editable[0] ?? "html");
  const [width, setWidth] = useState<Width>("livre");
  const [logs, setLogs] = useState<PageLog[]>([]);
  const [notes, setNotes] = useState<PageLog[]>(() => lint(start, e.editable));
  const [touched, setTouched] = useState(() => e.editable.some((f) => start[f] !== e.starter[f]));
  const [outcome, setOutcome] = useState<{ id: number; result: WebRunResult } | null>(null);
  const [say, setSay] = useState("");
  const editable = new Set<FileKey>(e.editable);
  // Arquivo vazio que a pessoa não pode editar só ocuparia lugar.
  const shown = FILES.filter((f) => editable.has(f) || e.starter[f].trim() !== "");
  const { later, flush } = useDraftSaver(onDraft);
  const { busy, start: begin, stop } = useRun<WebRunResult>();
  const told = useRef(solved);
  const runs = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Uma moldura por laboratório; a prévia espera a pessoa parar de digitar.
  useEffect(() => {
    if (!frame.current) return;
    const made = createSandbox(frame.current, {
      onLog: (log) => setLogs((all) => (log === null ? [] : [...all, log].slice(-200))),
    });
    box.current = made;
    void made.render(files.current);
    return () => {
      clearTimeout(timer.current);
      box.current = null;
      made.dispose();
    };
  }, [createSandbox]);

  const preview = useCallback(() => {
    clearTimeout(timer.current);
    setNotes(lint(files.current, e.editable));
    void box.current?.render(files.current);
  }, [e.editable]);

  function edit(file: FileKey, text: string) {
    files.current = { ...files.current, [file]: text };
    later(JSON.stringify(pick(files.current, e.editable)));
    setTouched(e.editable.some((f) => files.current[f] !== e.starter[f]));
    clearTimeout(timer.current);
    timer.current = setTimeout(preview, 600);
  }

  async function go(action: Action) {
    flush();
    if (action === "executar") {
      preview();
      setSay("Página recarregada.");
      return;
    }
    clearTimeout(timer.current);
    setSay("Verificando…");
    const now = files.current;
    const r = await begin(action, async () => {
      const made = box.current;
      if (!made) return { status: "indisponivel", stdout: "", tests: [] };
      await made.render(now);
      return made.test(now, e.tests);
    });
    if (r === "parou") {
      setSay("Verificação interrompida.");
      return;
    }
    setNotes(lint(now, e.editable));
    setOutcome({ id: ++runs.current, result: r });
    for (const f of FILES)
      editors.current[f]?.mark(r.error?.line && r.errorFile === f ? { line: r.error.line } : null);
    const good = r.tests.filter((t) => t.pass).length;
    const ok = passed(r);
    setSay(
      ok
        ? "Tudo certo: passou em todos os testes."
        : r.tests.length > 0
          ? scoreText(good, e.tests.length)
          : r.status === "indisponivel"
            ? NOT_CHECKED
            : "A página não respondeu.",
    );
    if (ok && !told.current) {
      told.current = true;
      onSolved();
    }
  }

  function goTo(file: FileKey, line: number) {
    setTab(file);
    // A aba precisa estar visível para receber o foco.
    requestAnimationFrame(() => editors.current[file]?.goTo({ line }));
  }
  function onTabKey(ev: KeyboardEvent) {
    const i = shown.indexOf(tab);
    const next = {
      ArrowRight: shown[(i + 1) % shown.length],
      ArrowLeft: shown[(i + shown.length - 1) % shown.length],
      Home: shown[0],
      End: shown.at(-1),
    }[ev.key];
    if (!next) return;
    ev.preventDefault();
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  const result = outcome?.result;
  const ok = result !== undefined && passed(result);
  const lines = [...notes, ...logs];

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: só ouve o atalho Ctrl+Enter vindo de dentro
    <div
      className="ide weblab"
      data-ok={ok || undefined}
      onKeyDown={(ev) => {
        if (ev.defaultPrevented || ev.key !== "Enter" || !(ev.ctrlKey || ev.metaKey)) return;
        ev.preventDefault();
        void go("verificar");
      }}
    >
      <div className="weblab-split">
        <div className="weblab-files">
          <div className="ide-bar">
            <div role="tablist" aria-label="Arquivos" className="ide-tabs" onKeyDown={onTabKey}>
              {shown.map((f) => (
                <button
                  key={f}
                  ref={(el) => {
                    tabRefs.current[f] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${f}`}
                  aria-selected={tab === f}
                  aria-controls={`${id}-${f}`}
                  tabIndex={tab === f ? 0 : -1}
                  onClick={() => setTab(f)}
                >
                  {f.toUpperCase()}
                  {editable.has(f) ? null : <span className="ide-lock">só leitura</span>}
                </button>
              ))}
            </div>
            {touched ? (
              <button
                type="button"
                className="ide-tool"
                onClick={() => {
                  for (const f of e.editable) editors.current[f]?.replace(e.starter[f]);
                  setSay("Arquivos do começo de volta. Ctrl+Z no editor desfaz.");
                }}
              >
                <Icon name="reset" size={16} />
                Restaurar
              </button>
            ) : null}
          </div>
          {shown.map((f) => (
            <div
              key={f}
              role="tabpanel"
              id={`${id}-${f}`}
              aria-labelledby={`${id}-tab-${f}`}
              hidden={tab !== f}
            >
              <CodeEditor
                ref={(h) => {
                  editors.current[f] = h;
                }}
                initial={start[f]}
                lang={f}
                label={`Arquivo ${NAME[f]}`}
                readOnly={!editable.has(f)}
                minLines={10}
                onChange={(text) => edit(f, text)}
                onRun={() => void go("executar")}
                onVerify={() => void go("verificar")}
              />
            </div>
          ))}
        </div>

        <section className="weblab-view" aria-label="Prévia da página">
          <SegmentedControl
            label="Largura da prévia"
            hideLabel
            value={width}
            options={WIDTHS.map(({ value, label }) => ({ value, label }))}
            onChange={(w) => {
              setWidth(w);
              box.current?.setWidth(WIDTHS.find((x) => x.value === w)?.px ?? null);
            }}
          />
          <iframe
            ref={frame}
            title="Prévia da sua página"
            className="weblab-frame"
            sandbox="allow-scripts allow-forms"
          />
        </section>
      </div>

      <RunBar busy={busy} onRun={go} onStop={stop} runLabel="Recarregar" />
      <p
        className="ide-say"
        role="status"
        data-tone={ok ? "ok" : undefined}
        // O bloco de erro repete esta frase no título: aqui fica só para o leitor de tela.
        data-quiet={(!busy && result?.status === "indisponivel") || undefined}
      >
        {say}
      </p>

      <div className="ide-out" data-stale={busy ? true : undefined}>
        {result?.error && !ok ? (
          <ErrorBlock
            title={
              result.status === "indisponivel"
                ? NOT_CHECKED
                : result.status === "tempo-esgotado"
                  ? "A página travou"
                  : "O script parou com erro"
            }
            tone={result.status === "indisponivel" ? "neutro" : "erro"}
            error={result.error}
            where={result.errorFile ? NAME[result.errorFile] : undefined}
            onGoTo={(at) => goTo(result.errorFile ?? "js", at.line)}
          />
        ) : null}
        <section className="ide-panel" aria-label="Testes">
          <h4>{result ? "Testes" : "O que será conferido"}</h4>
          <TestList
            key={outcome?.id ?? 0}
            names={e.tests.map((t) => t.name)}
            outcomes={result?.tests ?? []}
          />
        </section>
        {lines.length > 0 ? (
          <section className="ide-panel" aria-label="Console">
            <h4>Console</h4>
            <ul className="weblab-log">
              {lines.map(({ level, text, file, line }, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: o console só cresce no fim
                <li key={i} data-level={level}>
                  <span className="weblab-text">
                    {level === "log" ? null : (
                      <span className="sr-only">{level === "erro" ? "Erro: " : "Aviso: "}</span>
                    )}
                    {level === "log" ? text : <RichText text={text} />}
                  </span>
                  {file && line ? (
                    <button type="button" className="ide-link" onClick={() => goTo(file, line)}>
                      {file.toUpperCase()}, linha {line}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
