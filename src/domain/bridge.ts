// Pontes entre áreas: do tópico aberto para tópicos de outros roadmaps. O destino vem do índice do
// site, então a outra área não precisa ter sido baixada.
import type { Area, AreaBridge } from "./content";
import type { TopicId } from "./ids";
import type { SiteIndex, TopicIndex } from "./site-index";

export interface BridgeTarget extends Pick<AreaBridge, "kind" | "why"> {
  area: Area;
  topic: TopicIndex;
}

/** Pontes que saem do tópico. Destino que não está no site (área reservada) não aparece. */
export function bridgesFrom(
  topicId: TopicId,
  bridges: readonly AreaBridge[],
  site: Pick<SiteIndex, "areas">,
): BridgeTarget[] {
  return bridges
    .filter((b) => b.from === topicId)
    .flatMap(({ to, kind, why }) => {
      for (const { area, topics } of site.areas) {
        const topic = topics.find((t) => t.id === to);
        if (topic) return [{ area, topic, kind, why }];
      }
      return [];
    });
}
