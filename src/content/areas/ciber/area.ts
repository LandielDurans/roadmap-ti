import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "ciber",
  order: 4,
  label: "Cibersegurança: do zero ao nível de Estado",
  short: "Ciber",
  icon: "shield",
  headline: "Cibersegurança: do zero ao nível de Estado",
  tagline: "Defesa, hacking ético, red team, malware, APTs e defesa cibernética nacional.",
  summary:
    "De recruta a especialista capaz de entender, emular em laboratório e deter adversários do porte de um Estado, sempre com escopo e autorização.",
  destination: "Do zero ao nível de defesa nacional",
  tabs: {
    inicio: {
      label: "Centro de operações (início)",
      short: "Base",
      icon: "radar",
      title: "Centro de operações",
      intro: "",
    },
    roadmap: {
      label: "Níveis de acesso",
      short: "Níveis",
      icon: "stairs",
      title: "Níveis de acesso",
      intro:
        "Do nível 0 ao 10, cada etapa libera a próxima. Filtre por trilha, prioridade e status; cada tópico abre um painel com subtópicos marcáveis, recursos, prompt de IA, desafio de laboratório e autoavaliação.",
    },
    trilhas: {
      label: "Especialidades (trilhas)",
      short: "Frentes",
      icon: "crosshair",
      title: "Especialidades",
      intro:
        "Defesa, ofensiva autorizada, web, binários, inteligência: as trilhas cortam os níveis por frente de atuação, na ordem dos pré-requisitos.",
    },
    projetos: {
      label: "Missões (projetos)",
      short: "Missões",
      icon: "flag",
      title: "Missões",
      intro:
        "Do laboratório isolado ao exercício de crise. Toda missão roda em ambiente seu ou de treino e termina com relatório.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Do SOC à defesa nacional: cargos, o que estudar e mostrar para cada um, checklist de portfólio e perguntas de entrevista com resposta comentada.",
    },
    glossario: {
      label: "Dossiê de termos (glossário)",
      short: "Dossiê",
      icon: "book",
      title: "Dossiê de termos",
      intro:
        "Siglas e jargões de defesa e ataque em português claro, cada um ligado aos tópicos onde é estudado.",
    },
    plano: {
      label: "Plano de operação (estudo)",
      short: "Operação",
      icon: "calendar",
      title: "Plano de operação",
      intro:
        "O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada nível com uma missão. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Laboratório seguro", timeline: "Níveis de acesso" },
  notice: {
    title: "Só com autorização",
    text: "Pratique apenas em ambiente seu, em plataforma de treino ou com autorização por escrito. No Brasil, invadir dispositivo alheio é crime (art. 154-A do Código Penal), mesmo sem causar dano.",
  },
};
