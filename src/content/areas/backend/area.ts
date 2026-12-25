import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "backend",
  order: 1,
  label: "Back-end Java & IA",
  short: "Back-end",
  icon: "server",
  headline: "Back-end com Java & IA",
  tagline: "Java, Spring, dados, sistemas distribuídos e IA em produção do lado do servidor.",
  summary:
    "Do primeiro programa em Java ao serviço no ar com observabilidade, eventos e um assistente RAG que cita a fonte.",
  destination: "Do zero a back-end Java com IA em produção",
  tabs: {
    inicio: {
      label: "Console (início)",
      short: "Console",
      icon: "terminal",
      title: "Console",
      intro: "",
    },
    roadmap: {
      label: "Pipeline de estudo",
      short: "Pipeline",
      icon: "pipeline",
      title: "Pipeline de estudo",
      intro:
        "Cada fase é um estágio do pipeline: só avance quando o anterior estiver verde. Filtre por trilha, prioridade e status; cada tópico abre um painel com subtópicos marcáveis, recursos, prompt de IA, mini-desafio e autoavaliação.",
    },
    trilhas: {
      label: "Módulos (trilhas)",
      short: "Módulos",
      icon: "layers",
      title: "Módulos",
      intro:
        "As trilhas cortam as fases por assunto, como os módulos de um sistema bem dividido. Os tópicos aparecem na ordem em que as dependências são resolvidas.",
    },
    projetos: {
      label: "Serviços (projetos)",
      short: "Serviços",
      icon: "container",
      title: "Serviços para o portfólio",
      intro:
        "De uma CLI em Java puro a uma plataforma com agente de IA. Todos rodam na sua máquina com contêineres e têm entregáveis para marcar.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Cargos de back-end, o que estudar e mostrar para cada um, checklist de currículo e portfólio e perguntas de entrevista de Java, Spring, dados, arquitetura e IA.",
    },
    glossario: {
      label: "Documentação (glossário)",
      short: "Docs",
      icon: "book",
      title: "Documentação",
      intro:
        "Os termos do mundo Java, da nuvem e da IA que aparecem no roadmap, cada um ligado aos tópicos onde é estudado.",
    },
    plano: {
      label: "Sprints (plano de estudo)",
      short: "Sprints",
      icon: "calendar",
      title: "Sprints de estudo",
      intro:
        "Cada semana é uma sprint: o plano respeita as dependências, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada fase com um projeto. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Ambiente mínimo", timeline: "Estágios do pipeline" },
};
