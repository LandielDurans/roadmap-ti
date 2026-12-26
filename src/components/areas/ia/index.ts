import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "curva", swing: 11 },
  phaseState: { todo: "Inativa", doing: "Ativando", done: "Ativa" },
  layers: [
    {
      title: "Usar",
      text: "Pedir com precisão, conferir a resposta e gastar pouco.",
      from: 0,
      to: 3,
    },
    {
      title: "Construir",
      text: "Aplicações com API, busca, RAG, grafos, agentes e avaliação.",
      from: 4,
      to: 10,
    },
    {
      title: "Modelos por dentro",
      text: "Especialização: treinar, comprimir e servir um modelo. Fica fora do escopo essencial do plano.",
      from: 11,
      to: 13,
    },
  ],
};
