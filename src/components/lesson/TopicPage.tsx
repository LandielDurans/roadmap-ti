"use client";
// Página do tópico (ADR 0011): a aula vem primeiro; o material de apoio fica recolhido no fim.
// Tópico sem aula mostra o guia de estudo na mesma moldura.
import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  useContent,
  useProgress,
  useProgressActions,
} from "@/application/progress/ProgressProvider";
import { topicStatus } from "@/application/progress/selectors";
import { type LessonProgress, useLessonProgress } from "@/application/progress/useLessonProgress";
import { SaveFirst } from "@/components/area/AreaGate";
import type { CompanionMood } from "@/components/area/visual";
import { PRIORITY_LABEL } from "@/components/ui/Chips";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { useOverdue } from "@/components/ui/useOverdue";
import { useIndexes } from "@/components/useIndexes";
import { hasLesson } from "@/content/lessons";
import type { Topic } from "@/domain/content";
import type { Lesson } from "@/domain/lesson";
import { ChapterScene, FinalChallenge, Scene } from "./Chapters";
import { useLesson } from "./hooks";
import { LessonArt } from "./LessonArt";
import {
  AiGuide,
  Connections,
  Mastery,
  Notes,
  ResourceList,
  SelfCheckList,
  StatusControl,
  SubtopicList,
  Tools,
  useHasConnections,
} from "./sections";
import { goToStop, Rail, type Stop, TrailBar, useTrail } from "./Trail";

export interface TopicPageProps {
  topic: Topic;
  /** De onde a pessoa veio, para o link de volta. */
  back: { href: string; label: string; onBack: () => void };
  focusMode: boolean;
  onFocusMode: (on: boolean) => void;
  /** O conteúdo está na tela (a rolagem anterior já pode ser devolvida). */
  onReady?: () => void;
}

/** Frases da abertura; a pergunta final, que a aula responde, fica à parte. */
export function splitOpening(text: string): { scene: string; hook: string | null } {
  const at = text.search(/[^.!?…]+\?$/u);
  if (at <= 0) return { scene: text, hook: null };
  return { scene: text.slice(0, at).trim(), hook: text.slice(at).trim() };
}

/** Próximo tópico da área que ainda não foi concluído; se não houver, o seguinte. */
function useNextTopic(topic: Topic): Topic | null {
  const { topics } = useContent();
  const { app } = useProgress();
  const after = topics.slice(topics.findIndex((t) => t.id === topic.id) + 1);
  return after.find((t) => topicStatus(t.id, app) !== "done") ?? after[0] ?? null;
}

function Meta({ topic }: { topic: Topic }) {
  const ix = useIndexes();
  const phase = ix.phase.get(topic.phase);
  const parts = [
    phase ? `Fase ${phase.order}: ${phase.title}` : null,
    `${topic.hours} h`,
    PRIORITY_LABEL[topic.priority],
  ].filter(Boolean);
  return <p className="hero-meta">{parts.join(" · ")}</p>;
}

/** O título é o mesmo elemento antes e depois de a aula chegar: o foco que está nele não se perde. */
function Hero({
  topic,
  titleId,
  lit,
  children,
}: {
  topic: Topic;
  titleId: string;
  /** Ausente enquanto não se sabe quantas etapas há. */
  lit: readonly boolean[] | null;
  children: ReactNode;
}) {
  const { area } = useContent();
  const next = lit?.indexOf(false);
  return (
    <header className="aula-hero" data-waiting={lit ? undefined : "true"}>
      {lit ? <LessonArt area={area.id} topicId={topic.id} lit={lit} next={next} /> : null}
      <div className="hero-copy">
        <Meta topic={topic} />
        <h1 id={titleId} tabIndex={-1} data-view-title>
          <RichText text={topic.title} />
        </h1>
        {children}
      </div>
    </header>
  );
}

function Fold({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <details className="fold">
      <summary>
        <h3>{title}</h3>
        {note ? <span className="fold-note">{note}</span> : null}
        <Icon name="chevronDown" size={20} />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

function Further({ topic }: { topic: Topic }) {
  const connected = useHasConnections(topic);
  return (
    <section className="further" aria-labelledby="para-ir-alem">
      <h2 id="para-ir-alem">Para ir além</h2>
      <div className="folds">
        <Fold title="Desafio na sua máquina">
          <p>
            <RichText text={topic.challenge} />
          </p>
        </Fold>
        <Fold title="Perguntas de autoavaliação" note={String(topic.selfCheck.length)}>
          <SelfCheckList topic={topic} />
        </Fold>
        <Fold title="Você domina quando">
          <Mastery topic={topic} />
        </Fold>
        <Fold title="Estudar com IA">
          <AiGuide topic={topic} />
        </Fold>
        <Fold title="Fontes e ferramentas" note={String(topic.resources.length)}>
          <div className="grid gap-6">
            <ResourceList resources={topic.resources} />
            <Tools topic={topic} />
          </div>
        </Fold>
        <Fold title="Subtópicos, um a um" note={String(topic.subtopics.length)}>
          <SubtopicList topic={topic} />
        </Fold>
        {connected ? (
          <Fold title="Conexões com outros tópicos">
            <Connections topic={topic} />
          </Fold>
        ) : null}
        <Fold title="Anotações">
          <Notes topic={topic} />
        </Fold>
      </div>
    </section>
  );
}

function NextTopic({ topic }: { topic: Topic }) {
  const { area } = useContent();
  const next = useNextTopic(topic);
  if (!next) return null;
  return (
    <a href={`#topico-${next.id}`} className="next-topic no-print">
      <LessonArt area={area.id} topicId={next.id} lit={next.subtopics.map(() => false)} />
      <span className="next-copy">
        <span className="next-eyebrow">Próximo tópico</span>
        <strong>
          <RichText text={next.title} />
        </strong>
        <span className="next-summary">
          <RichText text={next.summary} />
        </span>
      </span>
      <Icon name="arrowRight" size={26} />
    </a>
  );
}

function FinishTopic({ topic, onDone }: { topic: Topic; onDone: () => void }) {
  const { app } = useProgress();
  const { act } = useProgressActions();
  if (topicStatus(topic.id, app) === "done")
    return (
      <p className="finish-done">
        <Icon name="done" size={22} />
        Tópico concluído
      </p>
    );
  return (
    <button
      type="button"
      className="btn btn-primary btn-lg no-print"
      onClick={() => {
        act({ type: "SET_TOPIC_STATUS", topicId: topic.id, status: "done" });
        onDone();
      }}
    >
      <Icon name="check" size={20} strokeWidth={2.4} />
      Concluir o tópico
    </button>
  );
}

/** Humor do personagem: comemora por um instante quando algo é concluído. */
function useMood(walking: boolean): [CompanionMood, () => void] {
  const [party, setParty] = useState(0);
  useEffect(() => {
    if (party === 0) return;
    const t = setTimeout(() => setParty(0), 1800);
    return () => clearTimeout(t);
  }, [party]);
  return [party ? "comemora" : walking ? "andando" : "parado", () => setParty((n) => n + 1)];
}

function LessonIntro({ lesson, lit }: { lesson: Lesson; lit: readonly boolean[] }) {
  const { scene, hook } = splitOpening(lesson.opening);
  const first = lit.indexOf(false);
  const label = !lit.includes(true)
    ? "Começar"
    : first < 0
      ? "Rever do começo"
      : `Continuar no capítulo ${first + 1}`;
  return (
    <>
      <p className="opening">
        <RichText text={scene} />
        {hook ? (
          <>
            {" "}
            <em>
              <RichText text={hook} />
            </em>
          </>
        ) : null}
      </p>
      <div className="hero-go">
        <button
          type="button"
          className="btn btn-primary btn-lg no-print"
          onClick={() => goToStop(lesson.chapters[Math.max(0, first)]?.id ?? "")}
        >
          {label}
          <Icon name="arrowRight" size={20} className="rotate-90" />
        </button>
        <p className="goal">
          <RichText text={lesson.goal} />
        </p>
      </div>
    </>
  );
}

function LessonBody({
  topic,
  lesson,
  lit,
  progress,
}: {
  topic: Topic;
  lesson: Lesson;
  lit: readonly boolean[];
  progress: LessonProgress;
}) {
  const { area } = useContent();
  const done = lit.filter(Boolean).length;
  const challengeDone = progress.solved.has(lesson.challenge.id);
  const stops: Stop[] = [
    ...lesson.chapters.map((c, i) => ({
      id: c.id,
      title: c.title,
      number: i + 1,
      done: lit[i] ?? false,
    })),
    { id: "desafio", title: "Desafio final", icon: "flag", done: challengeDone },
  ];
  const root = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => [...lesson.chapters.map((c) => c.id), "desafio"], [lesson]);
  const { active, walking } = useTrail(root, ids);
  const [mood, celebrate] = useMood(walking);
  const trail = { area: area.id, stops, active, mood, label: "Capítulos da aula" };

  return (
    <div ref={root}>
      <TrailBar {...trail} />
      <div className="aula-body">
        <Rail {...trail} />
        <div className="aula-flow">
          {lesson.chapters.map((c, i) => (
            <ChapterScene
              key={c.id}
              area={area.id}
              topicId={topic.id}
              chapter={c}
              index={i}
              lit={lit}
              next={stops[i + 1] ?? { id: "desafio", title: "Desafio final" }}
              progress={progress}
              onDone={celebrate}
            />
          ))}
          <FinalChallenge area={area.id} topicId={topic.id} lesson={lesson} lit={lit} />
          <section className="closing stage" aria-labelledby="fechamento">
            <LessonArt area={area.id} topicId={topic.id} lit={lit} />
            <div className="closing-copy">
              <h2 id="fechamento">O que fica com você</h2>
              <ul className="recap">
                {lesson.recap.map((r) => (
                  <li key={r}>
                    <RichText text={r} />
                  </li>
                ))}
              </ul>
              <div className="closing-go">
                <FinishTopic topic={topic} onDone={celebrate} />
                <p>
                  {done === lit.length
                    ? "Você concluiu os capítulos desta aula."
                    : `${done} de ${lit.length} capítulos concluídos.`}
                </p>
              </div>
            </div>
          </section>
          <NextTopic topic={topic} />
          <Further topic={topic} />
        </div>
      </div>
    </div>
  );
}

const GUIDE_STOPS = [
  { id: "estudar", title: "O que estudar", icon: "listChecks" },
  { id: "praticar", title: "Mini-desafio", icon: "target" },
  { id: "conferir", title: "Confira se aprendeu", icon: "lightbulb" },
  { id: "com-ia", title: "Estude com IA", icon: "bot" },
  { id: "fontes", title: "Fontes e ferramentas", icon: "book" },
  { id: "anotar", title: "Anotações e conexões", icon: "route" },
] as const;
const GUIDE_IDS = GUIDE_STOPS.map((s) => s.id);

function GuideBody({ topic, lit }: { topic: Topic; lit: readonly boolean[] }) {
  const { area } = useContent();
  const connected = useHasConnections(topic);
  const n = lit.filter(Boolean).length;
  const root = useRef<HTMLDivElement>(null);
  const { active, walking } = useTrail(root, GUIDE_IDS);
  const [mood, celebrate] = useMood(walking);
  const stops: Stop[] = GUIDE_STOPS.map((s) => ({
    ...s,
    done: s.id === "estudar" && n === lit.length,
  }));
  const trail = { area: area.id, stops, active, mood, label: "Partes do guia" };
  return (
    <div ref={root}>
      <TrailBar {...trail} />
      <div className="aula-body">
        <Rail {...trail} />
        <div className="aula-flow">
          <Scene id="estudar" title="O que estudar" eyebrow={`${n} de ${lit.length} estudados`}>
            <div className="flow">
              <p>
                <RichText text={topic.why} />
              </p>
              <SubtopicList topic={topic} />
            </div>
          </Scene>
          <Scene id="praticar" title="Mini-desafio">
            <div className="flow">
              <p>
                <RichText text={topic.challenge} />
              </p>
            </div>
          </Scene>
          <Scene id="conferir" title="Confira se aprendeu">
            <div className="flow">
              <SelfCheckList topic={topic} />
              <p className="flow-title">Você domina quando</p>
              <Mastery topic={topic} />
            </div>
          </Scene>
          <Scene id="com-ia" title="Estude com IA">
            <div className="flow">
              <AiGuide topic={topic} />
            </div>
          </Scene>
          <Scene id="fontes" title="Fontes e ferramentas">
            <div className="flow">
              <ResourceList resources={topic.resources} />
              <Tools topic={topic} />
            </div>
          </Scene>
          <Scene id="anotar" title="Anotações e conexões">
            <div className="flow">
              <Notes topic={topic} />
              {connected ? <Connections topic={topic} /> : null}
              <FinishTopic topic={topic} onDone={celebrate} />
            </div>
          </Scene>
          <NextTopic topic={topic} />
        </div>
      </div>
    </div>
  );
}

function Waiting({ retry, topicId }: { retry?: () => void; topicId: string }) {
  const late = useOverdue(!retry, topicId);
  if (retry)
    return (
      <div role="alert" className="load-error">
        <p>A aula não chegou. Confira a conexão e tente de novo: o seu progresso está guardado.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={(e) => {
            // O botão some ao repetir: sem isto, o teclado volta ao começo da página.
            e.currentTarget
              .closest("article")
              ?.querySelector<HTMLElement>("[data-view-title]")
              ?.focus({ preventScroll: true });
            retry();
          }}
        >
          <Icon name="reset" size={18} />
          Tentar de novo
        </button>
      </div>
    );
  if (late)
    return (
      <div role="alert" className="load-error">
        <p>
          A aula está demorando mais que o normal. Se a conexão estiver lenta, pode esperar: ela
          aparece sozinha quando chegar. Se não, recarregue a página.
        </p>
        <SaveFirst />
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          <Icon name="reset" size={18} />
          Recarregar a página
        </button>
      </div>
    );
  return (
    <div className="load-lines" role="status">
      <span className="sr-only">Carregando a aula</span>
      {[100, 94, 97, 58].map((w) => (
        <i key={w} style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

export function TopicPage({ topic, back, focusMode, onFocusMode, onReady }: TopicPageProps) {
  const state = useLesson(topic, hasLesson(topic.id));
  const lesson = state.status === "pronta" ? state.lesson : null;
  const progress = useLessonProgress(topic.id);
  const { app } = useProgress();
  const checked = new Set(app.topics[topic.id]?.checked ?? []);
  const lit = lesson
    ? lesson.chapters.map((c) => progress.isChapterDone(c))
    : topic.subtopics.map((s) => checked.has(s.id));
  const [notes, setNotes] = useState(false);
  const titleId = useId();
  const settled = state.status === "pronta" || state.status === "sem-aula";
  const ready = useRef(onReady);
  ready.current = onReady;
  useEffect(() => {
    if (settled) ready.current?.();
  }, [settled]);

  return (
    <article className="aula" aria-labelledby={titleId}>
      <div className="aula-tools no-print">
        <a
          href={back.href}
          className="back-link"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            back.onBack();
          }}
        >
          <Icon name="arrowRight" size={18} className="rotate-180" />
          {back.label}
        </a>
        <StatusControl topic={topic} />
        <div className="aula-actions">
          {lesson ? (
            <button type="button" className="btn" onClick={() => setNotes(true)}>
              <Icon name="message" size={18} />
              <span>Anotar</span>
            </button>
          ) : null}
          <button type="button" className="btn" onClick={() => onFocusMode(!focusMode)}>
            <Icon name={focusMode ? "close" : "crosshair"} size={18} />
            <span>{focusMode ? "Sair do foco" : "Modo foco"}</span>
          </button>
        </div>
      </div>
      <Hero topic={topic} titleId={titleId} lit={settled ? lit : null}>
        {lesson ? (
          <LessonIntro lesson={lesson} lit={lit} />
        ) : state.status === "sem-aula" ? (
          <>
            <p className="opening">
              <RichText text={topic.summary} />
            </p>
            <p className="goal">
              A aula completa deste tópico ainda está sendo escrita. Este guia já diz o que estudar,
              em que ordem e como conferir.
            </p>
          </>
        ) : (
          <Waiting retry={state.status === "erro" ? state.retry : undefined} topicId={topic.id} />
        )}
      </Hero>
      {lesson ? (
        <LessonBody topic={topic} lesson={lesson} lit={lit} progress={progress} />
      ) : state.status === "sem-aula" ? (
        <GuideBody topic={topic} lit={lit} />
      ) : null}
      <Dialog open={notes} onClose={() => setNotes(false)} title="Anotações deste tópico">
        <Notes topic={topic} />
      </Dialog>
    </article>
  );
}
