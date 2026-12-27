// O que uma área precisa declarar para ter cara própria. Publicar o conteúdo sem algum destes itens é
// erro de compilação: os registros em `src/components/areas/` são tipados por `AreaRegistry`.
import type { ReactNode } from "react";
import type { LessonDraw } from "@/components/lesson/draw";
import type { RailShape } from "@/components/lesson/trailPath";
import type { Scene } from "@/components/map/scene";
import type { PublishedArea } from "@/content/areas/loaders";
import type { AreaId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";

/** Uma entrada por área; `null` só enquanto a vaga está reservada. */
export type AreaRegistry<T> = { readonly [K in AreaId]: K extends PublishedArea ? T : T | null };

type Hex = `#${string}`;

/** Cores cheias: o teste de contraste mede cada uma, então vão em hexadecimal de 6 dígitos. */
type SolidToken =
  | "--color-bg"
  | "--color-bg-2"
  | "--color-surface"
  | "--color-surface-2"
  | "--color-surface-3"
  | "--color-text"
  | "--color-text-muted"
  | "--color-text-subtle"
  | "--color-primary"
  | "--color-primary-strong"
  | "--color-primary-text"
  | "--primary-hover"
  | "--focus-ring"
  | "--code-text"
  | "--ring-1"
  | "--ring-2"
  | "--ring-3";
type ShapeToken =
  | "--color-line"
  | "--color-line-strong"
  | "--radius-sm"
  | "--radius-md"
  | "--radius-lg"
  | "--radius-xl"
  | "--radius-2xl"
  | "--radius-pill"
  | "--selection"
  | "--code-bg"
  | "--code-line"
  | "--nav-bg"
  | "--nav-active"
  | "--gradient-brand"
  | "--gradient-iridescent"
  | "--glow-mesh"
  | "--card-glow";
/** Tema completo da área. As variáveis que só ela usa ficam no `theme.css` dela. */
export type AreaTheme = Readonly<Record<SolidToken, Hex> & Record<ShapeToken, string>>;

export type CompanionMood = "parado" | "andando" | "comemora";
/** Personagem, em viewBox 0 0 64 64. Aparece em 28 px no trilho da aula e em 56 px na escolha. */
export type CompanionDraw = (p: { mood: CompanionMood }) => ReactNode;

/** Grupo de fases seguidas, da `from` à `to` (pela ordem da fase). */
export interface PhaseLayer {
  title: string;
  text: string;
  from: number;
  to: number;
}

/** Desenhos e palavras que só aparecem dentro da área: descem junto com o conteúdo dela. */
export interface AreaVisual {
  /** Ilustração da página inicial. Uma por página: os ids dos gradientes são fixos. */
  Hero: (p: { className?: string }) => ReactNode;
  /** Mapa de fases. */
  scene: Scene;
  /** Desenho que abre cada aula e acende a cada etapa. */
  lessonArt: LessonDraw;
  /** Por onde o trilho lateral da aula caminha. */
  rail: RailShape;
  /** Estado de uma fase no mapa, nas palavras da área. */
  phaseState: Readonly<Record<TopicStatus, string>>;
  /** Só para áreas que dividem as fases em camadas. */
  layers?: readonly PhaseLayer[];
}
