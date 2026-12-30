import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "ciencia",
  order: 11,
  label: "IA e ciência de dados",
  short: "Ciência de dados",
  icon: "compass",
  headline: "IA e ciência de dados: do dado ruidoso ao modelo calibrado em produção",
  tagline:
    "Python científico, probabilidade, estatística inferencial, validação sem vazamento, ML tabular, séries temporais, PyTorch, causalidade e MLOps.",
  summary:
    "Medir o mundo real sempre envolve ruído, variáveis escondidas e incerteza. Aqui você constrói o raciocínio matemático, estatístico e de engenharia para formular problemas, evitar vazamento de dados, treinar e calibrar modelos preditivos, estimar efeitos causais e manter modelos confiáveis em produção.",
  destination: "Do zero a modelar, validar e operar sistemas preditivos",
  tabs: {
    inicio: {
      label: "Cúpula (início)",
      short: "Início",
      icon: "house",
      title: "Cúpula",
      intro: "",
    },
    roadmap: {
      label: "Cartas celestes (roadmap)",
      short: "Cartas",
      icon: "map",
      title: "Cartas celestes",
      intro:
        "Da formulação do problema e linha de base em Python puro aos modelos em produção: primeiro probabilidade, álgebra, SQL de treino e estatística, depois validação rigorosa, ML supervisionado, calibração, séries temporais, deep learning em PyTorch, inferência causal e MLOps. Filtre por constelação, prioridade e status para escolher o próximo tópico.",
    },
    trilhas: {
      label: "Constelações (trilhas)",
      short: "Constelações",
      icon: "route",
      title: "Constelações",
      intro:
        "Cada constelação atravessa as cartas em torno de uma competência: matemática, estatística, engenharia de features, aprendizado supervisionado, séries temporais, deep learning, causalidade ou MLOps. Siga uma trilha contínua e veja como cada tópico prepara o seguinte.",
    },
    projetos: {
      label: "Campanhas (projetos)",
      short: "Campanhas",
      icon: "projects",
      title: "Campanhas",
      intro:
        "Entregas progressivas construídas sobre a Rede Serra Clara, uma rede fictícia de estações agroclimáticas e pomares de altitude sem dados pessoais. Cada campanha roda localmente e termina com uma prova verificável de funcionamento e de erro medido.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Especializações da área de ciência de dados, cargos da porta de entrada ao nível staff, livros e cursos abertos conferidos na fonte oficial e perguntas de entrevista focadas em decisão técnica e armadilhas práticas.",
    },
    glossario: {
      label: "Efemérides (glossário)",
      short: "Efemérides",
      icon: "book",
      title: "Efemérides",
      intro:
        "Os termos de estatística, aprendizado de máquina, inferência causal e MLOps explicados pelo papel concreto que desempenham na modelagem. Cada verbete aponta para os tópicos onde o conceito é aprofundado.",
    },
    plano: {
      label: "Vigílias da semana (plano de estudo)",
      short: "Vigílias",
      icon: "calendar",
      title: "Vigílias da semana",
      intro:
        "Observação constante supera maratonas isoladas. O plano respeita os pré-requisitos entre cartas, reserva tempo para revisão espaçada e fecha cada etapa com uma campanha prática. Tópicos já concluídos saem da fila.",
    },
  },
  labels: { setup: "O que preparar no observatório", timeline: "Cartas do observatório" },
};
