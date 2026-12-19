"use client";
import { useMemo } from "react";
import { useContent } from "@/application/progress/ProgressProvider";
import type { ContentBundle, Phase, Project, Topic, Track } from "@/domain/content";

export interface ContentIndexes {
  topic: Map<string, Topic>;
  track: Map<string, Track>;
  phase: Map<string, Phase>;
  project: Map<string, Project>;
  /** Tópicos que listam o tópico como pré-requisito ("libera"). */
  dependents: Map<string, Topic[]>;
}

export function buildIndexes(c: ContentBundle): ContentIndexes {
  const dependents = new Map<string, Topic[]>();
  for (const t of c.topics) {
    for (const p of t.prerequisites) {
      const list = dependents.get(p) ?? [];
      list.push(t);
      dependents.set(p, list);
    }
  }
  return {
    topic: new Map(c.topics.map((t) => [t.id, t])),
    track: new Map(c.tracks.map((t) => [t.id, t])),
    phase: new Map(c.phases.map((p) => [p.id, p])),
    project: new Map(c.projects.map((p) => [p.id, p])),
    dependents,
  };
}

export function useIndexes(): ContentIndexes {
  const content = useContent();
  return useMemo(() => buildIndexes(content), [content]);
}
