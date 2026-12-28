import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "fullstack",
  order: 7,
  label: "Engenharia de IA",
  short: "Eng. de IA",
  icon: "sliders",
  headline: "Engenharia de IA: da demonstração ao sistema que aguenta a temporada",
  tagline:
    "Python e SQL, critério de qualidade, contrato, falha e custo, avaliação, agentes, segurança e operação.",
  summary:
    "O modelo é o ator: improvisa, varia a cada noite e às vezes esquece a fala. Aqui você monta e opera tudo que fica atrás dele, do critério que reprova uma versão ao incidente contido em minutos, com a falha provocada antes de a plateia chegar.",
  destination: "Do zero a manter no ar um sistema com modelo",
  tabs: {
    inicio: {
      label: "Coxia (início)",
      short: "Coxia",
      icon: "house",
      title: "Coxia",
      intro: "",
    },
    roadmap: {
      label: "Montagem (roadmap)",
      short: "Montagem",
      icon: "layers",
      title: "Montagem",
      intro:
        "Da leitura de mesa à temporada: primeiro o que conta como bom, depois o serviço, a prova e a operação. Quem nunca programou segue a ordem; quem já programa pode ir direto ao que travar. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Equipes (trilhas)",
      short: "Equipes",
      icon: "people",
      title: "Equipes",
      intro:
        "Luz, som, cenário e porta corta-fogo: cada equipe cuida de um assunto do primeiro ao último ato. Siga uma só, como avaliação ou agentes, e veja os tópicos na ordem em que um prepara o outro.",
    },
    projetos: {
      label: "Estreias (projetos)",
      short: "Estreias",
      icon: "presentation",
      title: "Estreias",
      intro:
        "De um painel que lê as suas chamadas a um sistema mantido no ar por quatro semanas. Quase todos rodam com modelo simulado e dado inventado, sem chave de ninguém, e todos terminam com prova: um número, uma queda provocada, um conserto.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Quem trabalha atrás do palco: cargos da porta de entrada à arquitetura, o que estudar e mostrar em cada um, cursos conferidos na página oficial e perguntas de entrevista que cobram decisão, não definição.",
    },
    glossario: {
      label: "Libreto (glossário)",
      short: "Libreto",
      icon: "book",
      title: "Libreto",
      intro:
        "As palavras que a equipe usa no ensaio e no plantão, explicadas pelo que fazem dentro de um sistema com modelo. Cada termo leva aos tópicos em que é estudado.",
    },
    plano: {
      label: "Ensaios (plano de estudo)",
      short: "Ensaios",
      icon: "calendar",
      title: "Ensaios",
      intro:
        "Ensaio curto e repetido segura a estreia. O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada ato com um projeto. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "O que levar para o ensaio", timeline: "Atos da montagem" },
};
