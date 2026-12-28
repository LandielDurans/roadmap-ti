import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "banco",
  order: 15,
  label: "Banco de dados",
  short: "Banco de dados",
  icon: "table",
  headline: "Banco de dados: da primeira tabela ao minuto antes do erro",
  tagline:
    "SQL, modelagem, transação, índice, trava, cópia, réplica, mudança sem parar, segurança e outros modelos de dado.",
  summary:
    "Um banco guarda o que não pode sumir e responde depressa quando alguém pergunta. Aqui quem nunca criou uma tabela termina cuidando de um: modela, acha a consulta que pesa, muda sem parar, volta ao minuto antes do erro e prova cada coisa. O banco é o PostgreSQL, com dado inventado e tudo no seu computador.",
  destination: "Da primeira tabela a cuidar de um banco em uso",
  tabs: {
    inicio: {
      label: "Casa de sementes (início)",
      short: "Início",
      icon: "house",
      title: "Casa de sementes",
      intro: "",
    },
    roadmap: {
      label: "Canteiros (roadmap)",
      short: "Canteiros",
      icon: "map",
      title: "Canteiros",
      intro:
        "Catorze canteiros, da primeira tabela à escolha entre modelos diferentes. Quem nunca guardou um dado segue a ordem; quem já escreve consulta pode ir direto ao que travar. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Raízes (trilhas)",
      short: "Raízes",
      icon: "network",
      title: "Raízes",
      intro:
        "Cada raiz liga canteiros distantes por um assunto só, como modelagem, desempenho ou cópia e volta. Escolha uma e veja os tópicos na ordem em que um prepara o outro.",
    },
    projetos: {
      label: "Colheitas (projetos)",
      short: "Colheitas",
      icon: "package",
      title: "Colheitas",
      intro:
        "De um caderno que vira banco a um banco para mostrar em entrevista. Todos rodam no seu computador, com dado inventado, e terminam com prova: a consulta lenta medida antes e depois, a cópia que voltou no minuto certo, a disputa que rodou mil vezes sem furo.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Sete cargos, da porta de entrada à engenharia de confiabilidade, com o que estudar e mostrar em cada um. Junto vão os cursos conferidos na página oficial e perguntas de entrevista que partem de uma situação e cobram decisão.",
    },
    glossario: {
      label: "Etiquetas (glossário)",
      short: "Etiquetas",
      icon: "clipboard",
      title: "Etiquetas",
      intro:
        "As palavras que aparecem na consulta, no plano de execução e na madrugada em que algo parou, explicadas pelo que decidem no trabalho. Cada termo leva aos tópicos em que é estudado.",
    },
    plano: {
      label: "Calendário de plantio (plano de estudo)",
      short: "Plantio",
      icon: "calendar",
      title: "Calendário de plantio",
      intro:
        "Um pouco por semana rende mais do que tudo num sábado só. O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada etapa com um projeto. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Antes do primeiro canteiro", timeline: "Canteiros da casa" },
};
