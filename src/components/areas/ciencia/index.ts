import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "curva", swing: 8 },
  phaseState: { todo: "No horizonte", doing: "Em observação", done: "Catalogada" },
  layers: [
    {
      title: "0h · Horizonte — Fundamentos e cálculo",
      text: "Formulação de problemas preditivos, Python científico, probabilidade, vetores, cálculo e visualização diagnóstica.",
      from: 0,
      to: 2,
    },
    {
      title: "6h · Ascensão — Inferência, features e modelos",
      text: "Estatística inferencial, preparação sem vazamento, aprendizado supervisionado, calibração e interpretabilidade.",
      from: 3,
      to: 6,
    },
    {
      title: "12h · Zênite — Padrões, séries e redes",
      text: "Aprendizado não supervisionado, recomendação, séries temporais e deep learning sob medida em PyTorch.",
      from: 7,
      to: 9,
    },
    {
      title: "18h · Catálogo — Causalidade, MLOps e sistemas",
      text: "Experimentação A/B, inferência causal, MLOps preditivo, desenho de sistemas de ML e carreira.",
      from: 10,
      to: 12,
    },
  ],
};
