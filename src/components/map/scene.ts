// O que uma área precisa desenhar para ter um mapa próprio. A cena de cada uma fica em `src/components/areas/<id>/Scene.tsx`.
import type { ReactNode } from "react";
import type { TopicStatus } from "@/domain/state";
import type { Geometry, Pt, SceneLayout } from "./geometry";

export interface SceneProps {
  geo: Geometry;
  states: readonly TopicStatus[];
  /** Estação em que a pessoa está. */
  current: number;
  /** Todas as fases concluídas. */
  finished: boolean;
}

export interface StationProps {
  index: number;
  /** Camada da estação (0 nas áreas sem camadas). */
  group: number;
  state: TopicStatus;
  /** A pessoa está nesta estação. */
  here: boolean;
}

export interface Scene {
  layout: SceneLayout;
  /** Fundo e rota, num SVG do tamanho do mapa. Os `id` de gradiente levam o prefixo da área. */
  Backdrop: (p: SceneProps) => ReactNode;
  /** Desenho de uma estação, em viewBox -60 -60 120 120. Estado sempre pela forma, não só pela cor. */
  Station: (p: StationProps) => ReactNode;
  /** Centro e tamanho do personagem. */
  companion: (p: SceneProps) => Pt & { size: number };
  /** O que percorre a rota já feita. */
  Runner?: () => ReactNode;
  /** Pixels por segundo do que percorre a rota. */
  speed?: number;
}

/** Trecho já percorrido: a rota acende até onde a pessoa está. */
export const walked = (link: number, p: Pick<SceneProps, "current" | "finished">) =>
  p.finished || link < p.current;
