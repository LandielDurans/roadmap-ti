import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "degrau", swing: 13 },
  phaseState: { todo: "Vazia", doing: "Enchendo", done: "Aberta" },
  layers: [
    {
      title: "Água baixa",
      text: "Publicar à mão, automatizar com cuidado e fazer a mudança andar em equipe.",
      from: 0,
      to: 2,
    },
    {
      title: "Oficina de carga",
      text: "O pipeline que barra o que está ruim, o pacote feito uma vez e a prova de onde ele veio.",
      from: 3,
      to: 5,
    },
    {
      title: "Obra do canal",
      text: "A infraestrutura descrita em arquivo e o cluster que mantém vários serviços de pé.",
      from: 6,
      to: 8,
    },
    {
      title: "Navegar com movimento",
      text: "Enxergar o que acontece, publicar aos poucos e aguentar o dia ruim.",
      from: 9,
      to: 11,
    },
    {
      title: "Cuidar de quem navega",
      text: "Atender a falha com calma, aprender com ela e servir as outras equipes.",
      from: 12,
      to: 13,
    },
  ],
};
