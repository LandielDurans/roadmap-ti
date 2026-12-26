"use client";
// O quadro: uma coluna por etapa, com os tópicos em lista, e os fios por trás. Os cartões seguem o
// fluxo normal da página; só os vãos entre eles e o desenho dos fios vêm da geometria.
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Trail, TrailFocus, TrailNode } from "@/application/trail/trail";
import { toD } from "@/components/map/geometry";
import { useWidth } from "@/components/map/useMapStage";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { Bead, stateText } from "./Bead";
import { columnsFor, layoutTrail, linkPath } from "./geometry";
import { StageStrip } from "./StageStrip";
import { motion, useBoardScroll, useCardHeights } from "./useBoard";

/** O que está aceso: um fio inteiro ou o caminho de um tópico. */
export type Lit = { kind: "fio"; id: string } | { kind: "topico"; focus: TrailFocus } | null;

export interface BoardHandle {
  /** Mostra o tópico com o painel aberto, que cobre `covered` pixels da direita ou de baixo. */
  showBeside: (id: string, covered: { right: number; bottom: number }) => void;
  /** Leva à etapa, se nenhuma das listadas estiver à vista. */
  showStage: (stage: number, unless: readonly number[]) => void;
  focus: (id: string) => void;
  card: (id: string) => HTMLElement | null;
}

/** Papel do cartão no que está aceso; `undefined` com a trilha em repouso. */
function roleOf(node: TrailNode, lit: Lit): "eu" | "antes" | "depois" | "fio" | "fora" | undefined {
  if (!lit) return undefined;
  if (lit.kind === "fio") return node.thread === lit.id ? "fio" : "fora";
  if (node.id === lit.focus.id) return "eu";
  if (lit.focus.before.has(node.id)) return "antes";
  return lit.focus.after.has(node.id) ? "depois" : "fora";
}

const ROLE_TEXT = {
  antes: ", vem antes do escolhido",
  depois: ", liberado pelo escolhido",
} as const;

export function TrailBoard({
  trail,
  here,
  ready,
  lit,
  panelOpen,
  onOpen,
  ref,
}: {
  trail: Trail;
  /** Etapa em que a pessoa está; -1 quando a trilha acabou. */
  here: number;
  /** O progresso salvo já chegou. */
  ready: boolean;
  lit: Lit;
  panelOpen: boolean;
  onOpen: (id: string) => void;
  ref: Ref<BoardHandle>;
}) {
  const { stages, threads, nodes } = trail;
  const scroller = useRef<HTMLElement>(null);
  const width = useWidth(scroller);
  const columns = useMemo(() => columnsFor(width), [width]);
  const heights = useCardHeights(scroller);
  const start = Math.max(0, here);
  const { view, goTo, goBeside } = useBoardScroll(scroller, columns, stages.length, start, ready);
  const layout = useMemo(
    () => layoutTrail({ stages, threads, heights, ...columns }),
    [stages, threads, heights, columns],
  );
  const threadOf = useMemo(() => new Map(threads.map((t) => [t.id as string, t])), [threads]);

  // Uma parada de Tab para a trilha inteira; as setas andam dentro dela.
  const [stop, setStop] = useState<string | null>(null);
  /** Etapa pedida pela faixa ou por uma trilha: vale até a pessoa entrar num cartão ou rolar. */
  const [asked, setAsked] = useState<number | null>(null);
  const own = stages[start]?.nodes ?? [];
  const suggested =
    own.find((id) => nodes.get(id)?.state === "doing") ??
    own.find((id) => nodes.get(id)?.ready) ??
    own[0] ??
    stages.find((s) => s.nodes.length > 0)?.nodes[0];
  // Se a etapa dela saiu da vista (pela faixa, por uma trilha), a parada vai para a que está à vista:
  // o Tab não desfaz a rolagem.
  const inView = (id: string | null | undefined) => {
    const stage = nodes.get(id ?? "")?.stage;
    return stage !== undefined && stage >= view.first && stage <= view.last;
  };
  const tabStop =
    stages[asked ?? -1]?.nodes[0] ??
    [stop, suggested].find(inView) ??
    stages.slice(view.first, view.last + 1).flatMap((s) => s.nodes)[0] ??
    suggested;

  const goToStage = (stage: number) => {
    setAsked(stage);
    goTo(stage);
  };

  const card = (id: string) =>
    scroller.current?.querySelector<HTMLElement>(`[data-topic="${id}"]`) ?? null;
  const focus = (id: string) => {
    setStop(id);
    card(id)?.focus({ preventScroll: true });
    card(id)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: motion() });
  };
  useImperativeHandle(ref, () => ({
    card,
    focus,
    showBeside: (id, covered) => {
      const node = nodes.get(id);
      if (!node) return;
      const el = card(id);
      const box = el?.getBoundingClientRect();
      // Só na vertical: na horizontal quem decide é o espaço que o painel deixa.
      const free = window.innerHeight - covered.bottom;
      const margin = covered.bottom > 0 ? 12 : 80;
      if (box && (box.top < margin || box.bottom > free - margin))
        window.scrollBy?.({
          top: box.top - Math.max(margin, (free - box.height) / 3),
          behavior: motion(),
        });
      goBeside(node.stage, covered.right);
    },
    showStage: (stage, unless) => {
      if (!unless.some((s) => s >= view.first && s <= view.last)) goToStage(stage);
    },
  }));

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const id = (e.target as HTMLElement).dataset.topic;
    const node = id ? nodes.get(id) : undefined;
    if (!id || !node || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const all = stages.flatMap((s) => s.nodes);
    /** Na etapa vizinha, o cartão mais perto da mesma altura. */
    const beside = (dir: 1 | -1) => {
      let s = node.stage + dir;
      while (stages[s]?.nodes.length === 0) s += dir;
      const y = layout.cards.get(id)?.y ?? 0;
      const far = (other: string) => Math.abs((layout.cards.get(other)?.y ?? 0) - y);
      return [...(stages[s]?.nodes ?? [])].sort((a, b) => far(a) - far(b))[0];
    };
    const targets: Record<string, () => string | undefined> = {
      ArrowDown: () => all[all.indexOf(id) + 1],
      ArrowUp: () => all[all.indexOf(id) - 1],
      ArrowRight: () => beside(1),
      ArrowLeft: () => beside(-1),
      Home: () => all[0],
      End: () => all.at(-1),
    };
    const target = targets[e.key];
    if (!target) return;
    e.preventDefault();
    const to = target();
    if (to) focus(to);
  };

  const renderTopic = (id: string) => {
    const node = nodes.get(id);
    const box = layout.cards.get(id);
    const thread = node ? threadOf.get(node.thread) : undefined;
    if (!node || !box || !thread) return null;
    const role = roleOf(node, lit);
    const note = node.ready || node.state === "doing" ? stateText(node) : null;
    return (
      <li
        key={id}
        data-role={role}
        style={{ marginTop: box.space, "--thread": thread.color } as CSSProperties}
      >
        {box.named ? <span className="trilha-name">{thread.label}</span> : null}
        <button
          type="button"
          className="trilha-card"
          data-topic={id}
          data-state={node.ready ? "ready" : node.state}
          aria-haspopup="dialog"
          tabIndex={id === tabStop ? 0 : -1}
          onFocus={() => {
            setStop(id);
            setAsked(null);
          }}
          onClick={(e: MouseEvent<HTMLButtonElement>) => {
            // Safari não foca botão clicado; o foco volta para cá quando o painel fecha.
            e.currentTarget.focus({ preventScroll: true });
            onOpen(id);
          }}
        >
          <Bead node={node} />
          <span className="trilha-title">
            <RichText text={node.title} />
            {note ? (
              <span className="trilha-note" data-now="">
                {note}
              </span>
            ) : null}
          </span>
          {node.lesson ? <Icon name="book" size={15} className="trilha-lesson" /> : null}
          <span className="sr-only">
            {note ? "" : `, ${stateText(node)}`}
            {box.named ? "" : `, trilha ${thread.label}`}
            {node.lesson ? ", com aula" : ""}
            {role === "antes" || role === "depois" ? ROLE_TEXT[role] : ""}
          </span>
        </button>
      </li>
    );
  };

  const litThread = lit?.kind === "fio" ? layout.threads.find((t) => t.id === lit.id) : undefined;
  const links = lit?.kind === "topico" ? lit.focus.links : [];
  const lastStep = Math.max(1, ...links.map((l) => l.step));
  return (
    <div className="trilha">
      <StageStrip stages={stages} view={view} here={here} onGo={goToStage} />
      <section
        ref={scroller}
        className="trilha-scroll"
        data-before={view.first > 0 ? "" : undefined}
        data-after={view.last < stages.length - 1 ? "" : undefined}
        aria-label="Trilha por etapas. As setas andam entre os tópicos."
        // biome-ignore lint/a11y/noNoninteractiveTabindex: área com rolagem lateral, alcançável por teclado
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key !== "Tab") setAsked(null);
          onKeyDown(e);
        }}
        onWheel={() => setAsked(null)}
        onPointerDown={() => setAsked(null)}
      >
        <div
          className="trilha-canvas"
          data-panel={panelOpen ? "" : undefined}
          data-lit={lit?.kind}
          style={
            {
              "--pitch": `${layout.pitch}px`,
              "--card": `${layout.card}px`,
              gridTemplateColumns: `repeat(${stages.length}, ${layout.pitch}px)`,
            } as CSSProperties
          }
        >
          <svg
            className="trilha-fios"
            width={layout.width}
            height={layout.height}
            aria-hidden="true"
          >
            {layout.threads.map((t) => (
              <path
                key={t.id}
                className="trilha-fio"
                d={toD(t.path)}
                style={{ "--thread": threadOf.get(t.id)?.color } as CSSProperties}
              />
            ))}
            {litThread ? (
              <path
                key={`aceso-${litThread.id}`}
                className="trilha-aceso"
                d={toD(litThread.path)}
                pathLength={1}
                style={{ "--thread": threadOf.get(litThread.id)?.color } as CSSProperties}
              />
            ) : null}
          </svg>
          {lit?.kind === "topico" ? (
            <svg
              key={lit.focus.id}
              className="trilha-elos"
              width={layout.width}
              height={layout.height}
              aria-hidden="true"
            >
              {links.map((l) => {
                const path = linkPath(layout, l);
                return path ? (
                  <path
                    key={`${l.from} ${l.to}`}
                    className="trilha-elo"
                    data-kind={l.from === lit.focus.id ? "depois" : "antes"}
                    d={toD(path)}
                    pathLength={1}
                    style={{ "--at": l.step / lastStep } as CSSProperties}
                  />
                ) : null;
              })}
            </svg>
          ) : null}
          {stages.map((s, i) => (
            <section
              key={s.id}
              className="trilha-stage"
              style={{ gridColumn: i + 1 }}
              aria-labelledby={`etapa-${s.id}`}
            >
              <header>
                <h2 id={`etapa-${s.id}`}>
                  <span className="trilha-order" aria-hidden="true">
                    {s.order}
                  </span>
                  <span className="sr-only">{s.code}: </span>
                  {s.title}
                </h2>
                <p>
                  {s.done} de {s.nodes.length}
                  <span className="sr-only"> tópicos concluídos</span>
                  {i === here ? <strong>Você está aqui</strong> : null}
                </p>
              </header>
              <ol>{s.nodes.map(renderTopic)}</ol>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
