import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "devops",
  order: 8,
  label: "DevOps",
  short: "DevOps",
  icon: "pipeline",
  headline: "DevOps: levar a mudança até quem usa, e trazê-la de volta quando precisar",
  tagline:
    "Terminal, Python, pipeline, imagem, segredo, infraestrutura em arquivo, Kubernetes, observabilidade, publicação e incidente.",
  summary:
    "Uma mudança de três linhas pode levar cem horas para chegar a quem usa, e quase tudo isso é espera. Aqui você começa publicando à mão um serviço só e termina cuidando de quatro, com volta ensaiada, meta combinada e calma quando algo cai. O caso é uma empresa de balsas inventada, e tudo roda no seu computador.",
  destination: "Do primeiro terminal a vários serviços no ar, com volta ensaiada",
  tabs: {
    inicio: {
      label: "Casa da eclusa (início)",
      short: "Início",
      icon: "house",
      title: "Casa da eclusa",
      intro: "",
    },
    roadmap: {
      label: "Canal (roadmap)",
      short: "Canal",
      icon: "map",
      title: "Canal",
      intro:
        "Catorze etapas, da publicação feita à mão à plataforma que outras equipes usam. Quem nunca abriu um terminal segue a ordem; quem já publica pode ir direto ao que travar. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Afluentes (trilhas)",
      short: "Afluentes",
      icon: "network",
      title: "Afluentes",
      intro:
        "Cada trilha segue um assunto do começo ao fim, como pipeline, segredos ou resposta a incidente. Escolha uma e veja os tópicos na ordem em que um prepara o outro.",
    },
    projetos: {
      label: "Cargas (projetos)",
      short: "Cargas",
      icon: "package",
      title: "Cargas",
      intro:
        "De um script que publica e volta sozinho a uma plataforma em que um serviço novo nasce de um pedido. Todos rodam no seu computador, com dado inventado, e terminam com prova: uma mudança ruim barrada, uma versão que voltou, um ambiente refeito com o relógio ligado.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Sete cargos, da porta de entrada à plataforma, com o que estudar e mostrar em cada um. Junto vão os cursos conferidos na página oficial e perguntas de entrevista que partem de uma situação e cobram decisão.",
    },
    glossario: {
      label: "Livro de bordo (glossário)",
      short: "Bordo",
      icon: "notebook",
      title: "Livro de bordo",
      intro:
        "As palavras que aparecem na publicação, no painel e no plantão, explicadas pelo que decidem no trabalho. Cada termo leva aos tópicos em que é estudado.",
    },
    plano: {
      label: "Turnos (plano de estudo)",
      short: "Turnos",
      icon: "clock",
      title: "Turnos",
      intro:
        "Turno curto e constante rende mais que um fim de semana inteiro. O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada etapa com um projeto. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Antes da primeira eclusa", timeline: "Eclusas do canal" },
};
