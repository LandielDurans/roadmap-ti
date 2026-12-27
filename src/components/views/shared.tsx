"use client";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { TopicFilters } from "@/application/filters/filters";
import { useContent } from "@/application/progress/ProgressProvider";
import { Banner } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import type { AreaViewId } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import type { PlanScope } from "@/domain/state";

export const SCOPE_LABEL: Record<PlanScope, string> = {
  essencial: "Só essenciais",
  "essencial+diferencial": "Essenciais + diferenciais",
  tudo: "Tudo",
};

export function ViewHeader({
  title,
  eyebrow,
  icon,
  children,
}: {
  title: string;
  eyebrow?: string;
  icon: string;
  children?: ReactNode;
}) {
  return (
    <header className="view-head">
      <span className="view-icon" aria-hidden="true">
        <Icon name={icon} size={24} />
      </span>
      <div className="grid min-w-0 gap-1.5 self-center">
        {eyebrow ? <p className="label-mono view-eyebrow">{eyebrow}</p> : null}
        <h1 tabIndex={-1} data-view-title className="text-3xl font-bold outline-none lg:text-4xl">
          {title}
        </h1>
      </div>
      {children ? <div className="view-intro">{children}</div> : null}
    </header>
  );
}

/** Cabeçalho de uma tela da área: título, ícone e texto vêm de `area.tabs`. */
export function AreaViewHeader({ view, eyebrow }: { view: AreaViewId; eyebrow: string }) {
  const { area } = useContent();
  const tab = area.tabs[view];
  return (
    <ViewHeader title={tab.title} icon={tab.icon} eyebrow={eyebrow}>
      {tab.intro}
    </ViewHeader>
  );
}

/** Aviso fixo da área (ex.: limites legais em Cibersegurança). */
export function AreaNotice() {
  const { area } = useContent();
  if (!area.notice) return null;
  return (
    <Banner kind="aviso">
      <p className="font-semibold">{area.notice.title}</p>
      <p>{area.notice.text}</p>
    </Banner>
  );
}

/** Filtros do roadmap em memória, um conjunto por área (não persistem nem entram no hash). */
type FiltersByArea = Partial<Record<AreaId, TopicFilters>>;
interface FiltersCtx {
  all: FiltersByArea;
  setFor: (area: AreaId, f: TopicFilters) => void;
}
const NO_FILTERS: TopicFilters = {};
const FiltersContext = createContext<FiltersCtx>({ all: {}, setFor: () => {} });

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<FiltersByArea>({});
  const setFor = useCallback(
    (area: AreaId, f: TopicFilters) => setAll((prev) => ({ ...prev, [area]: f })),
    [],
  );
  const value = useMemo(() => ({ all, setFor }), [all, setFor]);
  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

/** Filtros da área ativa. */
export function useRoadmapFilters() {
  const { all, setFor } = useContext(FiltersContext);
  const { area } = useContent();
  const setFilters = useCallback((f: TopicFilters) => setFor(area.id, f), [setFor, area.id]);
  return { filters: all[area.id] ?? NO_FILTERS, setFilters };
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-xl motion-safe:animate-pulse bg-surface-3/60 ${className}`}
    />
  );
}

export function formatHours(h: number): string {
  const r = Math.round(h * 10) / 10;
  return `${r.toLocaleString("pt-BR")} h`;
}
