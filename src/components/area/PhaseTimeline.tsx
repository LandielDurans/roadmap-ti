"use client";
// Linha do tempo e faixa de fases. A marcação é uma só; a forma de cada área (Gantt, pipeline,
// storyboard, camadas de um grafo, escada de níveis) vem de globals.css em [data-area="…"].
import { type CSSProperties, useId } from "react";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import {
  type Progress,
  percent,
  phaseProgress,
  topicStatus,
} from "@/application/progress/selectors";
import { areaHref } from "@/application/routing/hashRoute";
import { StoryboardSketch } from "@/components/illustrations/StoryboardSketch";
import { Icon } from "@/components/ui/icons";
import { useIndexes } from "@/components/useIndexes";
import { useRoadmapFilters } from "@/components/views/shared";
import type { Phase, Topic } from "@/domain/content";
import type { PhaseId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";
import { groupByLayer, PHASE_STATE_LABEL, type PhaseLayer } from "./identity";

export function phaseState(p: Progress): TopicStatus {
  if (p.topics > 0 && p.done === p.topics) return "done";
  return p.completion > 0 || p.doing > 0 || p.done > 0 ? "doing" : "todo";
}

/** Centro horizontal do nó `i` numa camada de `n` nós, em %. */
const nodeX = (i: number, n: number) => ((i + 0.5) / n) * 100;

/** Pré-requisitos entre uma fase e a anterior, como arestas entre as duas camadas. */
function PhaseEdges({ previous, topics }: { previous: Topic[]; topics: Topic[] }) {
  const from = new Map(previous.map((t, i) => [t.id, nodeX(i, previous.length)]));
  const lines = topics.flatMap((t, i) =>
    t.prerequisites.flatMap((id) => {
      const x1 = from.get(id);
      return x1 === undefined ? [] : [{ key: `${id}>${t.id}`, x1, x2: nodeX(i, topics.length) }];
    }),
  );
  if (lines.length === 0) return null;
  return (
    <svg
      className="phase-edges"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {lines.map((l) => (
        <line
          key={l.key}
          x1={l.x1}
          y1="0"
          x2={l.x2}
          y2="100"
          stroke="#818cf8"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

const range = (l: PhaseLayer) => `Fases ${l.from} a ${l.to}`;

/** Título de uma camada: o que é, quais fases e quanto já foi feito. */
function LayerHead({
  layer,
  index,
  id,
  hours,
  done,
}: {
  layer: PhaseLayer;
  index: number;
  id: string;
  hours: number;
  done: number;
}) {
  return (
    <div className="layer-head">
      <span className="layer-num" aria-hidden="true">
        {index + 1}
      </span>
      <div className="min-w-0">
        <h3 id={id} className="text-lg font-bold">
          {layer.title}
        </h3>
        <p className="text-sm text-text-muted">{layer.text}</p>
      </div>
      <p className="layer-meta">
        {range(layer)} · {hours} h · {done}%
      </p>
    </div>
  );
}

export function PhaseTimeline() {
  const content = useContent();
  const { app, hydrated } = useProgress();
  const { setFilters } = useRoadmapFilters();
  const ix = useIndexes();
  const baseId = useId();
  const { id: area } = content.area;
  const total = content.topics.reduce((s, t) => s + t.hours, 0) || 1;
  let offset = 0;
  const rows = content.phases.map((phase, i) => {
    const topics = content.topics.filter((t) => t.phase === phase.id);
    const prog = phaseProgress(content, app, phase.id);
    const row = { phase, i, topics, prog, start: (offset / total) * 100 };
    offset += prog.totalHours;
    return row;
  });
  const rowOf = new Map(rows.map((r) => [r.phase.id, r]));

  const renderPhase = (p: Phase, previous: Phase | undefined) => {
    const row = rowOf.get(p.id);
    if (!row) return null;
    const { i, topics, prog, start } = row;
    const hours = prog.totalHours;
    const done = hydrated ? percent(prog.completion) : 0;
    const state = phaseState(prog);
    const label = PHASE_STATE_LABEL[area][state];
    const byTrack = new Map<string, number>();
    for (const t of topics) byTrack.set(t.track, (byTrack.get(t.track) ?? 0) + t.hours);
    const main = [...byTrack.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const color = (main && ix.track.get(main)?.color) || "var(--color-primary)";
    const width = Math.max(2, (hours / total) * 100);
    return (
      <li key={p.id} data-state={state} style={{ "--i": i } as CSSProperties}>
        <a
          href={areaHref(area, "roadmap")}
          onClick={() => setFilters({ phase: p.id })}
          className="phase-row"
          aria-label={`${p.code}: ${p.title}. ${hours} horas, ${done}% concluído (${label}). Abrir no roadmap.`}
        >
          {area === "frontend" ? <StoryboardSketch order={p.order} /> : null}
          <span className="phase-node">
            <Icon name={state} size={22} />
            <span className="phase-num">{i}</span>
          </span>
          <span className="phase-text">
            <span className="label-mono phase-code">{p.code}</span>
            <span className="phase-title font-semibold">{p.title}</span>
          </span>
          <span className="phase-meta">
            <span className="phase-hours">
              <span>{hours} h</span>
            </span>{" "}
            <span className="phase-state">{label}</span>
          </span>
          <span className="phase-gantt">
            <span
              className="absolute inset-y-0 overflow-hidden rounded-lg bg-surface-3"
              style={{ left: `${start}%`, width: `${width}%`, minWidth: 12 }}
            >
              <span className="absolute inset-y-0 left-0 w-1" style={{ background: color }} />
              <span
                className="absolute inset-y-0 left-1"
                style={{
                  width: `calc(${done}% - 4px)`,
                  background: "var(--gradient-brand)",
                  opacity: 0.85,
                }}
              />
            </span>
          </span>
          <span className="phase-topics">
            {area === "ia" && previous ? (
              <PhaseEdges previous={rowOf.get(previous.id)?.topics ?? []} topics={topics} />
            ) : null}
            {topics.map((t) => (
              <i key={t.id} data-state={topicStatus(t.id, app)} />
            ))}
          </span>
        </a>
      </li>
    );
  };

  return (
    <div className="phase-layers">
      {groupByLayer(area, content.phases).map(({ layer, phases }, g) => {
        // As arestas ligam só linhas vizinhas: entre camadas há um título no meio.
        const list = (
          <ol className="phase-line">{phases.map((p, i) => renderPhase(p, phases[i - 1]))}</ol>
        );
        if (!layer) return <div key={phases[0]?.id}>{list}</div>;
        const progs = phases.flatMap((p) => rowOf.get(p.id)?.prog ?? []);
        const hours = progs.reduce((s, p) => s + p.totalHours, 0);
        const completed = progs.reduce((s, p) => s + p.completion * p.totalHours, 0);
        const id = `${baseId}-layer-${g}`;
        return (
          <section
            key={layer.title}
            className="phase-layer"
            data-layer={g + 1}
            aria-labelledby={id}
          >
            <LayerHead
              layer={layer}
              index={g}
              id={id}
              hours={hours}
              done={hydrated && hours > 0 ? percent(completed / hours) : 0}
            />
            {list}
          </section>
        );
      })}
    </div>
  );
}

/** Um botão por fase, no topo do roadmap: filtra a fase; clicar de novo mostra todas. */
export function PhaseStrip() {
  const content = useContent();
  const { app } = useProgress();
  const { filters, setFilters } = useRoadmapFilters();
  const { area } = content;
  const toggle = (id: PhaseId) =>
    setFilters({ ...filters, phase: filters.phase === id ? null : id });
  const groups = groupByLayer(area.id, content.phases);
  return (
    <nav aria-label={area.labels.timeline} className={groups.length > 1 ? "strip-layers" : ""}>
      {groups.map(({ layer, phases }, g) => (
        <div key={phases[0]?.id} className="strip-layer" data-layer={g + 1}>
          {layer ? <p className="strip-title">{layer.title}</p> : null}
          <ol
            className="phase-strip"
            aria-label={layer?.title}
            style={{ "--phases": phases.length } as CSSProperties}
          >
            {phases.map((p) => {
              const prog = phaseProgress(content, app, p.id);
              const state = phaseState(prog);
              const style = {
                "--i": content.phases.indexOf(p),
                "--done": `${percent(prog.completion)}%`,
              } as CSSProperties;
              return (
                <li key={p.id} data-state={state} style={style}>
                  <button
                    type="button"
                    className="phase-step"
                    aria-pressed={filters.phase === p.id}
                    aria-label={`${p.code}: ${p.title}. ${PHASE_STATE_LABEL[area.id][state]}. Filtrar esta fase.`}
                    title={`${p.code} · ${p.title}`}
                    onClick={() => toggle(p.id)}
                  >
                    <span>{p.order}</span>
                    {area.id === "frontend" ? <StoryboardSketch order={p.order} /> : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </nav>
  );
}
