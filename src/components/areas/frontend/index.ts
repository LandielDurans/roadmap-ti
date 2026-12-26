import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "reta", swing: 0 },
  phaseState: { todo: "rascunho", doing: "em edição", done: "publicado" },
};
