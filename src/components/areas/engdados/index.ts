import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "chanfro", swing: 7 },
  phaseState: { todo: "Por abrir", doing: "Escavando", done: "Escorada" },
  layers: [
    {
      title: "-1m · Nível 1 — Captação e base",
      text: "Primeiros passos na engenharia de dados, Python e SQL para pipelines confiáveis e formatos colunares.",
      from: 0,
      to: 2,
    },
    {
      title: "-4m · Nível 2 — Ingestão e modelagem",
      text: "Cargas incrementais, CDC, modelagem dimensional e transformação modular com dbt.",
      from: 3,
      to: 5,
    },
    {
      title: "-8m · Nível 3 — Escala e fluxo",
      text: "Orquestração de DAGs e ativos, Lakehouse e Data Warehouses, Spark distribuído e streaming em tempo real.",
      from: 6,
      to: 9,
    },
    {
      title: "-12m · Nível 4 — Guarda e destino",
      text: "Qualidade, linhagem, governança, LGPD, FinOps, dados para IA e carreira na área.",
      from: 10,
      to: 12,
    },
  ],
};
