"use client";
// Mini IDE dos exercícios de código (ADR 0011). Serve a todos os motores: só conhece o contrato
// `CodeRunner`.
import { useCallback, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  type CodeRunner,
  loadRunner,
  passed,
  type RunResult,
  type RunStatus,
  unavailable,
} from "@/application/practice/runner";
import { Icon } from "@/components/ui/icons";
import type { CodeExercise, CodeRuntime } from "@/domain/lesson";
import {
  type BigEngine,
  DOWNLOAD_LABEL,
  downloadState,
  LICENSES_PAGE,
  watchDownloads,
} from "@/engines/web/downloads";
import CodeEditor, { type EditorHandle, type EditorMark } from "./editor/CodeEditor";
import { PinScope } from "./editor/PinScope";
import { Console, DataTable, ErrorBlock, scoreText, TestList, Warnings } from "./editor/Results";
import { RunBar } from "./editor/RunBar";
import { SchemaPanel } from "./editor/SchemaPanel";
import { useDraftSaver } from "./editor/useDraftSaver";
import { type Action, useRun } from "./editor/useRun";
import type { LabProps } from "./types";

const FILE: Readonly<Record<CodeRuntime, { name: string; engine: string }>> = {
  java: { name: "Main.java", engine: "Java" },
  c: { name: "main.c", engine: "C" },
  js: { name: "programa.js", engine: "JavaScript" },
  python: { name: "programa.py", engine: "Python" },
  sql: { name: "consulta.sql", engine: "SQLite" },
};
/** O mesmo critério do motor C (docs/motores/c.md): exercício com placa, ou código que pede uma. */
const usesBoard = (e: CodeExercise) =>
  e.runtime === "c" &&
  (Boolean(e.board) ||
    /#include\s*[<"](?:fsk32|Arduino)\.h[>"]|\bvoid\s+loop\s*\(/.test(
      `${e.setup ?? ""}\n${e.starter}`,
    ));
const ERROR_TITLE: Readonly<Record<Exclude<RunStatus, "ok">, string>> = {
  "erro-compilacao": "O código não foi aceito",
  "erro-execucao": "O programa parou com erro",
  "tempo-esgotado": "O programa não terminou",
  "nao-suportado": "Isto o simulador não cobre",
  indisponivel: "O motor não ligou",
};
const READS_INPUT: Partial<Record<CodeRuntime, RegExp>> = {
  java: /\bScanner\b|\bSystem\.in\b/,
  c: /\b(?:scanf|getchar|fgets)\s*\(/,
  js: /\bprompt\s*\(/,
  python: /\binput\s*\(|\bsys\.stdin\b/,
};

const engineOf = (runtime: CodeRuntime): BigEngine | null =>
  runtime === "python" || runtime === "sql" ? runtime : null;
const useDownload = (engine: BigEngine | null) =>
  useSyncExternalStore(
    watchDownloads,
    () => (engine ? downloadState(engine) : null),
    () => null,
  );

interface Outcome {
  /** Muda a cada execução: zera o que estava aberto na lista. */
  id: number;
  action: Action;
  result: RunResult;
}

export default function CodeLab({
  exercise: e,
  solved,
  onSolved,
  draft,
  onDraft,
  load = loadRunner,
}: LabProps<CodeExercise> & { load?(runtime: CodeRuntime): Promise<CodeRunner> }) {
  const id = useId();
  const [start] = useState(draft ?? e.starter);
  const editor = useRef<EditorHandle>(null);
  const [touched, setTouched] = useState(start !== e.starter);
  const [readsInput, setReadsInput] = useState(() => READS_INPUT[e.runtime]?.test(start) ?? false);
  const firstInput = e.runtime === "sql" ? undefined : e.tests.find((t) => t.stdin)?.stdin;
  const [stdin, setStdin] = useState(firstInput ?? "");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [say, setSay] = useState("");
  const { later, flush } = useDraftSaver(onDraft);
  const { busy, start: begin, stop } = useRun<RunResult>();
  const told = useRef(solved);
  const runs = useRef(0);
  const big = engineOf(e.runtime);
  const download = useDownload(big);

  const execute = useCallback(
    async (code: string, tests: CodeExercise["tests"], input: string, signal: AbortSignal) => {
      try {
        const runner = await load(e.runtime);
        const { setup, board } = e;
        return await runner.run({ code, tests, setup, board, stdin: input || undefined, signal });
      } catch {
        return unavailable("O motor desta linguagem não carregou. Pode ser a conexão.");
      }
    },
    [e, load],
  );

  async function go(action: Action) {
    const code = editor.current?.text() ?? start;
    flush();
    setSay(action === "verificar" ? "Verificando…" : "Executando…");
    const r = await begin(action, (signal) =>
      execute(code, action === "verificar" ? e.tests : [], stdin, signal),
    );
    if (r === "parou") {
      setSay("Execução interrompida.");
      return;
    }
    const at = r.error?.line ? { line: r.error.line, column: r.error.column } : null;
    editor.current?.mark(r.status === "indisponivel" ? null : at);
    setOutcome({ id: ++runs.current, action, result: r });
    if (action === "verificar") {
      const good = r.tests.filter((t) => t.pass).length;
      const ok = passed(r);
      setSay(
        ok
          ? "Tudo certo: passou em todos os testes."
          : r.status === "ok"
            ? scoreText(good, e.tests.length)
            : ERROR_TITLE[r.status],
      );
      if (ok && !told.current) {
        told.current = true;
        onSolved();
      }
    } else setSay(r.status === "ok" ? "Executou até o fim." : ERROR_TITLE[r.status]);
  }

  const result = outcome?.result;
  const ok = outcome?.action === "verificar" && result !== undefined && passed(result);
  const neutral = result?.status === "nao-suportado" || result?.status === "indisponivel";
  const goTo = (at: EditorMark) => editor.current?.goTo(at);
  const showInput = e.runtime !== "sql" && (firstInput !== undefined || readsInput);
  const { name } = FILE[e.runtime];
  const engine = usesBoard(e) ? "C, placa simulada" : FILE[e.runtime].engine;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: só ouve o atalho Ctrl+Enter vindo de dentro
    <div
      className="ide"
      data-runtime={e.runtime}
      data-ok={ok || undefined}
      onKeyDown={(ev) => {
        if (ev.defaultPrevented || ev.key !== "Enter" || !(ev.ctrlKey || ev.metaKey)) return;
        ev.preventDefault();
        void go("verificar");
      }}
    >
      <div className="ide-bar">
        <p className="ide-file">
          <Icon name={e.runtime === "sql" ? "data" : "terminal"} size={16} />
          {name}
          <span>{engine}</span>
        </p>
        {touched ? (
          <button
            type="button"
            className="ide-tool"
            onClick={() => {
              editor.current?.replace(e.starter);
              setSay("Código do começo de volta. Ctrl+Z no editor desfaz.");
              editor.current?.mark(null);
            }}
          >
            <Icon name="reset" size={16} />
            Restaurar
          </button>
        ) : null}
      </div>

      {e.runtime === "sql" && e.setup ? (
        <SchemaPanel
          setup={e.setup}
          load={async (code) => {
            const r = await execute(code, [], "", new AbortController().signal);
            return r.status === "ok" ? (r.tables ?? []) : null;
          }}
        />
      ) : null}

      <CodeEditor
        ref={editor}
        initial={start}
        lang={e.runtime}
        setup={e.runtime === "sql" ? e.setup : undefined}
        label={`Código em ${engine}`}
        onChange={(text) => {
          later(text);
          setTouched(text !== e.starter);
          setReadsInput(READS_INPUT[e.runtime]?.test(text) ?? false);
        }}
        onRun={() => void go("executar")}
        onVerify={() => void go("verificar")}
      />

      {showInput ? (
        <div className="ide-stdin">
          <label htmlFor={`${id}-in`}>Entrada usada em “Executar”, uma por linha</label>
          <textarea
            id={`${id}-in`}
            value={stdin}
            rows={Math.min(5, Math.max(2, stdin.split("\n").length))}
            spellCheck={false}
            autoCapitalize="off"
            onChange={(ev) => setStdin(ev.target.value)}
          />
        </div>
      ) : null}

      <RunBar busy={busy} onRun={go} onStop={stop} />
      {big && download ? <DownloadNote engine={big} state={download} busy={busy !== null} /> : null}
      <p
        className="ide-say"
        role="status"
        data-tone={ok ? "ok" : undefined}
        // O bloco de erro logo abaixo já mostra o mesmo título: aqui fica só para o leitor de tela.
        data-quiet={(!busy && result !== undefined && result.status !== "ok") || undefined}
      >
        {say}
      </p>

      <div className="ide-out" data-stale={busy ? true : undefined}>
        {result?.error && result.status !== "ok" ? (
          <ErrorBlock
            title={ERROR_TITLE[result.status]}
            tone={neutral ? "neutro" : "erro"}
            error={result.error}
            onGoTo={goTo}
            action={
              result.status === "indisponivel" ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => void go(outcome?.action ?? "executar")}
                >
                  <Icon name="reset" size={18} />
                  Tentar de novo
                </button>
              ) : result.status === "nao-suportado" ? (
                <p className="ide-quiet">
                  Seu código pode estar certo. Isto não conta como erro: tente de outro jeito.
                </p>
              ) : null
            }
          />
        ) : null}
        <section className="ide-panel" aria-label="Testes">
          <h4>{outcome?.action === "verificar" ? "Testes" : "O que será conferido"}</h4>
          <TestList
            key={outcome?.id ?? 0}
            names={e.tests.map((t) => t.name)}
            outcomes={outcome?.action === "verificar" ? outcome.result.tests : []}
          />
        </section>
        {result?.warnings && result.warnings.length > 0 ? (
          <Warnings items={result.warnings} onGoTo={goTo} />
        ) : null}
        {result?.pins && result.pins.length > 0 ? (
          <PinScope key={outcome?.id} pins={result.pins} board={e.board} />
        ) : null}
        {result?.tables && result.tables.length > 0 ? (
          <section className="ide-panel ide-tables" aria-label="Resultado">
            <h4>Resultado</h4>
            {result.tables.map((t, i) => (
              <DataTable
                // biome-ignore lint/suspicious/noArrayIndexKey: resultado imutável de uma execução
                key={`${outcome?.id}-${i}`}
                table={t}
                title={(result.tables?.length ?? 0) > 1 ? `Consulta ${i + 1}` : "Sua consulta"}
              />
            ))}
          </section>
        ) : null}
        {result && (result.stdout !== "" || (!result.tables?.length && result.status === "ok")) ? (
          <Console text={result.stdout} empty="O programa não escreveu nada." />
        ) : null}
      </div>
    </div>
  );
}

const ENGINE_NAME: Readonly<Record<BigEngine, string>> = { python: "Python", sql: "SQLite" };
function DownloadNote({
  engine,
  state,
  busy,
}: {
  engine: BigEngine;
  state: ReturnType<typeof downloadState>;
  busy: boolean;
}) {
  if (state.phase === "pronto") return null;
  const name = ENGINE_NAME[engine];
  if (state.phase === "parado")
    return busy ? null : (
      <p className="ide-quiet">
        Na primeira execução o {name} de verdade é baixado para o seu navegador: cerca de{" "}
        {DOWNLOAD_LABEL[engine]}.{" "}
        <a href={`./${LICENSES_PAGE}`} target="_blank" rel="noopener">
          Licenças
        </a>
      </p>
    );
  const pct = Math.round((state.loaded / Math.max(1, state.total)) * 100);
  return (
    <div className="ide-download">
      <label>
        <span>
          {state.phase === "baixando" ? `Baixando o ${name}: ${pct}%` : `Ligando o ${name}…`}
        </span>
        <progress
          max={100}
          value={state.phase === "baixando" ? pct : undefined}
          aria-label={`Download do ${name}`}
        />
      </label>
    </div>
  );
}
