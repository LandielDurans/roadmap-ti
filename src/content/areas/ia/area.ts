import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "ia",
  order: 3,
  label: "IA na prática: Claude, RAG & GraphRAG",
  short: "IA & Claude",
  icon: "brain",
  headline: "IA na prática: Claude, RAG & GraphRAG",
  tagline:
    "Usar, construir e entender por dentro: Claude, skills, RAG, GraphRAG, agentes, MCP e modelos do zero.",
  summary:
    "Três camadas: usar IA com precisão e pouco gasto, construir aplicações com RAG, grafos, agentes e evals, e entender como um modelo é treinado, comprimido e servido.",
  destination: "Do primeiro prompt ao modelo treinado do zero",
  tabs: {
    inicio: {
      label: "Núcleo (início)",
      short: "Núcleo",
      icon: "brain",
      title: "Núcleo",
      intro: "",
    },
    roadmap: {
      label: "Mapa de conhecimento",
      short: "Mapa",
      icon: "graph",
      title: "Mapa de conhecimento",
      intro:
        "Fases 0 a 3: usar com precisão. Fases 4 a 10: construir e operar aplicações. Fases 11 a 13: especialização em modelos por dentro. Filtre por trilha, prioridade e status; cada tópico abre um painel com subtópicos marcáveis, recursos, prompt pronto, mini-desafio e autoavaliação.",
    },
    trilhas: {
      label: "Conexões (trilhas)",
      short: "Conexões",
      icon: "route",
      title: "Conexões",
      intro:
        "As trilhas ligam tópicos do mesmo assunto em fases diferentes: siga só Claude, só RAG ou só GraphRAG. Os tópicos aparecem na ordem dos pré-requisitos.",
    },
    projetos: {
      label: "Experimentos (projetos)",
      short: "Projetos",
      icon: "flask",
      title: "Experimentos",
      intro:
        "De uma biblioteca de prompts testados a um assistente em produção. Todo experimento termina com medida, não só com demonstração.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Cargos que usam IA no trabalho, o que estudar e mostrar para cada um, checklist de portfólio e perguntas de entrevista sobre LLMs, RAG, grafos, agentes e avaliação.",
    },
    glossario: {
      label: "Vocabulário (glossário)",
      short: "Termos",
      icon: "book",
      title: "Vocabulário",
      intro:
        "Os termos de IA traduzidos para português claro, cada um ligado aos tópicos onde é estudado.",
    },
    plano: {
      label: "Treino (plano de estudo)",
      short: "Treino",
      icon: "calendar",
      title: "Plano de treino",
      intro:
        "Cada semana é uma época de treino: o plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada fase com um experimento. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Ambiente mínimo", timeline: "Camadas do aprendizado" },
};
