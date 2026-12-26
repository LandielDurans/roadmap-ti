"use client";
import { type ReactNode, useId } from "react";
import type { LessonProgress } from "@/application/progress/useLessonProgress";
import { ExerciseCard } from "@/components/practice/ExerciseCard";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { AreaId } from "@/domain/ids";
import type { Chapter, Lesson } from "@/domain/lesson";
import { prefersReducedMotion } from "@/infrastructure/browser/environment";
import { BlockView, exerciseAnchor } from "./Blocks";
import { LessonArt } from "./LessonArt";
import { goToStop, stopAnchor } from "./Trail";

/** Cena da página: a banda com o nome e o que vier abaixo. Serve para capítulo e para seção do guia. */
export function Scene({
  id,
  eyebrow,
  title,
  art,
  intro,
  className = "",
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  /** O desenho da aula ao fundo da banda de abertura. */
  art?: ReactNode;
  /** O que mais cabe na banda, abaixo do título. */
  intro?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section id={stopAnchor(id)} aria-labelledby={titleId} className={`scene ${className}`}>
      <header className="scene-top">
        {art}
        {eyebrow ? <p className="scene-eyebrow">{eyebrow}</p> : null}
        <h2 id={titleId} tabIndex={-1} data-stop-title>
          <RichText text={title} />
        </h2>
        {intro}
      </header>
      {children}
    </section>
  );
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export function ChapterScene({
  area,
  topicId,
  chapter,
  index,
  lit,
  next,
  progress,
  onDone,
}: {
  area: AreaId;
  topicId: string;
  chapter: Chapter;
  index: number;
  lit: readonly boolean[];
  /** Para onde o botão do fim do capítulo leva. */
  next: { id: string; title: string };
  progress: LessonProgress;
  onDone: () => void;
}) {
  const done = lit[index] ?? false;
  const pending = chapter.blocks.flatMap((b) =>
    b.k === "exercicio" && !progress.solved.has(b.exercise.id) ? [b.exercise.id] : [],
  );
  const finish = () => {
    if (done) return goToStop(next.id);
    progress.setChapterDone(chapter, true);
    onDone();
    // Um instante para ver a peça acender antes de a página andar.
    if (prefersReducedMotion()) goToStop(next.id);
    else setTimeout(() => goToStop(next.id), 520);
  };
  return (
    <Scene
      id={chapter.id}
      eyebrow={`Capítulo ${index + 1}`}
      title={chapter.title}
      art={<LessonArt area={area} topicId={topicId} lit={lit} only={index} />}
    >
      <div className="flow">
        {chapter.blocks.map((b, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: blocos estáticos de uma aula imutável
          <BlockView key={i} block={b} topicId={topicId} />
        ))}
      </div>
      <footer className="scene-end no-print">
        <button type="button" className="next-scene" data-done={done || undefined} onClick={finish}>
          <span className="next-verb">
            <Icon name={done ? "arrowRight" : "check"} size={20} strokeWidth={2.4} />
            {done ? "Seguir" : "Concluir e seguir"}
          </span>
          <span className="next-title">
            <RichText text={next.title} />
          </span>
          <LessonArt area={area} topicId={topicId} lit={lit} next={index} />
        </button>
        {done ? (
          <p>
            Capítulo concluído.{" "}
            <button
              type="button"
              className="text-btn"
              // O editor de código também tem um "Desfazer".
              aria-label="Desfazer a conclusão do capítulo"
              onClick={() => progress.setChapterDone(chapter, false)}
            >
              Desfazer
            </button>
          </p>
        ) : pending[0] ? (
          <p>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                const el = document.getElementById(exerciseAnchor(pending[0] ?? ""));
                el?.scrollIntoView({ block: "center" });
                el?.focus({ preventScroll: true });
              }}
            >
              {pending.length} {plural(pending.length, "exercício", "exercícios")} deste capítulo{" "}
              {plural(pending.length, "espera", "esperam")} por você
            </button>
          </p>
        ) : null}
      </footer>
    </Scene>
  );
}

/** O desafio final: a cena muda de luz e os capítulos ficam à mão para consulta. */
export function FinalChallenge({
  area,
  topicId,
  lesson,
  lit,
}: {
  area: AreaId;
  topicId: string;
  lesson: Lesson;
  lit: readonly boolean[];
}) {
  return (
    <Scene
      id="desafio"
      className="gate"
      title="Desafio final"
      art={<LessonArt area={area} topicId={topicId} lit={lit} />}
      intro={
        <>
          <p>Junta a aula inteira, sem apoio no texto. Travou? Volte ao capítulo.</p>
          <ol className="gate-chapters">
            {lesson.chapters.map((c, i) => (
              <li key={c.id}>
                <button type="button" className="gate-link" onClick={() => goToStop(c.id)}>
                  <span className="gate-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <RichText text={c.title} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </>
      }
    >
      <div id={exerciseAnchor(lesson.challenge.id)} className="practice stage" tabIndex={-1}>
        <ExerciseCard topicId={topicId} exercise={lesson.challenge} />
      </div>
    </Scene>
  );
}
