import type { Project } from "@/domain/content";
import { PROJECT_BLUEPRINT_BY_ID } from "./projectBlueprint";

export type ProjectBody = Omit<
  Project,
  "id" | "order" | "level" | "title" | "phaseIds" | "topicIds" | "hours" | "legacyIndex"
> & { extraTopicIds?: string[] };

/** Junta os metadados de 02 §5.5 ao corpo. `extraTopicIds` acrescenta tópicos relacionados. */
export function defineProject(id: string, body: ProjectBody): Project {
  const bp = PROJECT_BLUEPRINT_BY_ID.get(id);
  if (!bp) throw new Error(`Projeto fora do blueprint: ${id}`);
  const { extraTopicIds = [], ...rest } = body;
  const project: Project = {
    id: bp.id,
    order: bp.order,
    level: bp.level,
    title: bp.title,
    phaseIds: [...bp.phaseIds],
    topicIds: [...new Set([...bp.topicIds, ...extraTopicIds])],
    hours: bp.hours,
    ...rest,
  };
  if (bp.legacyIndex) project.legacyIndex = bp.legacyIndex;
  return project;
}
