"use client";
// Progresso dentro de uma aula (ADR 0011).
import type { Chapter } from "@/domain/lesson";

export interface LessonProgress {
  /** Exercícios resolvidos neste tópico. */
  solved: ReadonlySet<string>;
  solve(exerciseId: string): void;
  /** Capítulo concluído = todos os subtópicos que ele cobre estão marcados. */
  isChapterDone(chapter: Chapter): boolean;
  /** Marca (ou desmarca) os subtópicos do capítulo. */
  setChapterDone(chapter: Chapter, done: boolean): void;
}

export function useLessonProgress(_topicId: string): LessonProgress {
  return {
    solved: new Set(),
    solve: () => {},
    isChapterDone: () => false,
    setChapterDone: () => {},
  };
}
