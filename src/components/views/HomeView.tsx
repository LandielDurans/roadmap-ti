"use client";
import { useMemo } from "react";
import { buildWeeklyPlan, DEFAULT_REVIEW_SHARE } from "@/application/plan/weeklyPlan";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import {
  essentialProgress,
  lastActiveTopic,
  overallProgress,
  percent,
  projectsProgress,
} from "@/application/progress/selectors";
import { areaHref } from "@/application/routing/hashRoute";
import { useVisual } from "@/components/area/VisualProvider";
import { RoadMap } from "@/components/map/RoadMap";
import { useAreaMap } from "@/components/map/useAreaMap";
import { Icon } from "@/components/ui/icons";
import { ProgressRing } from "@/components/ui/Progress";
import { RichText } from "@/components/ui/RichText";
import type { PhaseId } from "@/domain/ids";
import { planOf } from "@/domain/state";
import { AreaNotice, Skeleton, useRoadmapFilters } from "./shared";

const NEXT_STEPS = 4;

export function HomeView() {
  const content = useContent();
  const { Hero } = useVisual();
  const { area } = content;
  const { app, hydrated } = useProgress();
  const { filters, setFilters } = useRoadmapFilters();
  const map = useAreaMap();
  const planState = planOf(app, area.id);
  const overall = overallProgress(content, app);
  const essential = essentialProgress(content, app);
  const projects = projectsProgress(content, app);
  const last = lastActiveTopic(content, app);

  // Mesma ordem do Plano (escopo, ritmo e revisão do plano da área): uma só resposta para "o que
  // estudo agora" (auditoria #13).
  const nextTopics = useMemo(() => {
    const plan = buildWeeklyPlan(content, app, { ...planState, reviewShare: DEFAULT_REVIEW_SHARE });
    const ids = new Set(plan.weeks.flatMap((w) => w.study.map((s) => s.topicId)));
    return [...ids]
      .slice(0, NEXT_STEPS)
      .flatMap((id) => content.topics.find((t) => t.id === id) ?? []);
  }, [content, app, planState]);

  return (
    <div className="grid gap-6">
      <section className="hero">
        <div className="grid items-center gap-8 px-5 py-8 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-10">
          <div className="grid gap-5">
            <h1
              tabIndex={-1}
              data-view-title
              className="hero-h1 text-hero font-extrabold outline-none"
            >
              <span className="hero-title">{area.headline}</span>
            </h1>
            <p className="max-w-xl text-lg text-text-muted">{area.summary}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href={last ? `#topico-${last.id}` : areaHref(area.id, "roadmap")}
                className="btn btn-primary btn-cta"
              >
                {last ? "Continuar de onde parei" : "Começar pelo roadmap"}
                <Icon name="arrowRight" size={18} />
              </a>
              <a href={areaHref(area.id, "plano")} className="btn">
                <Icon name="calendar" size={18} />
                Montar meu plano
              </a>
            </div>
          </div>
          <Hero />
        </div>
      </section>

      <section aria-labelledby="home-map" className="grid gap-3">
        <h2 id="home-map" className="text-xl font-bold">
          {area.labels.timeline}
        </h2>
        <RoadMap
          {...map}
          compact
          area={area.id}
          label={area.labels.timeline}
          href={areaHref(area.id, "roadmap")}
          onOpen={(phase) => setFilters({ ...filters, phase: phase as PhaseId | null })}
        />
      </section>

      <AreaNotice />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card lg:col-span-5" aria-labelledby="home-progress">
          <h2 id="home-progress" className="mb-4 text-lg font-bold">
            Seu progresso
          </h2>
          {hydrated ? (
            <ProgressRing
              size={180}
              center={`${percent(overall.completion)}%`}
              centerLabel={`${overall.done} de ${overall.topics}`}
              rings={[
                { label: "Geral (por horas)", value: overall.completion, color: "var(--ring-1)" },
                { label: "Essenciais", value: essential.completion, color: "var(--ring-2)" },
                { label: "Projetos", value: projects.completion, color: "var(--ring-3)" },
              ]}
            />
          ) : (
            <div className="grid justify-items-center gap-4" aria-busy="true">
              <Skeleton className="size-[180px] rounded-full" />
              <span className="sr-only">Carregando progresso</span>
              <Skeleton className="h-16 w-full" />
            </div>
          )}
          <p className="mt-4 text-sm text-text-muted">
            Salvo só neste navegador. <a href="#sobre">Guardar uma cópia</a>
          </p>
        </section>

        <section className="card lg:col-span-7" aria-labelledby="home-next">
          <h2 id="home-next" className="mb-2 text-lg font-bold">
            Próximos passos
          </h2>
          <ol className="next-steps">
            {nextTopics.map((t) => (
              <li key={t.id}>
                <a href={`#topico-${t.id}`}>
                  <span className="min-w-0">
                    <RichText text={t.title} />
                  </span>
                  <Icon name="arrowRight" size={18} />
                </a>
              </li>
            ))}
          </ol>
          <a
            href={areaHref(area.id, "plano")}
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm"
          >
            Ver o plano completo
          </a>
        </section>
      </div>
    </div>
  );
}
