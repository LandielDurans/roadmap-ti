import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "chanfro", swing: 9 },
  phaseState: { todo: "A fazer", doing: "Em andamento", done: "Concluída" },
};
