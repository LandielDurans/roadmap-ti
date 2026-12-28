import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "degrau", swing: 7 },
  phaseState: { todo: "No novelo", doing: "No tear", done: "Arrematada" },
  layers: [
    {
      title: "Primeiros fios",
      text: "Sair da dúvida com uma pergunta clara, somar numa planilha sem susto e perguntar em SQL.",
      from: 0,
      to: 2,
    },
    {
      title: "Limpar e mostrar",
      text: "Consertar o dado sem apagar o que veio, resumir com honestidade e pôr na tela o que ajuda a decidir.",
      from: 3,
      to: 6,
    },
    {
      title: "Tear maior",
      text: "Repetir a conta por código, dizer a folga do número, acompanhar um produto e testar uma ideia.",
      from: 7,
      to: 10,
    },
    {
      title: "Gente",
      text: "Falar com quem decide, proteger quem está no dado e mostrar o seu trabalho.",
      from: 11,
      to: 13,
    },
  ],
};
