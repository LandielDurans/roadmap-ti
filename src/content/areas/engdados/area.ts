import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "engdados",
  order: 10,
  label: "Engenharia de dados",
  short: "Eng. de dados",
  icon: "layers",
  headline: "Engenharia de dados: do dado bruto à plataforma confiável no prazo",
  tagline:
    "Python e SQL analítico, formatos colunares, ingestão, modelagem dimensional, Lakehouse, orquestração, streaming, qualidade, governança e custo.",
  summary:
    "O dado nasce espalhado em bancos transacionais, arquivos de parceiros, APIs e sensores. Aqui você projeta e opera a colônia inteira que traz, limpa, modela, valida e entrega esse dado no prazo — da primeira leitura em fluxo ao Lakehouse particionado com linhagem e alerta.",
  destination: "Do zero a projetar e operar plataformas de dados",
  tabs: {
    inicio: {
      label: "Câmara de entrada (início)",
      short: "Início",
      icon: "house",
      title: "Câmara de entrada",
      intro: "",
    },
    roadmap: {
      label: "Galerias (roadmap)",
      short: "Galerias",
      icon: "map",
      title: "Galerias",
      intro:
        "Das primeiras leituras em fluxo à plataforma em produção: primeiro os fundamentos de formato, Python e SQL analítico, depois ingestão, modelagem, Lakehouse, orquestração, streaming, qualidade e governança. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Túneis (trilhas)",
      short: "Túneis",
      icon: "route",
      title: "Túneis",
      intro:
        "Cada túnel cruza as galerias em volta de um ofício: ingestão, armazenamento, modelagem, orquestração, streaming ou qualidade. Siga um fio só e veja como cada tópico prepara o próximo.",
    },
    projetos: {
      label: "Câmaras (projetos)",
      short: "Câmaras",
      icon: "layers",
      title: "Câmaras",
      intro:
        "Dez entregas progressivas construídas sobre a cooperativa fictícia Rota Verde Fluvial, todas rodando na sua máquina sem dado pessoal nem conta paga obrigatória — cada uma fechada com prova verificável.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Quem constrói e mantém plataformas de dados: cargos da porta de entrada à arquitetura, o que estudar e provar em cada nível, cursos abertos conferidos na fonte oficial e perguntas de entrevista focadas em decisão e armadilhas.",
    },
    glossario: {
      label: "Sinais de trilha (glossário)",
      short: "Sinais",
      icon: "book",
      title: "Sinais de trilha",
      intro:
        "Os termos que a equipe usa no desenho de pipelines e no plantão, explicados pelo papel concreto que cumprem numa plataforma de dados. Cada verbete aponta para os tópicos em que é estudado.",
    },
    plano: {
      label: "Turnos da semana (plano de estudo)",
      short: "Turnos",
      icon: "calendar",
      title: "Turnos da semana",
      intro:
        "Constância sustenta a colônia. O plano respeita os pré-requisitos entre galerias, reserva tempo para revisão espaçada e fecha cada etapa com um projeto prático. Tópicos já concluídos saem da fila.",
    },
  },
  labels: { setup: "O que preparar na colônia", timeline: "Galerias da colônia" },
};
