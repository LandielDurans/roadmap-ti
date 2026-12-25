import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "linux",
  order: 5,
  label: "Linux: do zero a administrar servidores",
  short: "Linux",
  icon: "terminalBox",
  headline: "Linux: do primeiro comando ao servidor em produção",
  tagline: "Terminal, permissões, systemd, redes, segurança, recuperação e automação com Ansible.",
  summary:
    "Instalar, configurar, automatizar, proteger, investigar e recuperar servidores Linux de verdade, primeiro à mão e depois como código.",
  destination: "Do zero a administrar e automatizar servidores",
  tabs: {
    inicio: {
      label: "Abrigo (início)",
      short: "Abrigo",
      icon: "tent",
      title: "Abrigo",
      intro: "",
    },
    roadmap: {
      label: "Travessia (roadmap)",
      short: "Travessia",
      icon: "mountain",
      title: "Travessia",
      intro:
        "Onze etapas, do primeiro comando ao servidor que se refaz sozinho. Cada uma sustenta o peso da próxima. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Rotas (trilhas)",
      short: "Rotas",
      icon: "compass",
      title: "Rotas",
      intro:
        "Cada rota cruza as etapas por um assunto só: redes, discos, segurança, automação. Os tópicos aparecem na ordem em que um prepara o outro.",
    },
    projetos: {
      label: "Expedições (projetos)",
      short: "Expedições",
      icon: "footprints",
      title: "Expedições",
      intro:
        "Do laboratório com duas distribuições a um parque inteiro refeito com um comando. Tudo roda em máquina virtual e termina com prova de que funciona.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Do suporte à engenharia de confiabilidade: cargos, o que estudar e mostrar para cada um, cursos, certificações e perguntas de entrevista com resposta comentada.",
    },
    glossario: {
      label: "Caderno de campo (glossário)",
      short: "Caderno",
      icon: "book",
      title: "Caderno de campo",
      intro:
        "Os termos que aparecem no terminal, no log e na documentação, em português claro, cada um ligado aos tópicos onde é estudado.",
    },
    plano: {
      label: "Ritmo de marcha (plano de estudo)",
      short: "Marcha",
      icon: "calendar",
      title: "Ritmo de marcha",
      intro:
        "Marcha constante chega mais longe que corrida. O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada etapa com uma expedição. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Laboratório mínimo", timeline: "Etapas da travessia" },
};
