import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "chanfro", swing: 13 },
  phaseState: { todo: "Em obra", doing: "Em teste", done: "Em operação" },
  layers: [
    {
      title: "Assentar o trilho",
      text: "A primeira fatia inteira, o contrato entre as pontas e o banco que a tela pede.",
      from: 0,
      to: 2,
    },
    {
      title: "Fazer o bonde andar",
      text: "O produto funcionando: ler, gravar e saber quem está pedindo.",
      from: 3,
      to: 5,
    },
    {
      title: "Levar carga e gente",
      text: "Tela em dia, arquivos, serviços de fora e os testes que seguram tudo isso.",
      from: 6,
      to: 8,
    },
    {
      title: "Cuidar da linha",
      text: "Publicar, observar, trocar peças com o produto em uso e manter a rotina.",
      from: 9,
      to: 12,
    },
  ],
};
