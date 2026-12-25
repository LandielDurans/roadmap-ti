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
  topicCompletion,
} from "@/application/progress/selectors";
import { areaHref } from "@/application/routing/hashRoute";
import { AreaArt } from "@/components/area/AreaArt";
import { TIMELINE_HINT, WIDE_TIMELINE } from "@/components/area/identity";
import { PhaseTimeline } from "@/components/area/PhaseTimeline";
import { TopicTable } from "@/components/topic/TopicTable";
import { Icon } from "@/components/ui/icons";
import { ProgressBar, ProgressRing } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import { CONTENT_REVISION_LABEL } from "@/content/meta";
import { planOf } from "@/domain/state";
import { AreaNotice, formatHours, SCOPE_LABEL, Skeleton } from "./shared";

export function HomeView() {
  const content = useContent();
  const { area } = content;
  const { app, hydrated } = useProgress();
  const ix = useIndexes();
  const planState = planOf(app, area.id);
  const overall = overallProgress(content, app);
  const essential = essentialProgress(content, app);
  const projects = projectsProgress(content, app);
  const last = lastActiveTopic(content, app);
  const first = content.topics[0];
  const totalHours = overall.totalHours;

  // Mesma conta do Plano (escopo, ritmo e revisão do plano da área): uma só estimativa (auditoria #13).
  const { nextTopics, planWeeks } = useMemo(() => {
    const plan = buildWeeklyPlan(content, app, { ...planState, reviewShare: DEFAULT_REVIEW_SHARE });
    const seen: string[] = [];
    for (const w of plan.weeks)
      for (const s of w.study) if (!seen.includes(s.topicId)) seen.push(s.topicId);
    return {
      planWeeks: plan.weeks.length,
      nextTopics: seen
        .slice(0, 5)
        .map((id) => content.topics.find((t) => t.id === id))
        .filter((t) => t !== undefined),
    };
  }, [content, app, planState]);

  const counts = [
    [content.phases.length, "fases"],
    [content.topics.length, "tópicos"],
    [content.projects.length, "projetos"],
    [content.questions.length, "perguntas"],
  ].flatMap(([n, label]) => (n ? [`${n} ${label}`] : []));
  const firstPhase = content.phases[0];
  const wide = WIDE_TIMELINE.includes(area.id);
  const doing = content.topics.filter((t) => app.topics[t.id]?.status === "doing");
  const tableTopics = doing.length
    ? doing.slice(0, 10)
    : content.topics.filter((t) => t.phase === firstPhase?.id);
  const tableTitle = doing.length
    ? "Tópicos em andamento"
    : `Comece por aqui: ${firstPhase?.code ?? ""}`;

  return (
    <div className="grid gap-6">
      <section className="hero">
        <div className="hero-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="ml-2">~/{area.id}</span>
        </div>
        <div className="grid items-center gap-8 px-5 py-8 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-10">
          <div className="grid gap-5">
            <p className="label-mono hero-eyebrow">
              {area.short} · revisão de {CONTENT_REVISION_LABEL}
            </p>
            <h1
              tabIndex={-1}
              data-view-title
              className="hero-h1 text-hero font-extrabold outline-none"
            >
              <span className="hero-title">{area.headline}</span>
            </h1>
            <p className="max-w-xl text-lg text-text-muted">{area.summary}</p>
            <ul className="flex flex-wrap gap-2">
              {counts.map((c) => (
                <li key={c} className="chip text-text-muted">
                  {c}
                </li>
              ))}
            </ul>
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
            <p className="text-sm text-text-subtle">
              Progresso salvo só neste navegador. Exporte o JSON em Sobre para guardar uma cópia.
            </p>
          </div>
          <AreaArt area={area.id} />
        </div>
      </section>

      <AreaNotice />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card lg:col-span-4" aria-labelledby="home-progress">
          <h2 id="home-progress" className="mb-4 text-lg font-bold">
            Seu progresso
          </h2>
          {hydrated ? (
            <ProgressRing
              size={200}
              center={`${percent(overall.completion)}%`}
              centerLabel="geral"
              rings={[
                { label: "Geral (por horas)", value: overall.completion, color: "var(--ring-1)" },
                { label: "Essenciais", value: essential.completion, color: "var(--ring-2)" },
                { label: "Projetos", value: projects.completion, color: "var(--ring-3)" },
              ]}
            />
          ) : (
            <div className="grid justify-items-center gap-4" aria-busy="true">
              <Skeleton className="size-[200px] rounded-full" />
              <span className="sr-only">Carregando progresso</span>
              <Skeleton className="h-16 w-full" />
            </div>
          )}
        </section>

        <section className="card lg:col-span-4" aria-labelledby="home-numbers">
          <h2 id="home-numbers" className="mb-4 text-lg font-bold">
            Em números
          </h2>
          <dl className="grid grid-cols-2 gap-3">
            {[
              ["Horas restantes", hydrated ? formatHours(overall.remainingHours) : "…"],
              [`Semanas (${planState.hoursPerWeek} h/sem)`, hydrated ? String(planWeeks) : "…"],
              ["Concluídos", hydrated ? `${overall.done}/${overall.topics}` : "…"],
              ["Em andamento", hydrated ? String(overall.doing) : "…"],
            ].map(([k, v]) => (
              <div key={k} className="card-flat p-3">
                <dt className="text-xs text-text-subtle">{k}</dt>
                <dd className="mt-1 whitespace-nowrap text-[1.375rem] lg:max-xl:text-lg font-light tabular-nums">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-text-subtle">
            Semanas no escopo “{SCOPE_LABEL[planState.scope]}” do seu plano, com revisão. Total do
            roadmap: {formatHours(totalHours)} (estimativas didáticas). Ajuste ritmo e escopo em
            Plano.
          </p>
        </section>

        <section className="card iridescent lg:col-span-4" aria-labelledby="home-continue">
          <h2 id="home-continue" className="mb-4 text-lg font-bold">
            {last ? "Continuar de onde parei" : "Por onde começar"}
          </h2>
          {last || first ? (
            <a href={`#topico-${(last ?? first)?.id}`} className="card-flat card-link grid gap-3">
              <span className="label-mono">{ix.phase.get((last ?? first)?.phase ?? "")?.code}</span>
              <span className="text-lg font-semibold">
                <RichText text={(last ?? first)?.title ?? ""} />
              </span>
              <ProgressBar
                value={last ? topicCompletion(last, app) : 0}
                label={`Progresso de ${plain((last ?? first)?.title ?? "")}`}
              />
              <span className="inline-flex items-center gap-1 text-sm text-primary-text">
                Abrir tópico <Icon name="arrowRight" size={16} />
              </span>
            </a>
          ) : (
            <p className="text-sm text-text-muted">Os tópicos deste roadmap ainda vão chegar.</p>
          )}
        </section>

        <section
          className={`card ${wide ? "lg:col-span-12" : "lg:col-span-8"}`}
          aria-labelledby="home-phases"
        >
          <h2 id="home-phases" className="mb-1 text-lg font-bold">
            {area.labels.timeline}
          </h2>
          <p className="mb-4 text-sm text-text-muted">
            {TIMELINE_HINT[area.id]} Clique para abrir a fase no roadmap.
          </p>
          <PhaseTimeline />
        </section>

        <section
          className={`card ${wide ? "lg:col-span-12" : "lg:sticky lg:top-4 lg:col-span-4 lg:self-start"}`}
          aria-labelledby="home-next"
        >
          <h2 id="home-next" className="mb-4 text-lg font-bold">
            Próximos passos
          </h2>
          <ol className={`grid gap-2 ${wide ? "md:grid-cols-2 xl:grid-cols-5" : ""}`}>
            {nextTopics.map((t, i) => (
              <li key={t.id} className="grid">
                <a
                  href={`#topico-${t.id}`}
                  className={`card-flat card-link flex items-center gap-3 p-3 ${wide ? "xl:flex-col xl:items-start" : ""}`}
                >
                  <span className="grid size-8 flex-none place-items-center rounded-full bg-surface-3 font-mono text-sm">
                    {i + 1}
                  </span>
                  <span className="min-w-0 text-sm font-semibold">
                    <RichText text={t.title} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <a
            href={areaHref(area.id, "plano")}
            className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm"
          >
            Ver o plano completo <Icon name="arrowRight" size={16} />
          </a>
        </section>

        <section className="card lg:col-span-12" aria-labelledby="home-table">
          <h2 id="home-table" className="mb-4 text-lg font-bold">
            {tableTitle}
          </h2>
          <TopicTable
            topics={tableTopics}
            app={app}
            caption={doing.length ? tableTitle : (firstPhase?.title ?? "Tópicos")}
          />
        </section>
      </div>
    </div>
  );
}
