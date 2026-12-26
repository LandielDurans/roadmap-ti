"use client";
// Do conteúdo e do progresso para o que o mapa mostra.
import { useMemo } from "react";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import {
  lastActiveTopic,
  type Progress,
  percent,
  phaseProgress,
  topicStatus,
} from "@/application/progress/selectors";
import { groupByLayer, phaseLayer } from "@/components/area/identity";
import { useVisual } from "@/components/area/VisualProvider";
import { PRIORITY_LABEL } from "@/components/ui/Chips";
import type { ContentBundle, Topic } from "@/domain/content";
import type { AppStateV2, TopicStatus } from "@/domain/state";
import type { MapGroup } from "./RoadMap";

export function phaseState(p: Progress): TopicStatus {
  if (p.topics > 0 && p.done === p.topics) return "done";
  return p.completion > 0 || p.doing > 0 || p.done > 0 ? "doing" : "todo";
}

/**
 * Onde a pessoa está: a fase do último tópico em que ela mexeu e não terminou. Sem nenhum, a primeira
 * fase que não está concluída. Quem pula uma fase não fica preso a ela no mapa.
 */
export function currentPhase(
  content: ContentBundle,
  app: AppStateV2,
  states: readonly TopicStatus[],
): number {
  const last = lastActiveTopic(content, app);
  const active = last ? content.phases.findIndex((p) => p.id === last.phase) : -1;
  if (active >= 0) return active;
  return Math.max(
    0,
    states.findIndex((s) => s !== "done"),
  );
}

export interface AreaMap {
  groups: MapGroup[];
  current: number;
  finished: boolean;
}

/** `keep` diz quais tópicos aparecem (filtros); fase sem nenhum fica apagada no mapa. */
export function useAreaMap(keep?: (t: Topic) => boolean): AreaMap {
  const content = useContent();
  const { app } = useProgress();
  const { phaseState: phaseStates, layers } = useVisual();
  return useMemo(() => {
    const { phases, topics } = content;
    const stations = new Map(
      phases.map((p) => {
        const own = topics.filter((t) => t.phase === p.id);
        const prog = phaseProgress(content, app, p.id);
        const state = phaseState(prog);
        const shown = keep ? own.filter(keep) : own;
        return [
          p.id,
          {
            id: p.id,
            order: p.order,
            code: p.code,
            title: p.title,
            short: p.short,
            description: p.description,
            outcomes: p.outcomes,
            state,
            stateLabel: phaseStates[state],
            count: `${prog.done} de ${prog.topics} tópicos`,
            meta: `${prog.totalHours} h de estudo · ${prog.done} de ${prog.topics} tópicos · ${percent(prog.completion)}%`,
            note: phaseLayer(layers, p)?.text ?? null,
            dim: shown.length === 0 && own.length > 0,
            stops: shown.map((t) => ({
              id: t.id,
              title: t.title,
              href: `#topico-${t.id}`,
              state: topicStatus(t.id, app),
              meta: `${t.hours} h · ${PRIORITY_LABEL[t.priority]}`,
            })),
          },
        ] as const;
      }),
    );
    const states = [...stations.values()].map((s) => s.state);
    return {
      groups: groupByLayer(layers, phases).map(({ layer, phases: list }) => ({
        title: layer?.title ?? null,
        stations: list.flatMap((p) => stations.get(p.id) ?? []),
      })),
      current: currentPhase(content, app, states),
      finished: states.length > 0 && states.every((s) => s === "done"),
    };
  }, [content, app, keep, phaseStates, layers]);
}
