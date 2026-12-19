"use client";
import { createContext, type ReactNode, useContext, useState } from "react";
import type { TopicFilters } from "@/application/filters/filters";

export function ViewHeader({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 grid gap-2">
      {eyebrow ? <p className="label-mono">{eyebrow}</p> : null}
      <h1 tabIndex={-1} data-view-title className="text-3xl font-bold outline-none lg:text-4xl">
        {title}
      </h1>
      {children ? <div className="max-w-3xl text-text-muted">{children}</div> : null}
    </header>
  );
}

/** Filtros do roadmap em memória (não persistem nem entram no hash, como na v1). */
interface FiltersCtx {
  filters: TopicFilters;
  setFilters: (f: TopicFilters) => void;
}
const FiltersContext = createContext<FiltersCtx>({ filters: {}, setFilters: () => {} });

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<TopicFilters>({});
  return (
    <FiltersContext.Provider value={{ filters, setFilters }}>{children}</FiltersContext.Provider>
  );
}
export function useRoadmapFilters() {
  return useContext(FiltersContext);
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`animate-pulse rounded-xl bg-surface-3/60 ${className}`} />
  );
}

export function formatHours(h: number): string {
  const r = Math.round(h * 10) / 10;
  return `${r.toLocaleString("pt-BR")} h`;
}
