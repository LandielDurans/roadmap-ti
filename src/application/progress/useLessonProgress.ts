"use client";
// Progresso dentro de uma aula (ADR 0011).
import { useMemo } from "react";
import type { Chapter } from "@/domain/lesson";
import { useProgress, useProgressActions, useSite } from "./ProgressProvider";

export interface LessonProgress {
  /** Exercícios resolvidos neste tópico. */
  solved: ReadonlySet<string>;
  solve(exerciseId: string): void;
  /** Capítulo concluído = todos os subtópicos que ele cobre estão marcados. */
  isChapterDone(chapter: Chapter): boolean;
  /** Marca (ou desmarca) os subtópicos do capítulo. */
  setChapterDone(chapter: Chapter, done: boolean): void;
}

export function useLessonProgress(topicId: string): LessonProgress {
  const { app } = useProgress();
  const { act } = useProgressActions();
  const { topics } = useSite();
  const solved = app.lessons?.[topicId]?.solved;
  const checked = app.topics[topicId]?.checked;
  return useMemo(() => {
    const marked = new Set(checked);
    const subtopicIds = topics.find((t) => t.id === topicId)?.subtopics.map((s) => s.id) ?? [];
    return {
      solved: new Set(solved),
      solve: (exerciseId) => act({ type: "SOLVE_EXERCISE", topicId, exerciseId }),
      isChapterDone: ({ covers }) => covers.length > 0 && covers.every((id) => marked.has(id)),
      setChapterDone: ({ covers }, done) =>
        act({ type: "SET_SUBTOPICS", topicId, ids: covers, checked: done, subtopicIds }),
    };
  }, [topicId, topics, solved, checked, act]);
}
