"use client";
// Porta de entrada (#inicio): escolha entre os roadmaps, por família. Cada cartão usa o tema
// da própria área; o topo traz o bloco de entrada com mascotes (ou "Continuar de onde parei").
import { useMemo, useState } from "react";
import { useProgress, useSite } from "@/application/progress/ProgressProvider";
import {
  lastActiveTopic,
  overallProgress,
  percent,
  topicCompletion,
} from "@/application/progress/selectors";
import { areaHref, familyHref } from "@/application/routing/hashRoute";
import { Companion } from "@/components/area/Companion";
import { COMPANIONS } from "@/components/areas/companions";
import { Icon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { hasLesson } from "@/content/lessons";
import { CONTENT_REVISION_LABEL } from "@/content/meta";
import { type AreaFamily, byFamily } from "@/domain/areas";
import type { AreaId } from "@/domain/ids";
import type { AreaIndex } from "@/domain/site-index";
import { formatHours } from "./shared";

interface GoalOption {
  id: string;
  label: string;
  hint: string;
  mascotOrder: readonly AreaId[];
  families: readonly AreaFamily[];
}

const START_GOALS: readonly GoalOption[] = [
  {
    id: "apps",
    label: "Criar apps e sites",
    hint: "Front-end, back-end e full-stack",
    mascotOrder: ["fullstack", "backend", "frontend"],
    families: ["software"],
  },
  {
    id: "dados-ia",
    label: "Trabalhar com dados e IA",
    hint: "IA, engenharia, análise e ciência de dados",
    mascotOrder: ["ciencia", "engdados", "ia", "analise"],
    families: ["ia", "dados"],
  },
  {
    id: "infra",
    label: "Infra, redes e segurança",
    hint: "Redes, Linux, DevOps, hardware e ciber",
    mascotOrder: ["redes", "devops", "linux", "hardware"],
    families: ["maquinas"],
  },
];

function pickMascot(order: readonly AreaId[], published: ReadonlySet<AreaId>): AreaId {
  for (const id of order) {
    if (published.has(id) && COMPANIONS[id] !== null) return id;
  }
  return order[0] ?? "hardware";
}

/** Um roadmap numa linha: quem é, aonde leva, números reais e quanto a pessoa já fez. */
function AreaCard({
  content,
  highlighted,
  dimmed,
}: {
  content: AreaIndex;
  highlighted: boolean;
  dimmed: boolean;
}) {
  const { app, hydrated } = useProgress();
  const { area } = content;
  const prog = overallProgress(content, app);
  const done = percent(prog.completion);
  const started = hydrated && (prog.done > 0 || prog.doing > 0 || prog.completion > 0);
  const lessonCount = useMemo(
    () => content.topics.filter((t) => hasLesson(t.id)).length,
    [content.topics],
  );
  const facts: [string, string][] = [
    ["Fases", String(content.phases.length)],
    ["Tópicos", String(content.topics.length)],
    ...(lessonCount > 0 ? [["Aulas", String(lessonCount)] as [string, string]] : []),
    ["Estudo", formatHours(prog.totalHours)],
  ];
  return (
    <article
      className="choice-card"
      data-area={area.id}
      data-highlighted={highlighted ? "true" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
    >
      <span className="choice-mark">
        <Companion
          area={area.id}
          size={56}
          mood={started && done === 100 ? "comemora" : "parado"}
        />
      </span>
      <div className="choice-body">
        <h3 className="choice-name">
          <a href={areaHref(area.id)} className="choice-link">
            {area.label}
          </a>
        </h3>
        <p className="choice-goal">{area.destination}</p>
        <dl className="choice-facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {started ? (
          <div className="choice-progress">
            <ProgressBar value={prog.completion} label={`Progresso em ${area.label}`} />
            <span>{done}% concluído</span>
          </div>
        ) : null}
      </div>
      <Icon name="arrowRight" size={18} className="choice-go" />
    </article>
  );
}

/**
 * Protagonista único à direita do hero: para quem já tem progresso, vira "Continuar de onde parei"
 * com o visual da trilha ativa; para quem chega agora, traz 3 trilhas de entrada com mascotes.
 */
function StartOrContinueCard({
  activeGoal,
  onToggleGoal,
}: {
  activeGoal: string | null;
  onToggleGoal: (goalId: string) => void;
}) {
  const site = useSite();
  const { app, hydrated } = useProgress();
  const published = useMemo(() => new Set(site.areas.map((a) => a.area.id)), [site.areas]);
  const last = hydrated ? lastActiveTopic(site, app) : null;
  const owner = last && site.areas.find((a) => a.topics.some((t) => t.id === last.id));

  if (last && owner) {
    const phase = owner.phases.find((p) => p.id === last.phase);
    return (
      <section
        aria-labelledby="choice-continue"
        data-area={owner.area.id}
        className="choice-start-card choice-continue-card"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="choice-continue" className="label-mono text-primary-text">
            Continuar de onde parei
          </h2>
          <span className="text-xs text-text-subtle">
            {owner.area.short} · {phase?.code}
          </span>
        </div>
        <a href={`#topico-${last.id}`} className="choice-continue-link">
          <span className="choice-continue-mark">
            <Companion area={owner.area.id} size={48} mood="parado" />
          </span>
          <span className="grid min-w-0 flex-1 gap-1.5">
            <span className="truncate text-base font-bold text-text">
              <RichText text={last.title} />
            </span>
            <ProgressBar
              value={topicCompletion(last, app)}
              label={`Progresso de ${plain(last.title)}`}
            />
          </span>
          <span className="inline-flex flex-none items-center gap-1 text-sm font-semibold text-primary-text">
            Abrir <Icon name="arrowRight" size={15} />
          </span>
        </a>
      </section>
    );
  }

  return (
    <section aria-labelledby="choice-start-heading" className="choice-start-card">
      <div className="flex items-center justify-between gap-2">
        <h2 id="choice-start-heading" className="label-mono">
          Por onde começar?
        </h2>
        {activeGoal ? (
          <button
            type="button"
            className="choice-goal-clear"
            onClick={() => onToggleGoal(activeGoal)}
          >
            Limpar destaque
          </button>
        ) : null}
      </div>
      <div className="choice-goal-list">
        {START_GOALS.map((goal) => {
          const pressed = activeGoal === goal.id;
          const mascotArea = pickMascot(goal.mascotOrder, published);
          return (
            <button
              key={goal.id}
              type="button"
              data-area={mascotArea}
              className="choice-goal-btn"
              aria-pressed={pressed}
              onClick={() => onToggleGoal(goal.id)}
            >
              <span className="choice-goal-mascot" aria-hidden="true">
                <Companion area={mascotArea} size={36} mood={pressed ? "comemora" : "parado"} />
              </span>
              <span className="grid min-w-0 flex-1 text-left">
                <span className="choice-goal-title">{goal.label}</span>
                <span className="choice-goal-hint">{goal.hint}</span>
              </span>
              <Icon
                name={pressed ? "check" : "arrowRight"}
                size={16}
                className="choice-goal-arrow flex-none"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ChoiceView() {
  const site = useSite();
  const families = byFamily(site.areas);
  const [activeGoal, setActiveGoal] = useState<string | null>(null);

  const highlightedFamilies = useMemo(() => {
    const found = START_GOALS.find((g) => g.id === activeGoal);
    return found ? new Set<AreaFamily>(found.families) : null;
  }, [activeGoal]);

  const toggleGoal = (goalId: string) => {
    setActiveGoal((prev) => (prev === goalId ? null : goalId));
  };

  return (
    <div className="grid gap-6">
      <section className="hero choice-hero">
        <div className="choice-hero-grid">
          <div className="choice-hero-copy">
            <p className="label-mono">Roadmap TI · revisão de {CONTENT_REVISION_LABEL}</p>
            <h1 tabIndex={-1} data-view-title className="text-display font-extrabold outline-none">
              Escolha seu <span className="choice-hero-accent">roadmap</span>
            </h1>
            <p className="max-w-xl text-lg text-text-muted">
              {site.areas.length} roteiros práticos do zero ao avançado, com aulas interativas,
              projetos de portfólio e plano semanal.
            </p>
            <p className="choice-hero-note">
              Aulas por fase e progresso salvo neste navegador.{" "}
              <a href="#sobre" className="choice-hero-link">
                Como usar este site
              </a>
            </p>
          </div>
          <StartOrContinueCard activeGoal={activeGoal} onToggleGoal={toggleGoal} />
        </div>
      </section>

      {families.map((f) => {
        const isHighlighted = highlightedFamilies ? highlightedFamilies.has(f.id) : false;
        const isDimmed = highlightedFamilies !== null && !isHighlighted;
        return (
          <section
            key={f.id}
            id={familyHref(f.id).slice(1)}
            aria-labelledby={`${familyHref(f.id).slice(1)}-titulo`}
            className="family"
            data-dimmed={isDimmed ? "true" : undefined}
          >
            <div className="family-head">
              <h2 id={`${familyHref(f.id).slice(1)}-titulo`} tabIndex={-1} data-family-title>
                {f.label}
              </h2>
              <p>{f.text}</p>
            </div>
            <ul className="choice-grid" data-count={f.areas.length}>
              {f.areas.map((a) => (
                <li key={a.area.id}>
                  <AreaCard content={a} highlighted={isHighlighted} dimmed={isDimmed} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
