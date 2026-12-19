"use client";
import { useId, useState } from "react";
import { filterTopics } from "@/application/filters/filters";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import { percent, phaseProgress } from "@/application/progress/selectors";
import { TopicCard } from "@/components/topic/TopicCard";
import { TopicTable } from "@/components/topic/TopicTable";
import { PRIORITY_LABEL, STATUS_LABEL } from "@/components/ui/Chips";
import { EmptyState, SegmentedControl } from "@/components/ui/Controls";
import { ProgressBar } from "@/components/ui/Progress";
import type { Priority } from "@/domain/content";
import type { PhaseId, TrackId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";
import { useRoadmapFilters, ViewHeader } from "./shared";

export function RoadmapView() {
  const content = useContent();
  const { app } = useProgress();
  const { filters, setFilters } = useRoadmapFilters();
  const [mode, setMode] = useState<"cards" | "tabela">("cards");
  const id = useId();
  const visible = filterTopics(content.topics, app, filters);
  const active = Object.values(filters).some((v) => v);

  const select = (
    key: string,
    label: string,
    value: string,
    options: [string, string][],
    onChange: (v: string) => void,
  ) => (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={`${id}-${key}`} className="label-mono">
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
    <div>
      <ViewHeader
        title="Roadmap"
        eyebrow={`${content.phases.length} fases · ${content.topics.length} tópicos`}
      >
        Siga as fases na ordem ou filtre por trilha, prioridade e status. Cada tópico abre um painel
        com subtópicos marcáveis, recursos, prompt de IA, mini-desafio e autoavaliação.
      </ViewHeader>

      <section aria-label="Filtros" className="card mb-6 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
            <label htmlFor={`${id}-q`} className="label-mono">
              Filtrar por texto
            </label>
            <input
              id={`${id}-q`}
              type="search"
              className="input"
              placeholder="ex.: eletronica, I2C"
              value={filters.query ?? ""}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="text-sm text-text-muted" aria-live="polite">
            {visible.length} de {content.topics.length} tópicos
          </p>
          <div className="flex flex-wrap items-end gap-3">
            {active ? (
              <button type="button" className="btn" onClick={() => setFilters({})}>
                Limpar filtros
              </button>
            ) : null}
            <SegmentedControl
              label="Visualização"
              hideLabel
              value={mode}
              onChange={setMode}
              options={[
                { value: "cards", label: "Cartões", icon: "grid" },
                { value: "tabela", label: "Tabela", icon: "table" },
              ]}
            />
          </div>
        </div>
      </section>

      {visible.length === 0 ? (
        <EmptyState title="Nenhum tópico com esses filtros">
          <button type="button" className="btn mt-2" onClick={() => setFilters({})}>
            Limpar filtros
          </button>
        </EmptyState>
      ) : (
        <div className="grid gap-10">
          {content.phases.map((p) => {
            const topics = visible.filter((t) => t.phase === p.id);
            if (topics.length === 0) return null;
            const prog = phaseProgress(content, app, p.id);
            return (
              <section key={p.id} aria-labelledby={`${id}-${p.id}`} className="grid gap-4">
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
                  <div className="grid gap-2">
                    <p className="label-mono">
                      {p.code} · {prog.totalHours} h · {percent(prog.completion)}% concluído
                    </p>
                    <h2 id={`${id}-${p.id}`} className="text-2xl font-bold">
                      {p.title}
                    </h2>
                    <p className="max-w-3xl text-text-muted">{p.description}</p>
                    <ProgressBar
                      value={prog.completion}
                      label={`Progresso da ${p.code}`}
                      className="max-w-md"
                    />
                  </div>
                  <div className="card-flat">
                    <p className="label-mono mb-2">Ao final você consegue</p>
                    <ul className="grid list-disc gap-1 pl-5 text-sm text-text-muted">
                      {p.outcomes.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {mode === "cards" ? (
                  <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {topics.map((t) => (
                      <li key={t.id}>
                        <TopicCard topic={t} app={app} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <TopicTable topics={topics} app={app} caption={`Tópicos da ${p.code}`} />
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
