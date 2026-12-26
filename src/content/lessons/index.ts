// Aulas sob demanda (ADR 0011): só a fase do tópico aberto é baixada.
import type { Lesson } from "@/domain/lesson";
import { LESSON_LOADERS, LESSON_TOPICS } from "./loaders";

export const hasLesson = (topicId: string): boolean => LESSON_TOPICS.has(topicId);

const cache = new Map<string, Promise<ReadonlyMap<string, Lesson>>>();

/** Aula do tópico, ou null se ele ainda não tem. Rejeita se a rede falhar; chamar de novo repete. */
export async function loadLesson(topicId: string, phaseId: string): Promise<Lesson | null> {
  const loader = LESSON_LOADERS[phaseId];
  if (!loader || !hasLesson(topicId)) return null;
  let loading = cache.get(phaseId);
  if (!loading) {
    loading = loader().then((m) => new Map(m.LESSONS.map((l) => [l.topicId, l])));
    cache.set(phaseId, loading);
    loading.catch(() => cache.delete(phaseId));
  }
  return (await loading).get(topicId) ?? null;
}
