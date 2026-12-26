"use client";
// Terminal dos exercícios de Linux (ADR 0011). A máquina roda aqui no navegador; os objetivos olham
// o estado final dela, e não o comando que a pessoa escolheu.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Icon } from "@/components/ui/icons";
import type { TerminalExercise } from "@/domain/lesson";
import { CommandLine, type LineHandle } from "./terminal/CommandLine";
import { Goals } from "./terminal/Goals";
import { Line } from "./terminal/Output";
import { Editor, Pager } from "./terminal/Screens";
import { Session } from "./terminal/session";
import type { LabProps } from "./types";

/** Quantas letras cabem na tela do terminal, pela largura real da fonte. */
function measure(body: HTMLElement): { cols: number; rows: number } {
  const probe = document.createElement("span");
  probe.className = "term-probe";
  probe.textContent = "0".repeat(50);
  body.append(probe);
  const { width, height } = probe.getBoundingClientRect();
  probe.remove();
  const css = getComputedStyle(body);
  const inner =
    body.clientWidth - Number.parseFloat(css.paddingLeft) - Number.parseFloat(css.paddingRight);
  if (!(width > 0) || !(inner > 0)) return { cols: 80, rows: 24 };
  return {
    cols: Math.max(20, Math.floor(inner / (width / 50))),
    rows: Math.max(8, Math.floor(body.clientHeight / height)),
  };
}

/** Ligar a máquina e refazer a sessão leva um instante: a tela aparece antes. */
export default function TerminalLab(props: LabProps<TerminalExercise>) {
  const { exercise, draft } = props;
  const body = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<Session | null>(null);
  // O rascunho só interessa na abertura; depois a própria sessão manda.
  const start = useRef(draft);
  useEffect(() => {
    const t = setTimeout(() => {
      const { cols, rows } = body.current ? measure(body.current) : { cols: 80, rows: 24 };
      setSession(new Session(exercise, start.current, cols, rows));
    }, 0);
    return () => clearTimeout(t);
  }, [exercise]);
  if (session) return <Terminal {...props} session={session} />;
  return (
    <div className="term-lab">
      <Goals goals={exercise.goals.map((g) => ({ name: g.name, pass: false }))} />
      <div className="term-win">
        <div className="term-bar" />
        <div ref={body} className="term-body">
          <p className="term-note">Ligando a máquina…</p>
        </div>
      </div>
    </div>
  );
}

const TYPED_KEYS: [string, string][] = [
  ["|", "Barra vertical"],
  ["/", "Barra"],
  ["-", "Hífen"],
  ["~", "Til"],
  [">", "Maior que"],
  ["$", "Cifrão"],
  ["*", "Asterisco"],
  ["'", "Aspa simples"],
  ['"', "Aspas duplas"],
  ["&", "E comercial"],
];

function Terminal({
  solved,
  onSolved,
  onDraft,
  session,
}: LabProps<TerminalExercise> & { session: Session }) {
  const view = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot);
  const line = useRef<LineHandle>(null);
  const body = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(80);
  const [asking, setAsking] = useState(false);
  const [say, setSay] = useState("");
  const told = useRef(solved);
  /** A pessoa rolou para ler: a saída nova não puxa a tela de volta. */
  const stick = useRef(true);
  const { mode, screen, goals, entries } = view;
  // Com um programa na frente não há prompt: vale a última conta e máquina que apareceram.
  const host = useRef("terminal");
  host.current = /[\w-]+@[\w-]+/.exec(view.prompt)?.[0] ?? host.current;
  const done = goals.filter((g) => g.pass).length;
  const ok = done === goals.length;

  /** Depois de cada passo dado pela pessoa: guarda o rascunho e confere se terminou. */
  const after = useCallback(() => {
    const v = session.snapshot();
    onDraft(session.draft);
    if (v.news.length > 0)
      setSay(
        `${v.news.length > 1 ? "Objetivos cumpridos" : "Objetivo cumprido"}: ${v.news.join("; ").replace(/`/g, "")}.${v.goals.every((g) => g.pass) ? " Todos cumpridos." : ""}`,
      );
    if (!told.current && v.goals.every((g) => g.pass)) {
      told.current = true;
      onSolved();
    }
  }, [session, onDraft, onSolved]);

  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const refit = () => {
      const m = measure(el);
      setCols(m.cols);
      session.resize(m.cols, m.rows);
    };
    refit();
    // A fonte pode chegar depois da primeira medida.
    void document.fonts?.ready.then(refit);
    if (typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(refit);
    seen.observe(el);
    return () => seen.disconnect();
  }, [session]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a cada saída nova
  useLayoutEffect(() => {
    const el = body.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [entries, view.tail, screen]);

  // Programa em primeiro plano: o tempo passa sozinho, cada vez mais rápido, até alguém interromper.
  useEffect(() => {
    if (mode !== "running") return;
    let n = 0;
    const t = setInterval(() => {
      if (document.hidden) return;
      n++;
      session.tick(n < 12 ? 1000 : n < 40 ? 5000 : 30_000);
      after();
    }, 500);
    return () => clearInterval(t);
  }, [mode, session, after]);

  // O programa em tela cheia fechou: a digitação volta para a linha.
  const full = screen !== undefined;
  const wasFull = useRef(full);
  useEffect(() => {
    if (wasFull.current && !full) line.current?.focus();
    wasFull.current = full;
  }, [full]);

  const act = (step: () => void) => {
    stick.current = true;
    step();
    after();
  };
  const restart = () => {
    if (view.used && !asking) {
      setAsking(true);
      return;
    }
    setAsking(false);
    const used = view.used;
    session.restart();
    if (used) onDraft(session.draft);
    setSay("Máquina reiniciada.");
    line.current?.focus();
  };

  return (
    <div className="term-lab" data-ok={ok || undefined}>
      <Goals goals={goals} />
      <div className="term-win">
        <div className="term-bar">
          <p className="term-host">
            <Icon name="terminal" size={16} />
            {host.current}
          </p>
          <span className="term-score" data-ok={ok || undefined}>
            <span aria-hidden="true">
              {done}/{goals.length}
            </span>
            <span className="sr-only">
              {done} de {goals.length} objetivos cumpridos
            </span>
          </span>
          {mode === "running" ? (
            <button type="button" className="term-tool" onClick={() => line.current?.interrupt()}>
              <kbd>Ctrl+C</kbd> Interromper
            </button>
          ) : null}
          <button
            type="button"
            className="term-tool"
            data-ask={asking || undefined}
            onClick={restart}
            onBlur={() => setAsking(false)}
          >
            <Icon name="reset" size={16} />
            <span>{asking ? "Apagar tudo e recomeçar?" : "Reiniciar"}</span>
          </button>
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: clicar no vazio leva o foco à linha, que já é acessível pelo teclado */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: idem */}
        <div
          ref={body}
          className="term-body"
          hidden={full}
          onScroll={(e) => {
            const t = e.currentTarget;
            stick.current = t.scrollTop + t.clientHeight >= t.scrollHeight - 24;
          }}
          onClick={(e) => {
            if (window.getSelection()?.isCollapsed ?? true)
              if (!(e.target as Element).closest("button, a, textarea")) line.current?.focus();
          }}
        >
          <div className="term-log" role="log" aria-label="Saída do terminal">
            {entries.map((e) => (
              <Line key={e.id} entry={e} />
            ))}
            {mode === "closed" ? (
              <p className="term-note">Sessão encerrada. O próximo comando abre outra.</p>
            ) : null}
          </div>
          <CommandLine
            ref={line}
            session={session}
            view={view}
            cols={cols}
            onSubmit={(l) => act(() => session.type(l))}
            onKey={(k, typed) => act(() => session.press(k, typed))}
          />
        </div>
        {screen?.kind === "editor" ? (
          <Editor
            key={screen.title}
            screen={screen}
            onAnswer={(save, stay) => act(() => session.answer(save, stay))}
          />
        ) : screen ? (
          <Pager screen={screen} onClose={() => act(() => session.answer(null))} />
        ) : (
          <div className="term-keys" role="toolbar" aria-label="Teclas do terminal">
            <Tap label="Completar" onPress={() => line.current?.tab()}>
              Tab
            </Tap>
            <Tap label="Comando anterior" onPress={() => line.current?.up()}>
              ↑
            </Tap>
            <Tap label="Comando seguinte" onPress={() => line.current?.down()}>
              ↓
            </Tap>
            <Tap label="Cursor para a esquerda" onPress={() => line.current?.move(-1)}>
              ←
            </Tap>
            <Tap label="Cursor para a direita" onPress={() => line.current?.move(1)}>
              →
            </Tap>
            {TYPED_KEYS.map(([k, label]) => (
              <Tap key={k} label={label} onPress={() => line.current?.insert(k)}>
                {k}
              </Tap>
            ))}
            <Tap label="Ctrl+C, interromper" onPress={() => line.current?.interrupt()}>
              ^C
            </Tap>
            <Tap label="Ctrl+D, fim da entrada" onPress={() => line.current?.end()}>
              ^D
            </Tap>
          </div>
        )}
      </div>
      <p className="term-help">
        <kbd>Tab</kbd> completa, <kbd>↑</kbd> repete, <kbd>Ctrl+C</kbd> interrompe,{" "}
        <kbd>Ctrl+R</kbd> busca no histórico. Para sair do terminal pelo teclado, <kbd>Esc</kbd> e
        depois <kbd>Tab</kbd>.
      </p>
      <p className="sr-only" role="status">
        {say}
      </p>
    </div>
  );
}

function Tap({ label, onPress, children }: { label: string; onPress(): void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      tabIndex={-1}
      // Segura o foco na linha: senão o teclado do celular fecharia a cada toque.
      onPointerDown={(e) => e.preventDefault()}
      onClick={onPress}
    >
      {children}
    </button>
  );
}
