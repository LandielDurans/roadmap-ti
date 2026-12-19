import type { Topic } from "@/domain/content";
import { BLUEPRINT_BY_ID } from "./blueprint";

/** Campos que vêm do blueprint (02 §5.3) e não são escritos nos arquivos de fase. */
export type TopicBody = Omit<
  Topic,
  "id" | "phase" | "track" | "priority" | "hours" | "order" | "title" | "prerequisites" | "legacyId"
>;

/** Junta os metadados do blueprint ao corpo escrito no arquivo de fase. Lança se o id não existir. */
export function defineTopic(id: string, body: TopicBody): Topic {
  const bp = BLUEPRINT_BY_ID.get(id);
  if (!bp) throw new Error(`Tópico fora do blueprint: ${id}`);
  const topic: Topic = {
    id: bp.id,
    phase: bp.phase,
    track: bp.track,
    priority: bp.priority,
    hours: bp.hours,
    order: bp.order,
    title: bp.title,
    prerequisites: [...bp.prerequisites],
    ...body,
  };
  if (bp.legacyId) topic.legacyId = bp.legacyId;
  return topic;
}
