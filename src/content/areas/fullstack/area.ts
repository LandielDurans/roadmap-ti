import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "fullstack",
  order: 7,
  label: "Full Stack",
  short: "Full Stack",
  icon: "cable",
  headline: "Full Stack: da tela ao banco, com a mesma equipe cuidando da linha inteira",
  tagline:
    "Contrato, banco, tela, contas, tempo real, integrações, testes, publicação e manutenção de um produto pequeno.",
  summary:
    "No alto da ladeira fica a tela; embaixo, o banco. O pedido desce num carro e a resposta sobe no outro, presos ao mesmo cabo. Aqui você começa sem saber programar e termina com um produto pequeno no ar, com contas, testes, cópia restaurada e gente usando. O assunto é a costura: o que se perde, se repete ou se cruza entre uma ponta e a outra.",
  destination: "Do primeiro formulário a um produto pequeno em uso",
  tabs: {
    inicio: {
      label: "Estação de cima (início)",
      short: "Início",
      icon: "house",
      title: "Estação de cima",
      intro: "",
    },
    roadmap: {
      label: "Linha (roadmap)",
      short: "Linha",
      icon: "route",
      title: "Linha",
      intro:
        "Da primeira fatia sem framework à rotina de quem mantém o produto. Quem nunca programou segue a ordem; quem já domina uma ponta pode descer direto na outra. Dá para parar no fim da parada 0, da 5 ou da 9 com algo inteiro na mão. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Cabos (trilhas)",
      short: "Cabos",
      icon: "cable",
      title: "Cabos",
      intro:
        "Cada cabo puxa um assunto de uma ponta à outra da linha: contrato, dados, tela, acesso, publicação. Siga um só e veja os tópicos na ordem em que um prepara o outro.",
    },
    projetos: {
      label: "Viagens (projetos)",
      short: "Viagens",
      icon: "projects",
      title: "Viagens",
      intro:
        "Do mural de recados aberto no celular de um vizinho a um produto usado por cinco pessoas durante um mês. Todos cabem na sua máquina, com programa gratuito; os dados são inventados, menos no último, que tem gente de verdade. E todos terminam com prova: cinquenta reservas disparadas e uma aceita, uma queda de rede, uma cópia restaurada com cronômetro.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Quem trabalha na linha inteira: cargos da porta de entrada à equipe de uma pessoa só, o que estudar e mostrar em cada um, cursos conferidos na página de quem oferece e perguntas de entrevista que cobram decisão, não definição.",
    },
    glossario: {
      label: "Placas (glossário)",
      short: "Placas",
      icon: "signpost",
      title: "Placas",
      intro:
        "As palavras que aparecem quando tela, servidor e banco conversam, explicadas pelo que fazem dentro de um produto. Cada termo leva aos tópicos em que é estudado.",
    },
    plano: {
      label: "Tabela de horários (plano de estudo)",
      short: "Horários",
      icon: "calendar",
      title: "Tabela de horários",
      intro:
        "Diga quantas horas tem por semana e saia com datas. O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada parada com um projeto. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "Antes da primeira viagem", timeline: "Paradas da linha" },
};
