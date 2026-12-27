// Vocabulário comum dos desenhos de aula (LessonArt): quadro de 640 por 480.
import type { ReactNode } from "react";

export const ART_W = 640;
export const ART_H = 480;

interface LessonScene {
  /** O que não é etapa (chip, grade, núcleo). */
  back?: ReactNode;
  /** Uma peça por etapa, na ordem. */
  pieces: ReactNode[];
  front?: ReactNode;
}
/** `n` etapas e um gerador de 0 a 1 que repete a mesma sequência para o mesmo tópico. */
export type LessonDraw = (n: number, r: () => number) => LessonScene;

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Uma casa decimal: o desenho não precisa de mais, e o HTML fica menor. */
export const round1 = (v: number) => Math.round(v * 10) / 10;
