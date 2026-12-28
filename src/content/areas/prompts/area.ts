import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "prompts",
  order: 19,
  label: "Prompts e engenharia de contexto",
  short: "Prompts",
  icon: "pen",
  headline: "Prompts: o pedido que chega inteiro a quem vai ler",
  tagline:
    "Pedido claro, exemplo, documento longo, imagem, tom, teste e proteção. Só uma fase tem código.",
  summary:
    "Um pedido é uma carta para quem não está na sala: quem lê só tem o que veio no envelope. Aqui você aprende a escrever o que falta, escolher o que vai junto, conferir o que voltou e provar que a versão nova ficou melhor. Serve para quem nunca programou.",
  destination: "Do primeiro pedido a prompts testados e usados por uma equipe",
  tabs: {
    inicio: {
      label: "Balcão (início)",
      short: "Balcão",
      icon: "house",
      title: "Balcão",
      intro: "",
    },
    roadmap: {
      label: "Álbum de selos (roadmap)",
      short: "Álbum",
      icon: "grid",
      title: "Álbum de selos",
      intro:
        "Cada fase é um selo, e o barbante mostra a ordem. Quem começa agora segue do selo 0 em diante. Quem não quer programar pode pular o selo 10 e continuar. Filtre por trilha, prioridade e status e abra um tópico para estudar.",
    },
    trilhas: {
      label: "Escaninhos (trilhas)",
      short: "Escaninhos",
      icon: "kanban",
      title: "Escaninhos",
      intro:
        "Os mesmos tópicos separados por assunto, como cartas no escaninho certo. Escolha um, como documentos ou língua e tom, e siga na ordem em que um tópico prepara o outro.",
    },
    projetos: {
      label: "Encomendas (projetos)",
      short: "Encomendas",
      icon: "package",
      title: "Encomendas",
      intro:
        "Trabalho para entregar a alguém: respostas de atendimento, um texto conferido, uma ata, um assistente de uma tarefa só. Cada encomenda termina com uma prova que outra pessoa consegue repetir.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Onde escrever bons pedidos faz parte do trabalho: o que cada cargo faz, o que estudar e mostrar, cursos conferidos na página oficial e perguntas de entrevista com resposta comentada.",
    },
    glossario: {
      label: "Guia postal (glossário)",
      short: "Guia",
      icon: "book",
      title: "Guia postal",
      intro:
        "As palavras que aparecem quando se fala com um modelo, em português claro e com exemplo do dia a dia. Cada termo leva aos tópicos em que é estudado.",
    },
    plano: {
      label: "Coletas (plano de estudo)",
      short: "Coletas",
      icon: "calendar",
      title: "Coletas",
      intro:
        "A coleta passa em dia certo, e o estudo também pode ter hora marcada. O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada fase com uma encomenda. Tópicos concluídos ficam de fora.",
    },
  },
  labels: { setup: "O que levar ao balcão", timeline: "Selos do álbum" },
};
