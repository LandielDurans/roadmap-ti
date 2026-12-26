// Reducer puro do progresso (02 §3.2). `now` é injetado para testes determinísticos.
import {
  type AppStateV2,
  createDefaultState,
  NOTES_MAX,
  PACE_MAX,
  PACE_MIN,
  type ProjectProgress,
  planOf,
  sortedUnique,
  type TopicProgress,
  withPlan,
} from "@/domain/state";
import type { Action, PersistenceStatus } from "./actions";

export interface StoreState {
  app: AppStateV2;
  persistence: PersistenceStatus;
  hydrated: boolean;
}

export function initialStoreState(now: string): StoreState {
  return { app: createDefaultState(now), persistence: "ok", hydrated: false };
}

const emptyTopic = (now: string): TopicProgress => ({
  status: "todo",
  checked: [],
  notes: "",
  updatedAt: now,
});
const emptyProject = (now: string): ProjectProgress => ({
  status: "todo",
  deliverables: [],
  notes: "",
  updatedAt: now,
});

function withTopic(
  app: AppStateV2,
  topicId: string,
  now: string,
  fn: (t: TopicProgress) => TopicProgress,
): AppStateV2 {
  const current = app.topics[topicId] ?? emptyTopic(now);
  const next = fn(current);
  return {
    ...app,
    updatedAt: now,
    topics: { ...app.topics, [topicId]: { ...next, updatedAt: now } },
  };
}

function withProject(
  app: AppStateV2,
  id: string,
  now: string,
  fn: (p: ProjectProgress) => ProjectProgress,
): AppStateV2 {
  const current = app.projects[id] ?? emptyProject(now);
  return {
    ...app,
    updatedAt: now,
    projects: { ...app.projects, [id]: { ...fn(current), updatedAt: now } },
  };
}

/** Aplica um status registrando startedAt/completedAt. */
function applyStatus(
  t: TopicProgress,
  status: TopicProgress["status"],
  now: string,
): TopicProgress {
  const next: TopicProgress = { ...t, status };
  if (status !== "todo" && !next.startedAt) next.startedAt = now;
  if (status === "done")
    next.completedAt = t.status === "done" && t.completedAt ? t.completedAt : now;
  else delete next.completedAt;
  return next;
}

/** Troca os subtópicos marcados: marcar o último conclui o tópico, desmarcar um o reabre. */
function applyChecked(
  t: TopicProgress,
  checked: ReadonlySet<string>,
  all: readonly string[],
  now: string,
): TopicProgress {
  const next: TopicProgress = { ...t, checked: sortedUnique(checked) };
  if (checked.size < t.checked.length)
    return t.status === "done" ? applyStatus(next, "doing", now) : next;
  if (all.length > 0 && all.every((id) => checked.has(id))) return applyStatus(next, "done", now);
  return t.status === "todo" ? applyStatus(next, "doing", now) : next;
}

export function appReducer(app: AppStateV2, action: Action): AppStateV2 {
  switch (action.type) {
    case "SET_TOPIC_STATUS":
      // Status manual não mexe nos subtópicos (a UI mostra a divergência).
      return withTopic(app, action.topicId, action.now, (t) =>
        applyStatus(t, action.status, action.now),
      );
    case "TOGGLE_SUBTOPIC":
      return withTopic(app, action.topicId, action.now, (t) => {
        const set = new Set(t.checked);
        if (!set.delete(action.subtopicId)) set.add(action.subtopicId);
        return applyChecked(t, set, action.subtopicIds, action.now);
      });
    case "SET_SUBTOPICS": {
      const have = new Set(app.topics[action.topicId]?.checked ?? []);
      if (action.ids.every((id) => have.has(id) === action.checked)) return app;
      return withTopic(app, action.topicId, action.now, (t) => {
        const set = new Set(t.checked);
        for (const id of action.ids) action.checked ? set.add(id) : set.delete(id);
        return applyChecked(t, set, action.subtopicIds, action.now);
      });
    }
    case "SOLVE_EXERCISE": {
      const solved = app.lessons?.[action.topicId]?.solved ?? [];
      if (solved.includes(action.exerciseId)) return app;
      const entry = {
        solved: sortedUnique([...solved, action.exerciseId]),
        updatedAt: action.now,
      };
      // Praticar é estudar: tira o tópico do "a fazer" e o traz para "continuar de onde parei".
      return withTopic(
        { ...app, lessons: { ...app.lessons, [action.topicId]: entry } },
        action.topicId,
        action.now,
        (t) => (t.status === "todo" ? applyStatus(t, "doing", action.now) : t),
      );
    }
    case "SET_TOPIC_NOTES":
      return withTopic(app, action.topicId, action.now, (t) => ({
        ...t,
        notes: action.notes.slice(0, NOTES_MAX),
      }));
    case "SET_PROJECT_STATUS":
      return withProject(app, action.projectId, action.now, (p) => ({
        ...p,
        status: action.status,
      }));
    case "TOGGLE_PROJECT_DELIVERABLE":
      return withProject(app, action.projectId, action.now, (p) => {
        const set = new Set(p.deliverables);
        if (set.has(action.deliverableId)) set.delete(action.deliverableId);
        else set.add(action.deliverableId);
        const status = p.status === "todo" && set.size > 0 ? "doing" : p.status;
        return { ...p, status, deliverables: sortedUnique(set) };
      });
    case "TOGGLE_CHECKLIST": {
      const checklist = { ...app.checklist };
      if (checklist[action.itemId]) delete checklist[action.itemId];
      else checklist[action.itemId] = true;
      return { ...app, updatedAt: action.now, checklist };
    }
    case "SET_QUESTION_CONFIDENCE": {
      const questions = { ...app.questions };
      if (action.level === "nao-vista") delete questions[action.questionId];
      else questions[action.questionId] = action.level;
      return { ...app, updatedAt: action.now, questions };
    }
    case "SET_PACE": {
      const h = Math.round(action.hoursPerWeek);
      if (!Number.isFinite(h) || h < PACE_MIN || h > PACE_MAX) return app;
      const plan = { ...planOf(app, action.area), hoursPerWeek: h };
      return withPlan({ ...app, updatedAt: action.now }, action.area, plan);
    }
    case "SET_PLAN_OPTIONS": {
      const current = planOf(app, action.area);
      const plan = { ...current, ...action.options };
      const h = Math.round(plan.hoursPerWeek);
      plan.hoursPerWeek = Number.isFinite(h)
        ? Math.min(PACE_MAX, Math.max(PACE_MIN, h))
        : current.hoursPerWeek;
      return withPlan({ ...app, updatedAt: action.now }, action.area, plan);
    }
    case "REPLACE_STATE":
      return action.state;
    case "RESET":
      return createDefaultState(action.now);
    default:
      return app;
  }
}

export function storeReducer(state: StoreState, action: Action): StoreState {
  if (action.type === "HYDRATE")
    return { app: action.state, persistence: action.persistence, hydrated: true };
  if (action.type === "SET_PERSISTENCE") return { ...state, persistence: action.persistence };
  const app = appReducer(state.app, action);
  return app === state.app ? state : { ...state, app };
}
