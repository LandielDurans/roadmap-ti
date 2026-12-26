"use client";
// Trilha de aprendizado interativa (ADR 0012): etapas na horizontal, um fio contínuo por trilha e o
// caminho de cada tópico aceso ao escolhê-lo.
import { useEffect, useMemo, useRef, useState } from "react";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import { buildTrail, focusOn, type TrailFocus } from "@/application/trail/trail";
import { currentPhase } from "@/components/map/useAreaMap";
import { ThreadPicker } from "@/components/trail/ThreadPicker";
import { TopicSheet } from "@/components/trail/TopicSheet";
import { type BoardHandle, type Lit, TrailBoard } from "@/components/trail/TrailBoard";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { hasLesson } from "@/content/lessons";

/** O caminho do tópico escolhido, em uma frase. */
function pathText({ before, after }: TrailFocus, pending: number): string {
  const some = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const opens = after.size > 0 ? ` e libera ${after.size}` : "";
  if (before.size === 0) return `não depende de nenhum outro${opens}.`;
  const comes = some(before.size, "tópico vem", "tópicos vêm");
  const left = pending === 0 ? "nenhum pendente" : some(pending, "pendente", "pendentes");
  return `${comes} antes (${left})${opens}.`;
}

export function TracksView() {
  const content = useContent();
  const { app, hydrated } = useProgress();
  const trail = useMemo(() => buildTrail(content, app, hasLesson), [content, app]);
  const [chosen, setChosen] = useState<{ kind: "fio" | "topico"; id: string } | null>(null);
  const [open, setOpen] = useState(false);
  const board = useRef<BoardHandle>(null);
  const putOutButton = useRef<HTMLButtonElement>(null);

  const states = trail.stages.map((s) => (s.progress === 1 ? "done" : "todo"));
  const finished = states.every((s) => s === "done");
  const here = finished ? -1 : currentPhase(content, app, states);

  const lit = useMemo((): Lit => {
    if (!chosen) return null;
    if (chosen.kind === "fio") return { kind: "fio", id: chosen.id };
    const focus = focusOn(trail, chosen.id);
    return focus && { kind: "topico", focus };
  }, [trail, chosen]);
  const topicId = chosen?.kind === "topico" ? chosen.id : null;
  const topic = content.topics.find((t) => t.id === topicId) ?? null;
  const thread = lit?.kind === "fio" ? trail.threads.find((t) => t.id === lit.id) : undefined;

  useEffect(() => {
    if (!open || !topicId) return;
    const panel = document.querySelector<HTMLElement>("dialog.sheet[open]");
    const { offsetWidth: right = 0, offsetHeight: bottom = 0 } = panel ?? {};
    const beside = right < window.innerWidth;
    board.current?.showBeside(topicId, beside ? { right, bottom: 0 } : { right: 0, bottom });
  }, [open, topicId]);

  // Quem entrou na aula por aqui e volta encontra o foco no cartão de onde saiu.
  const left = useRef<string | null>(null);
  useEffect(() => {
    if (left.current) board.current?.card(left.current)?.focus({ preventScroll: true });
    left.current = null;
  }, []);

  /** Apaga. O botão some junto: se o foco estava nele, passa para o que estava aceso. */
  const putOut = (byKeyboard: boolean) => {
    if (document.activeElement === putOutButton.current) {
      if (topicId && byKeyboard) board.current?.focus(topicId);
      else if (topicId) board.current?.card(topicId)?.focus({ preventScroll: true });
      else document.querySelector<HTMLElement>(".trilha-pick[aria-pressed='true']")?.focus();
    }
    setChosen(null);
  };

  const pickThread = (id: string) => {
    if (thread?.id === id) return setChosen(null);
    setChosen({ kind: "fio", id });
    const next = trail.threads.find((t) => t.id === id);
    const pending = next?.nodes.find((n) => trail.nodes.get(n)?.state !== "done");
    const stage = trail.nodes.get(pending ?? next?.nodes[0] ?? "")?.stage;
    if (next && stage !== undefined) board.current?.showStage(stage, next.stages);
  };

  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: só soma o Esc aos controles de dentro */}
      <div
        className="grid gap-4"
        onKeyDown={(e) => {
          if (e.key === "Escape" && chosen) {
            e.preventDefault();
            putOut(true);
          }
        }}
      >
        <header className="trilha-head">
          <h1 tabIndex={-1} data-view-title className="text-3xl font-bold outline-none">
            {content.area.tabs.trilhas.title}
          </h1>
          <div className="trilha-legend">
            <p aria-live="polite">
              {thread ? (
                <>
                  {thread.description}{" "}
                  <strong>
                    {thread.done} de {thread.nodes.length} concluídos
                  </strong>
                </>
              ) : lit?.kind === "topico" && topic ? (
                <>
                  <strong>
                    <RichText text={topic.title} />
                  </strong>
                  : {pathText(lit.focus, trail.nodes.get(topic.id)?.pending ?? 0)}
                </>
              ) : (
                "Escolha uma trilha ou um tópico para acender o caminho."
              )}
            </p>
            {lit ? (
              <button
                ref={putOutButton}
                type="button"
                className="btn"
                // `detail` é 0 quando o clique vem do teclado.
                onClick={(e) => putOut(e.detail === 0)}
              >
                <Icon name="close" size={18} />
                <span>Mostrar tudo</span>
              </button>
            ) : null}
          </div>
          <ThreadPicker threads={trail.threads} value={thread?.id ?? null} onPick={pickThread} />
        </header>
        <TrailBoard
          ref={board}
          trail={trail}
          here={here}
          ready={hydrated}
          lit={lit}
          panelOpen={open}
          onOpen={(id) => {
            setChosen({ kind: "topico", id });
            setOpen(true);
          }}
        />
      </div>
      <TopicSheet
        topic={topic}
        trail={trail}
        open={open}
        onClose={() => setOpen(false)}
        onPick={(id) => setChosen({ kind: "topico", id })}
        onEnter={() => {
          left.current = topicId;
          setOpen(false);
        }}
        returnFocus={() => (topicId ? (board.current?.card(topicId) ?? null) : null)}
      />
    </>
  );
}
