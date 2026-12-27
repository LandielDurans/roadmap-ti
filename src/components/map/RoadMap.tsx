"use client";
// O mapa da área: fundo e rota em SVG, estações em HTML (a lista que o leitor de tela lê é a mesma
// que se vê) e o painel que abre entre duas linhas da rota. Cada área entra com a própria cena.
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { Companion } from "@/components/area/Companion";
import { useVisual } from "@/components/area/VisualProvider";
import { Icon } from "@/components/ui/icons";
import type { AreaId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";
import { balanced, buildGeometry, samplePath } from "./geometry";
import { Runner } from "./Runner";
import { StationPanel } from "./StationPanel";
import { useHeight, useOnScreen, useWidth } from "./useMapStage";

export interface MapStop {
  id: string;
  title: string;
  href: string;
  state: TopicStatus;
  /** Horas e prioridade: só com "Detalhes" aberto. */
  meta: string;
}

export interface MapStation {
  id: string;
  /** Número mostrado na estação. */
  order: number;
  /** "FASE 3" */
  code: string;
  title: string;
  /** Título que cabe embaixo da estação. */
  short: string;
  description: string;
  outcomes: readonly string[];
  state: TopicStatus;
  /** Estado nas palavras da área. */
  stateLabel: string;
  /** "2 de 7 tópicos" */
  count: string;
  /** Horas e porcentagem: só com "Detalhes" aberto. */
  meta: string;
  /** O que é a camada desta fase, nas áreas que têm camadas. */
  note: string | null;
  /** Nenhum tópico passa nos filtros. */
  dim: boolean;
  stops: MapStop[];
}

export interface MapGroup {
  title: string | null;
  stations: MapStation[];
}

const KEYS: Record<string, "next" | "previous" | "first" | "last"> = {
  ArrowRight: "next",
  ArrowDown: "next",
  ArrowLeft: "previous",
  ArrowUp: "previous",
  Home: "first",
  End: "last",
};

/** Distância da estação ao topo da janela. */
const topOf = (root: HTMLElement | null, index: number) =>
  root?.querySelector(`[data-station="${index}"]`)?.getBoundingClientRect().top ?? 0;

export function RoadMap({
  area,
  label,
  groups,
  current,
  finished,
  compact = false,
  openId = null,
  onOpen,
  href,
}: {
  area: AreaId;
  label: string;
  groups: MapGroup[];
  current: number;
  finished: boolean;
  compact?: boolean;
  openId?: string | null;
  onOpen: (id: string | null) => void;
  /** No mapa compacto, cada estação é um link para o mapa grande. */
  href?: string;
}) {
  const { scene } = useVisual();
  const base = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const width = useWidth(rootRef);
  const live = useOnScreen(rootRef);
  const stations = useMemo(() => groups.flatMap((g) => g.stations), [groups]);
  const openIndex = compact ? -1 : stations.findIndex((s) => s.id === openId);
  const opened = stations[openIndex];
  const bandHeight = useHeight(panelRef, opened?.id);
  const counts = groups.map((g) => g.stations.length).join(",");
  const geo = useMemo(
    () =>
      buildGeometry({
        layout: scene.layout,
        groups: counts.split(",").map(Number),
        width,
        compact,
        open: openIndex < 0 ? null : openIndex,
        bandHeight,
      }),
    [scene, counts, width, compact, openIndex, bandHeight],
  );
  const states = stations.map((s) => s.state);
  const props = { geo, states, current, finished };
  const trail = useMemo(
    () => geo.links.slice(0, finished ? undefined : current).flatMap((l) => samplePath(l)),
    [geo, current, finished],
  );
  const ahead = useMemo(() => {
    const link = finished ? undefined : geo.links[current];
    return link ? samplePath(link) : [];
  }, [geo, current, finished]);

  // Trocar de estação fecha o painel de cima e a rota encolhe: a estação clicada fica onde o dedo está.
  const pressed = useRef<{ index: number; top: number } | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: mede de novo quando a estação aberta muda
  useLayoutEffect(() => {
    const from = pressed.current;
    pressed.current = null;
    if (!from) return;
    const moved = topOf(rootRef.current, from.index) - from.top;
    if (Math.abs(moved) > 1) window.scrollBy(0, moved);
  }, [opened?.id]);

  // O painel precisa aparecer inteiro sem a pessoa procurar, também ao chegar aqui pela página inicial
  // (um quadro depois, porque a troca de tela rola para o topo).
  useEffect(() => {
    if (!opened?.id) return;
    const frame = requestAnimationFrame(() =>
      panelRef.current?.scrollIntoView?.({ block: "nearest" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [opened?.id]);

  const focusStation = (index: number) =>
    rootRef.current?.querySelector<HTMLElement>(`[data-station="${index}"]`)?.focus();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && opened) {
      e.preventDefault();
      onOpen(null);
      focusStation(openIndex);
      return;
    }
    const move = KEYS[e.key];
    const at = (e.target as HTMLElement).dataset.station;
    if (!move || at === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const i = Number(at);
    const last = stations.length - 1;
    focusStation(
      { next: Math.min(last, i + 1), previous: Math.max(0, i - 1), first: 0, last }[move],
    );
  };

  const renderStation = (s: MapStation, index: number, group: number) => {
    const p = geo.points[index];
    if (!p) return null;
    const here = index === current && !finished;
    const isOpen = index === openIndex;
    const common = {
      className: "map-station",
      "data-station": index,
      "data-state": s.state,
      "data-here": here ? "" : undefined,
      "data-dim": s.dim ? "" : undefined,
      "aria-label": `${s.code}: ${s.title}. ${s.stateLabel}, ${s.count}.${here ? " Você está aqui." : ""}`,
      style: { left: p.x, top: p.y, "--i": index } as CSSProperties,
    };
    const inside = (
      <>
        <svg viewBox="-60 -60 120 120" className="station-art" aria-hidden="true">
          <scene.Station index={index} group={group} state={s.state} here={here} />
        </svg>
        <span className="station-label">
          <span className="station-num">
            {s.order}
            {s.state === "done" ? <Icon name="check" size={14} /> : null}
          </span>
          <span className="station-title">
            {geo.mode === "largo"
              ? balanced(s.short, geo.cell - (s.state === "done" ? 52 : 36)).map((line) => (
                  <span key={line} className="block">
                    {line}{" "}
                  </span>
                ))
              : s.short}
          </span>
        </span>
      </>
    );
    return (
      <li key={s.id}>
        {compact ? (
          <a {...common} href={href} title={s.title} onClick={() => onOpen(s.id)}>
            {inside}
          </a>
        ) : (
          <button
            {...common}
            type="button"
            aria-expanded={isOpen}
            aria-controls={isOpen ? `${base}-panel` : undefined}
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              // Safari não foca botão clicado; o foco precisa ficar aqui para Esc e setas.
              e.currentTarget.focus();
              pressed.current = { index, top: topOf(rootRef.current, index) };
              onOpen(isOpen ? null : s.id);
            }}
          >
            {inside}
          </button>
        )}
        {isOpen && geo.band ? (
          <div className="map-band" style={{ top: geo.band.top }}>
            <StationPanel
              key={s.id}
              id={`${base}-panel`}
              station={s}
              notch={p.x}
              panelRef={panelRef}
              onClose={() => {
                onOpen(null);
                focusStation(index);
              }}
            />
          </div>
        ) : null}
      </li>
    );
  };

  const who = scene.companion(props);
  // O personagem chega andando: sai de onde estaria uma fase antes.
  const before =
    current > 0 && !finished ? scene.companion({ ...props, current: current - 1 }) : who;
  let index = 0;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: só soma setas e Esc aos botões de dentro
    <div
      ref={rootRef}
      className="map"
      data-scene={area}
      data-mode={geo.mode}
      data-live={live}
      data-open={opened ? "" : undefined}
      style={
        {
          height: geo.height,
          "--station": `${geo.size}px`,
          "--cell": `${geo.cell}px`,
        } as CSSProperties
      }
      onKeyDown={onKeyDown}
    >
      <svg className="map-scene" width={geo.width} height={geo.height} aria-hidden="true">
        <scene.Backdrop {...props} />
      </svg>
      {scene.Runner ? (
        <>
          {trail.length > 1
            ? [0, 0.5].map((phase) => (
                <Runner
                  key={phase}
                  points={trail}
                  speed={scene.speed ?? 200}
                  phase={phase}
                  playing={live}
                >
                  {scene.Runner?.()}
                </Runner>
              ))
            : null}
          {ahead.length > 1 ? (
            <Runner points={ahead} speed={(scene.speed ?? 200) * 0.45} playing={live}>
              <span className="map-hint">{scene.Runner()}</span>
            </Runner>
          ) : null}
        </>
      ) : null}
      <nav aria-label={label}>
        {groups.map((g, gi) => {
          const from = index;
          index += g.stations.length;
          const row = geo.rows.find((r) => r.group === gi);
          const list = (
            <ol aria-label={g.title ?? undefined}>
              {g.stations.map((s, i) => renderStation(s, from + i, gi))}
            </ol>
          );
          if (!g.title) return <div key={g.stations[0]?.id ?? gi}>{list}</div>;
          return (
            <section key={g.title} aria-label={g.title}>
              <p
                className="map-layer"
                data-layer={gi + 1}
                data-side={geo.mode === "coluna" || row?.dir === 1 ? "direita" : "esquerda"}
                style={{ top: row?.top }}
              >
                {g.title}
              </p>
              {list}
            </section>
          );
        })}
      </nav>
      <div
        className="map-companion"
        style={
          {
            left: who.x,
            top: who.y,
            width: who.size,
            height: who.size,
            "--from-x": `${before.x - who.x}px`,
            "--from-y": `${before.y - who.y}px`,
          } as CSSProperties
        }
      >
        <Companion area={area} mood={finished ? "comemora" : "parado"} size={who.size} />
      </div>
    </div>
  );
}
