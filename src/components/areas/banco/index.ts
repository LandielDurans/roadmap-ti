import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "curva", swing: 13 },
  phaseState: { todo: "Dormente", doing: "Brotando", done: "Guardada" },
  layers: [
    {
      title: "Primeiras sementes",
      text: "Guardar sem repetir, perguntar com confiança, desenhar as tabelas e resolver em SQL.",
      from: 0,
      to: 3,
    },
    {
      title: "Debaixo da terra",
      text: "O que o banco faz entre o comando e o disco, por que fica lento e como aguenta muita gente.",
      from: 4,
      to: 6,
    },
    {
      title: "Cuidar da casa",
      text: "Vigiar, atravessar o dia ruim, voltar de uma cópia e manter mais de um servidor.",
      from: 7,
      to: 9,
    },
    {
      title: "Mudar e proteger",
      text: "Alterar com o sistema no ar e guardar o dado de quem erra e de quem ataca.",
      from: 10,
      to: 11,
    },
    {
      title: "Outras terras",
      text: "Escolher outro modelo só com motivo e mostrar o que você sabe fazer.",
      from: 12,
      to: 13,
    },
  ],
};
