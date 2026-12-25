import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "frontend",
  order: 2,
  label: "Front-end com IA",
  short: "Front-end",
  icon: "palette",
  headline: "Front-end & IA: telas com intenção",
  tagline: "Criar telas excelentes com e para IA: design, código, crítica e processo criativo.",
  summary:
    "Do primeiro rascunho a uma interface publicada: pensamento crítico e criativo, design, HTML, CSS, TypeScript, React e IA como parceira de criação, com acessibilidade e desempenho medidos.",
  destination: "Do olhar crítico a interfaces com IA em produção",
  tabs: {
    inicio: {
      label: "Ateliê (início)",
      short: "Ateliê",
      icon: "palette",
      title: "Ateliê",
      intro: "",
    },
    roadmap: {
      label: "Storyboard (roadmap)",
      short: "Storyboard",
      icon: "frame",
      title: "Storyboard",
      intro:
        "Cada fase é um quadro da história: olhar, estrutura, design, código, IA e publicação. Filtre por trilha, prioridade e status; cada tópico abre um painel com subtópicos marcáveis, recursos, prompt pronto, mini-desafio e autoavaliação.",
    },
    trilhas: {
      label: "Camadas (trilhas)",
      short: "Camadas",
      icon: "layers",
      title: "Camadas",
      intro:
        "Como num arquivo de design, cada trilha é uma camada: siga só CSS, só React, só IA na interface ou só pensamento crítico e criativo. Os tópicos aparecem na ordem dos pré-requisitos.",
    },
    projetos: {
      label: "Telas (projetos)",
      short: "Telas",
      icon: "window",
      title: "Telas para construir",
      intro:
        "De dez direções no papel a uma história visual publicada. Todo projeto pede uma decisão defendida, não só uma tela bonita.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Cargos de interface, o que estudar e mostrar para cada um, checklist de portfólio, cursos recomendados e perguntas de entrevista sobre HTML, CSS, React, design, acessibilidade e IA.",
    },
    glossario: {
      label: "Paleta de termos (glossário)",
      short: "Termos",
      icon: "book",
      title: "Paleta de termos",
      intro:
        "Os termos de front-end, design e IA na interface em português claro, cada um ligado aos tópicos onde é estudado.",
    },
    plano: {
      label: "Grade da semana (plano de estudo)",
      short: "Grade",
      icon: "calendar",
      title: "Grade da semana",
      intro:
        "Monte sua grade: o plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada fase com uma tela pronta. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Ambiente mínimo", timeline: "Quadros da jornada" },
};
