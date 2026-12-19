"use client";
import { useMemo } from "react";
import { buildWeeklyPlan, DEFAULT_REVIEW_SHARE } from "@/application/plan/weeklyPlan";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import {
  essentialProgress,
  lastActiveTopic,
  overallProgress,
  percent,
  phaseProgress,
  projectsProgress,
  topicCompletion,
} from "@/application/progress/selectors";
import { HeroBoard } from "@/components/illustrations/HeroBoard";
import { TopicTable } from "@/components/topic/TopicTable";
import { Icon } from "@/components/ui/icons";
import { ProgressBar, ProgressRing } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import { APP_SUBTITLE, CONTENT_REVISION_LABEL } from "@/content/meta";
import type { PlanScope } from "@/domain/state";
import { formatHours, Skeleton, useRoadmapFilters } from "./shared";

function PhaseTimeline() {
  const content = useContent();
  const { app, hydrated } = useProgress();
  const { setFilters } = useRoadmapFilters();
  const ix = useIndexes();
  const total = content.topics.reduce((s, t) => s + t.hours, 0);
  let offset = 0;
  return (
    <ol className="grid gap-3">
      {content.phases.map((p) => {
        const topics = content.topics.filter((t) => t.phase === p.id);
        const hours = topics.reduce((s, t) => s + t.hours, 0);
        const prog = phaseProgress(content, app, p.id);
        const byTrack = new Map<string, number>();
        for (const t of topics) byTrack.set(t.track, (byTrack.get(t.track) ?? 0) + t.hours);
        const main = [...byTrack.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
        const color = (main && ix.track.get(main)?.color) || "#8b5cf6";
        const start = (offset / total) * 100;
        const width = Math.max(2, (hours / total) * 100);
        offset += hours;
        return (
          <li key={p.id}>
            {/* biome-ignore lint/a11y/useValidAnchor: é navegação real (#roadmap); o clique só pré-seleciona o filtro da fase */}
            <a
              href="#roadmap"
              onClick={() => setFilters({ phase: p.id })}
              className="grid gap-1.5 rounded-xl px-2 py-1.5 text-text no-underline hover:bg-surface-2 tab:grid-cols-[minmax(0,13rem)_1fr] tab:items-center tab:gap-4"
              aria-label={`${p.code}: ${p.title}. ${hours} horas, ${hydrated ? percent(prog.completion) : 0}% concluído. Abrir no roadmap.`}
            >
              <span className="min-w-0 text-sm">
                <span className="label-mono mr-2">{p.code}</span>
                <span className="font-semibold">{p.title}</span>
              </span>
              <span className="relative block h-7 rounded-lg bg-white/[0.03]">
                <span
                  className="absolute inset-y-0 overflow-hidden rounded-lg bg-surface-3"
                  style={{ left: `${start}%`, width: `${width}%`, minWidth: 12 }}
                >
                  <span className="absolute inset-y-0 left-0 w-1" style={{ background: color }} />
                  <span
                    className="absolute inset-y-0 left-1"
                    style={{
                      width: `calc(${hydrated ? percent(prog.completion) : 0}% - 4px)`,
                      background: "var(--gradient-brand)",
                      opacity: 0.85,
                    }}
                  />
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

const SCOPE_LABEL: Record<PlanScope, string> = {
  essencial: "Só essenciais",
  "essencial+diferencial": "Essenciais + diferenciais",
  tudo: "Tudo",
};

export function HomeView() {
  const content = useContent();
  const { app, hydrated } = useProgress();
  const ix = useIndexes();
  const overall = overallProgress(content, app);
  const essential = essentialProgress(content, app);
  const projects = projectsProgress(content, app);
  const last = lastActiveTopic(content, app);
  const first = content.topics[0];
  const totalHours = overall.totalHours;

  // Mesma conta do Plano (escopo, ritmo e revisão do app.plan): uma só estimativa (auditoria #13).
  const { nextTopics, planWeeks } = useMemo(() => {
    const plan = buildWeeklyPlan(content, app, { ...app.plan, reviewShare: DEFAULT_REVIEW_SHARE });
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
  }, [content, app]);

  const doing = content.topics.filter((t) => app.topics[t.id]?.status === "doing");
  const tableTopics = doing.length
    ? doing.slice(0, 10)
    : content.topics.filter((t) => t.phase === "fase-0");

  return (
    <div className="grid gap-6">
      <section className="glow-mesh relative overflow-hidden rounded-[28px] border border-line px-5 py-8 sm:px-8 lg:py-10">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="grid gap-5">
            <p className="label-mono">Roadmap interativo · revisão de {CONTENT_REVISION_LABEL}</p>
            <h1 tabIndex={-1} data-view-title className="text-display font-extrabold outline-none">
              <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
                {APP_SUBTITLE}
              </span>
            </h1>
            <p className="max-w-xl text-lg text-text-muted">
              Do zero ao primeiro emprego em firmware, eletrônica e IA na borda:{" "}
              {content.phases.length} fases, {content.topics.length} tópicos com subtópicos
              marcáveis, {content.projects.length} projetos de portfólio, perguntas de entrevista e
              um plano semanal no seu ritmo.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={last ? `#topico-${last.id}` : "#roadmap"}
                className="btn btn-primary btn-cta"
              >
                {last ? "Continuar de onde parei" : "Começar pelo roadmap"}
                <Icon name="arrowRight" size={18} />
              </a>
              <a href="#plano" className="btn">
                <Icon name="calendar" size={18} />
                Montar meu plano
              </a>
            </div>
            <p className="text-sm text-text-subtle">
              Progresso salvo só neste navegador. Exporte o JSON em Sobre para guardar uma cópia.
            </p>
          </div>
          <HeroBoard />
        </div>
      </section>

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
                { label: "Geral (por horas)", value: overall.completion, color: "#4c74f4" },
                { label: "Essenciais", value: essential.completion, color: "#ee5bea" },
                { label: "Projetos", value: projects.completion, color: "#8b5cf6" },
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
              [
                "Semanas estimadas",
                hydrated ? `${planWeeks} a ${app.plan.hoursPerWeek} h/sem` : "…",
              ],
              ["Concluídos", hydrated ? `${overall.done}/${overall.topics}` : "…"],
              ["Em andamento", hydrated ? String(overall.doing) : "…"],
            ].map(([k, v]) => (
              <div key={k} className="card-flat p-3">
                <dt className="text-xs text-text-subtle">{k}</dt>
                <dd className="mt-1 text-2xl font-light tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-text-subtle">
            Semanas no escopo “{SCOPE_LABEL[app.plan.scope]}” do seu plano, com revisão. Total do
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
          ) : null}
        </section>

        <section className="card lg:col-span-8" aria-labelledby="home-phases">
          <h2 id="home-phases" className="mb-1 text-lg font-bold">
            Linha do tempo das fases
          </h2>
          <p className="mb-4 text-sm text-text-muted">
            Comprimento proporcional às horas de cada fase; o preenchimento mostra seu progresso.
            Clique para abrir a fase no roadmap.
          </p>
          <PhaseTimeline />
        </section>

        <section className="card lg:col-span-4" aria-labelledby="home-next">
          <h2 id="home-next" className="mb-4 text-lg font-bold">
            Próximos passos
          </h2>
          <ol className="grid gap-2">
            {nextTopics.map((t, i) => (
              <li key={t.id}>
                <a
                  href={`#topico-${t.id}`}
                  className="card-flat card-link flex items-center gap-3 p-3"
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
          <a href="#plano" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm">
            Ver o plano completo <Icon name="arrowRight" size={16} />
          </a>
        </section>

        <section className="card lg:col-span-12" aria-labelledby="home-table">
          <h2 id="home-table" className="mb-4 text-lg font-bold">
            {doing.length ? "Tópicos em andamento" : "Comece pela FASE 0"}
          </h2>
          <TopicTable
            topics={tableTopics}
            app={app}
            caption={doing.length ? "Tópicos em andamento" : "Tópicos da FASE 0"}
          />
        </section>
      </div>
    </div>
  );
}
