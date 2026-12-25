"use client";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { filterTopics, type TopicFilters } from "@/application/filters/filters";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import { phaseProgress } from "@/application/progress/selectors";
import { RoadMap } from "@/components/map/RoadMap";
import { phaseState, useAreaMap } from "@/components/map/useAreaMap";
import { TopicTable } from "@/components/topic/TopicTable";
import { PRIORITY_LABEL, STATUS_LABEL } from "@/components/ui/Chips";
import { EmptyState, SegmentedControl } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import type { Priority, Topic } from "@/domain/content";
import type { PhaseId, TrackId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";
import { useRoadmapFilters } from "./shared";

type Mode = "mapa" | "lista";
/** Quem escolheu lista volta para a lista ao sair de um tópico. Vale até recarregar a página. */
let lastMode: Mode = "mapa";

/** Filtros além da fase: no mapa, a fase é a estação aberta. */
const topicFilters = ({ phase: _, ...rest }: TopicFilters): TopicFilters => rest;

export function RoadmapView() {
  const content = useContent();
  const { area } = content;
  const { app } = useProgress();
  const { filters, setFilters } = useRoadmapFilters();
  const [mode, setMode] = useState<Mode>(lastMode);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const id = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const matching = useMemo(
    () => filterTopics(content.topics, app, topicFilters(filters)),
    [content.topics, app, filters],
  );
  const matches = useMemo(() => new Set(matching.map((t) => t.id)), [matching]);
  const keep = useCallback((t: Topic) => matches.has(t.id), [matches]);
  const map = useAreaMap(keep);
  const visible = filters.phase ? matching.filter((t) => t.phase === filters.phase) : matching;
  const active = Object.values(filters).some(Boolean);
  const count = Object.values(mode === "mapa" ? topicFilters(filters) : filters).filter(Boolean);

  // O botão some ao limpar; o foco volta ao primeiro filtro em vez de se perder.
  const clear = () => {
    setFilters({});
    if (filtersOpen) document.getElementById(`${id}-fase`)?.focus();
    else toggleRef.current?.focus();
  };
  const changeMode = (m: Mode) => {
    lastMode = m;
    setMode(m);
  };

  const select = (
    key: string,
    label: string,
    value: string,
    options: [string, string][],
    onChange: (v: string) => void,
  ) => (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={`${id}-${key}`} className="text-sm text-text-muted">
        {label}
      </label>
      <select
        id={`${id}-${key}`}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Todas</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="grid gap-4">
      <header className="map-head">
        <h1 tabIndex={-1} data-view-title className="text-3xl font-bold outline-none">
          {area.tabs.roadmap.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            label="Visualização"
            hideLabel
            value={mode}
            onChange={changeMode}
            options={[
              { value: "mapa", label: "Mapa", icon: "map" },
              { value: "lista", label: "Lista", icon: "table" },
            ]}
          />
          <button
            ref={toggleRef}
            type="button"
            className="btn"
            aria-expanded={filtersOpen}
            aria-controls={`${id}-filtros`}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            Filtros{count.length ? ` (${count.length})` : ""}
            <Icon name="chevronDown" size={18} className={filtersOpen ? "rotate-180" : ""} />
          </button>
        </div>
      </header>

      <section
        id={`${id}-filtros`}
        aria-label="Filtros"
        hidden={!filtersOpen}
        className="map-filters"
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {select(
            "fase",
            "Fase",
            filters.phase ?? "",
            content.phases.map((p) => [p.id, `${p.code} · ${p.title}`]),
            (v) => setFilters({ ...filters, phase: (v || null) as PhaseId | null }),
          )}
          {select(
            "trilha",
            "Trilha",
            filters.track ?? "",
            content.tracks.map((t) => [t.id, t.label]),
            (v) => setFilters({ ...filters, track: (v || null) as TrackId | null }),
          )}
          {select(
            "prioridade",
            "Prioridade",
            filters.priority ?? "",
            (Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => [p, PRIORITY_LABEL[p]]),
            (v) => setFilters({ ...filters, priority: (v || null) as Priority | null }),
          )}
          {select(
            "status",
            "Status",
            filters.status ?? "",
            (Object.keys(STATUS_LABEL) as TopicStatus[]).map((s) => [s, STATUS_LABEL[s]]),
            (v) => setFilters({ ...filters, status: (v || null) as TopicStatus | null }),
          )}
          <div className="grid min-w-0 gap-1.5">
            <label htmlFor={`${id}-q`} className="text-sm text-text-muted">
              Filtrar por texto
            </label>
            <input
              id={`${id}-q`}
              type="search"
              className="input"
              placeholder="buscar tópico"
              value={filters.query ?? ""}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            />
          </div>
        </div>
        <div className="flex min-h-11 flex-wrap items-center gap-4">
          <p className="text-sm text-text-muted" aria-live="polite">
            {visible.length} de {content.topics.length} tópicos
          </p>
          {active ? (
            <button type="button" className="btn" onClick={clear}>
              Limpar filtros
            </button>
          ) : null}
        </div>
      </section>

      {active && (mode === "mapa" ? matching : visible).length === 0 ? (
        <EmptyState title="Nenhum tópico com esses filtros">
          <button type="button" className="btn mt-2" onClick={clear}>
            Limpar filtros
          </button>
        </EmptyState>
      ) : mode === "mapa" ? (
        <RoadMap
          {...map}
          area={area.id}
          label={area.labels.timeline}
          openId={filters.phase}
          onOpen={(phase) => setFilters({ ...filters, phase: phase as PhaseId | null })}
        />
      ) : (
        <div className="grid gap-10">
          {content.phases.map((p) => {
            const topics = visible.filter((t) => t.phase === p.id);
            if (topics.length === 0) return null;
            const state = phaseState(phaseProgress(content, app, p.id));
            return (
              <section key={p.id} aria-labelledby={`${id}-${p.id}`} className="grid gap-3">
                <h2 id={`${id}-${p.id}`} className="flex items-baseline gap-3 text-2xl font-bold">
                  <span className="font-mono text-lg text-primary-text">{p.order}</span>
                  {p.title}
                  {state === "done" ? (
                    <>
                      <Icon name="done" size={20} className="self-center text-success" />
                      <span className="sr-only">, concluída</span>
                    </>
                  ) : null}
                </h2>
                <TopicTable topics={topics} app={app} caption={p.title} />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
