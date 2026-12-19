// Filtros puros do roadmap (não persistem nem entram no hash, como na v1).

import { normalize } from "@/application/search/normalize";
import type { Priority, Topic } from "@/domain/content";
import type { PhaseId, TrackId } from "@/domain/ids";
import type { AppStateV2, TopicStatus } from "@/domain/state";

export interface TopicFilters {
  phase?: PhaseId | null;
  track?: TrackId | null;
  priority?: Priority | null;
  status?: TopicStatus | null;
  query?: string;
}

export function topicMatchesQuery(topic: Topic, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const hay = normalize(
    [topic.title, topic.summary, ...topic.subtopics.map((s) => s.text), ...topic.tools].join(" "),
  );
  return q.split(" ").every((word) => hay.includes(word));
}

export function filterTopics(topics: readonly Topic[], app: AppStateV2, f: TopicFilters): Topic[] {
  return topics.filter((t) => {
    if (f.phase && t.phase !== f.phase) return false;
    if (f.track && t.track !== f.track) return false;
    if (f.priority && t.priority !== f.priority) return false;
    if (f.status && (app.topics[t.id]?.status ?? "todo") !== f.status) return false;
    if (f.query && !topicMatchesQuery(t, f.query)) return false;
    return true;
  });
}
