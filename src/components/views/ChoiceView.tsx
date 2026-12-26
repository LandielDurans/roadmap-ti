"use client";
// Porta de entrada (#inicio): escolha entre os roadmaps. Cada cartão usa o tema da própria área.
import { useProgress, useSite } from "@/application/progress/ProgressProvider";
import {
  lastActiveTopic,
  overallProgress,
  percent,
  topicCompletion,
} from "@/application/progress/selectors";
import { areaHref } from "@/application/routing/hashRoute";
import { Companion } from "@/components/area/Companion";
import { Icon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { CONTENT_REVISION_LABEL } from "@/content/meta";
import type { AreaIndex } from "@/domain/site-index";
import { formatHours } from "./shared";

function AreaCard({ content }: { content: AreaIndex }) {
  const { app, hydrated } = useProgress();
  const { area } = content;
  const prog = overallProgress(content, app);
  const done = hydrated ? percent(prog.completion) : 0;
  const started = hydrated && (prog.done > 0 || prog.doing > 0 || prog.completion > 0);
  return (
    <article className="choice-card" data-area={area.id}>
      <div className="choice-art" aria-hidden="true">
        <Companion area={area.id} size={56} />
      </div>
      <div className="grid content-start gap-4">
        <div className="grid gap-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary-text">
            <Icon name={area.icon} size={20} className="flex-none" />
            {area.destination}
          </p>
          <h2 className="text-2xl font-bold">
            <a href={areaHref(area.id)} className="choice-link">
              {area.label}
            </a>
          </h2>
          <p className="text-text-muted">{area.tagline}</p>
        </div>
        <dl className="grid grid-cols-3 gap-2 border-t border-line-strong pt-4">
          {[
            ["Fases", String(content.phases.length)],
            ["Tópicos", String(content.topics.length)],
            ["Estudo", formatHours(prog.totalHours)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-text-subtle">{k}</dt>
              <dd className="text-xl font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-2">
          <ProgressBar value={prog.completion} label={`Progresso em ${area.label}`} />
          <p className="flex items-center justify-between gap-3 text-sm">
            <span className="text-text-muted">
              {started ? `${done}% concluído` : "Não iniciado"}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary-text">
              {started ? "Continuar" : "Abrir roadmap"}
              <Icon name="arrowRight" size={16} />
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}

/** Último tópico em andamento no site inteiro, com as cores da área dele. */
function ContinueCard() {
  const site = useSite();
  const { app, hydrated } = useProgress();
  const last = hydrated ? lastActiveTopic(site, app) : null;
  const owner = last && site.areas.find((a) => a.topics.some((t) => t.id === last.id));
  if (!last || !owner) return null;
  const phase = owner.phases.find((p) => p.id === last.phase);
  return (
    <section aria-labelledby="choice-continue" data-area={owner.area.id}>
      <h2 id="choice-continue" className="mb-3 text-lg font-bold text-text">
        Continuar de onde parei
      </h2>
      <a
        href={`#topico-${last.id}`}
        className="card card-link flex flex-wrap items-center gap-4 text-text"
      >
        <span className="grid size-12 flex-none place-items-center rounded-lg bg-primary-strong text-white">
          <Icon name={owner.area.icon} size={24} />
        </span>
        <span className="grid min-w-0 flex-1 basis-60 gap-1">
          <span className="text-sm text-text-muted">
            {owner.area.short} · {phase?.code}
          </span>
          <span className="text-lg font-semibold">
            <RichText text={last.title} />
          </span>
          <ProgressBar
            value={topicCompletion(last, app)}
            label={`Progresso de ${plain(last.title)}`}
          />
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
          Abrir tópico <Icon name="arrowRight" size={16} />
        </span>
      </a>
    </section>
  );
}

export function ChoiceView() {
  const site = useSite();
  return (
    <div className="grid gap-8">
      <header className="grid gap-4 pt-2 lg:pt-6">
        <p className="label-mono">Roadmap TI · revisão de {CONTENT_REVISION_LABEL}</p>
        <h1
          tabIndex={-1}
          data-view-title
          className="max-w-4xl text-display font-extrabold outline-none"
        >
          Escolha seu{" "}
          <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
            roadmap
          </span>
        </h1>
        <p className="max-w-3xl text-lg text-text-muted">
          São {site.areas.length} caminhos completos, do zero ao avançado, cada um com fases,
          trilhas, projetos de portfólio, perguntas de entrevista, glossário e plano semanal. Dá
          para seguir mais de um: o progresso de todos fica salvo neste navegador.
        </p>
        <p>
          <a href="#sobre" className="btn">
            <Icon name="info" size={18} />
            Como usar este site
          </a>
        </p>
      </header>
      <ContinueCard />
      <section aria-labelledby="choice-areas">
        <h2 id="choice-areas" className="sr-only">
          Roadmaps
        </h2>
        <ul className="choice-grid">
          {site.areas.map((a) => (
            <li key={a.area.id} className="choice-item">
              <AreaCard content={a} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
