import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "hardware",
  order: 0,
  label: "Hardware, Embarcados & Edge AI",
  short: "Hardware",
  icon: "microchip",
  headline: "Hardware, Sistemas Embarcados & IA",
  tagline: "Eletrônica, firmware, Embedded Linux e IA rodando no próprio dispositivo.",
  summary:
    "Do zero ao primeiro emprego em firmware, eletrônica e IA na borda, com simulador para quem ainda não tem placa.",
  destination: "Do zero ao primeiro emprego em firmware",
  tabs: {
    inicio: {
      label: "Bancada (início)",
      short: "Bancada",
      icon: "house",
      title: "Bancada",
      intro: "",
    },
    roadmap: {
      label: "Roadmap",
      short: "Roadmap",
      icon: "map",
      title: "Roadmap",
      intro:
        "Siga as fases na ordem ou filtre por trilha, prioridade e status. Cada tópico abre um painel com subtópicos marcáveis, recursos, prompt de IA, mini-desafio e autoavaliação.",
    },
    trilhas: {
      label: "Trilhas",
      short: "Trilhas",
      icon: "route",
      title: "Trilhas",
      intro:
        "As trilhas cortam as fases por assunto, como as trilhas de cobre cortam a placa. Os tópicos aparecem na ordem em que os pré-requisitos são cumpridos.",
    },
    projetos: {
      label: "Projetos de bancada",
      short: "Projetos",
      icon: "projects",
      title: "Projetos",
      intro:
        "Do primeiro firmware ao projeto de contratação. Todos têm um caminho sem hardware (simulador) e uma lista de entregáveis para marcar.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Cargos de entrada na área, o que estudar e mostrar para cada um, checklist de currículo e portfólio e perguntas de entrevista com resposta comentada.",
    },
    glossario: {
      label: "Glossário",
      short: "Glossário",
      icon: "book",
      title: "Glossário",
      intro:
        "Siglas e conceitos que aparecem no roadmap, cada um ligado aos tópicos onde é estudado.",
    },
    plano: {
      label: "Plano de estudo",
      short: "Plano",
      icon: "calendar",
      title: "Plano de estudo",
      intro:
        "O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e marca o fim de cada fase com projetos sugeridos. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Sem hardware", timeline: "Linha do tempo das fases" },
};
