import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "degrau", swing: 5 },
  phaseState: { todo: "A postar", doing: "Em trânsito", done: "Entregue" },
  layers: [
    {
      title: "Escrever a carta",
      text: "O pedido em si: o que dizer, com que critério, com que exemplo e em quantas etapas.",
      from: 0,
      to: 3,
    },
    {
      title: "Fechar o envelope",
      text: "O que vai junto do pedido: documento, busca, conversa anterior, imagem e áudio.",
      from: 4,
      to: 7,
    },
    {
      title: "Conferir a resposta",
      text: "Ler o que voltou: a língua e as pessoas, o teste com casos e a conferência com Python.",
      from: 8,
      to: 10,
    },
    {
      title: "Cuidar do posto",
      text: "O trabalho que continua: agentes, conteúdo que chega de fora e prompts mantidos em equipe.",
      from: 11,
      to: 12,
    },
  ],
};
