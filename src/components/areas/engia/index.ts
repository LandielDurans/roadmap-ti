import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "chanfro", swing: 5 },
  phaseState: { todo: "No escuro", doing: "Em ensaio", done: "Em cartaz" },
  layers: [
    {
      title: "Leitura de mesa",
      text: "Antes do cenário: entender a peça, ter as ferramentas e escrever o que conta como bom.",
      from: 0,
      to: 2,
    },
    {
      title: "Construção do cenário",
      text: "O que cerca o modelo: contrato, serviço e o que fazer com falha, demora e custo.",
      from: 3,
      to: 5,
    },
    {
      title: "Ensaio técnico",
      text: "Passar tudo antes da plateia: avaliação, busca, agentes, observação e proteção.",
      from: 6,
      to: 10,
    },
    {
      title: "Temporada",
      text: "O sistema no ar por meses: modelo próprio, publicação, incidente e trabalho com pessoas.",
      from: 11,
      to: 13,
    },
  ],
};
