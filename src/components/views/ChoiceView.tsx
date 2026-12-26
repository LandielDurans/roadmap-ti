"use client";
// Porta de entrada (#inicio): escolha entre os roadmaps, por família. Cada cartão usa o tema
// da própria área; a ilustração grande fica na página dela.
import { useProgress, useSite } from "@/application/progress/ProgressProvider";
import {
  lastActiveTopic,
  overallProgress,
  percent,
  topicCompletion,
} from "@/application/progress/selectors";
import { areaHref, familyHref } from "@/application/routing/hashRoute";
import { Companion } from "@/components/area/Companion";
import { Icon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { CONTENT_REVISION_LABEL } from "@/content/meta";
import { byFamily } from "@/domain/areas";
import type { AreaIndex } from "@/domain/site-index";
import { formatHours } from "./shared";

/** Um roadmap numa linha: quem é, aonde leva, o tamanho e quanto a pessoa já fez. */
function AreaCard({ content }: { content: AreaIndex }) {
  const { app, hydrated } = useProgress();
  const { area } = content;
  const prog = overallProgress(content, app);
  const done = percent(prog.completion);
  const started = hydrated && (prog.done > 0 || prog.doing > 0 || prog.completion > 0);
  const facts: [string, string][] = [
    ["Fases", String(content.phases.length)],
    ["Tópicos", String(content.topics.length)],
    ["Estudo", formatHours(prog.totalHours)],
  ];
  return (
    <article className="choice-card" data-area={area.id}>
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
  const families = byFamily(site.areas);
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
          São {site.areas.length} roteiros do zero ao avançado, cada um com fases, trilhas, projetos
          de portfólio, perguntas de entrevista, glossário e plano semanal. As aulas completas
          chegam por fase; onde ainda não há uma, o tópico diz o que estudar e como conferir. O
          progresso fica salvo neste navegador.{" "}
          <a
            href="#sobre"
            className="font-semibold text-primary-text underline decoration-primary/50 underline-offset-4"
          >
            Como usar este site
          </a>
        </p>
      </header>
      {/* Antes das famílias: quem volta quer retomar, e no celular o resto fica abaixo da dobra. */}
      <ContinueCard />
      <nav aria-label="Famílias de roadmaps">
        <ul className="family-index">
          {families.map((f) => (
            <li key={f.id}>
              <a href={familyHref(f.id)} className="family-link">
                <Icon name={f.icon} size={18} />
                {f.label}
                <span className="family-count">
                  {f.areas.length}
                  <span className="sr-only"> {f.areas.length === 1 ? "roadmap" : "roadmaps"}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {families.map((f) => (
        <section
          key={f.id}
          id={familyHref(f.id).slice(1)}
          aria-labelledby={`${familyHref(f.id).slice(1)}-titulo`}
          className="family"
        >
          <div className="family-head">
            <h2 id={`${familyHref(f.id).slice(1)}-titulo`} tabIndex={-1} data-family-title>
              {f.label}
            </h2>
            <p>{f.text}</p>
          </div>
          <ul className="choice-grid">
            {f.areas.map((a) => (
              <li key={a.area.id}>
                <AreaCard content={a} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
