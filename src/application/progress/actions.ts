import type {
  AreaId,
  ChecklistItemId,
  ProjectId,
  QuestionId,
  SubtopicId,
  TopicId,
} from "@/domain/ids";
import type { AppStateV2, Confidence, PlanState, TopicStatus } from "@/domain/state";

export type PersistenceStatus = "ok" | "memoria" | "erro";

export type Action =
  | { type: "HYDRATE"; state: AppStateV2; persistence: PersistenceStatus }
  | { type: "SET_TOPIC_STATUS"; topicId: TopicId; status: TopicStatus; now: string }
  | {
      type: "TOGGLE_SUBTOPIC";
      topicId: TopicId;
      subtopicId: SubtopicId;
      subtopicIds: readonly SubtopicId[];
      now: string;
    }
  | {
      /** Marca ou desmarca de uma vez os subtópicos de um capítulo. */
      type: "SET_SUBTOPICS";
      topicId: TopicId;
      ids: readonly SubtopicId[];
      checked: boolean;
      /** Todos os subtópicos do tópico: com todos marcados, ele fica concluído. */
      subtopicIds: readonly SubtopicId[];
      now: string;
    }
  | { type: "SOLVE_EXERCISE"; topicId: TopicId; exerciseId: string; now: string }
  | { type: "SET_TOPIC_NOTES"; topicId: TopicId; notes: string; now: string }
  | { type: "SET_PROJECT_STATUS"; projectId: ProjectId; status: TopicStatus; now: string }
  | { type: "TOGGLE_PROJECT_DELIVERABLE"; projectId: ProjectId; deliverableId: string; now: string }
  | { type: "TOGGLE_CHECKLIST"; itemId: ChecklistItemId; now: string }
  | { type: "SET_QUESTION_CONFIDENCE"; questionId: QuestionId; level: Confidence; now: string }
  | { type: "SET_PACE"; area: AreaId; hoursPerWeek: number; now: string }
  | { type: "SET_PLAN_OPTIONS"; area: AreaId; options: Partial<PlanState>; now: string }
  | { type: "REPLACE_STATE"; state: AppStateV2 }
  | { type: "RESET"; now: string }
  | { type: "SET_PERSISTENCE"; persistence: PersistenceStatus };
