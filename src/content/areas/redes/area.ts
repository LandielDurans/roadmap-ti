import type { Area } from "@/domain/content";

export const AREA: Area = {
  id: "redes",
  order: 12,
  label: "Engenharia de redes",
  short: "Redes",
  icon: "router",
  headline: "Engenharia de redes: do primeiro cabo ao BGP, IPv6 e automação em produção",
  tagline:
    "Sub-redes, comutação, TCP/QUIC, DNS, IPv6, OSPF, BGP com RPKI, Wi-Fi, VPNs, spine-leaf e rede como código.",
  summary:
    "Toda aplicação depende de pacotes cruzando cabos, switches, roteadores e operadoras sem se perder pelo caminho. Aqui você aprende a projetar, operar, proteger e automatizar redes de ponta a ponta, do zero até um laboratório completo com roteamento real.",
  destination: "Do zero a projetar, operar e automatizar redes reais",
  tabs: {
    inicio: {
      label: "Central (início)",
      short: "Central",
      icon: "router",
      title: "Central",
      intro: "",
    },
    roadmap: {
      label: "Mesa de comutação (roadmap)",
      short: "Mesa",
      icon: "cable",
      title: "Mesa de comutação",
      intro:
        "Do primeiro pacote à operação automatizada: comece pelos quadros iniciais se nunca configurou um roteador, ou pule direto para roteamento, BGP, Wi-Fi ou EVPN. Filtre por cordão, prioridade e status para montar seu caminho.",
    },
    trilhas: {
      label: "Cordões (trilhas)",
      short: "Cordões",
      icon: "graph",
      title: "Cordões",
      intro:
        "Cada cordão atravessa os quadros ligando um fio de conhecimento contínuo — como endereçamento IPv6, BGP de borda, segurança ou automação. Siga uma trilha isolada respeitando a ordem dos pré-requisitos.",
    },
    projetos: {
      label: "Ligações (projetos)",
      short: "Ligações",
      icon: "plug",
      title: "Ligações",
      intro:
        "Do plano IPv4 VLSM do conservatório Contratempo a uma fábrica spine-leaf com BGP EVPN e validação automática no CI. Todos rodam na própria máquina com ferramentas gratuitas e terminam com testes objetivos no fio.",
    },
    carreira: {
      label: "Carreira & Entrevistas",
      short: "Carreira",
      icon: "career",
      title: "Carreira & Entrevistas",
      intro:
        "Do plantão de NOC à arquitetura e NetDevOps: papéis da área, tópicos centrais de cada vaga, cursos oficiais conferidos e perguntas técnicas que cobram raciocínio de encaminhamento e diagnóstico, não decoreba.",
    },
    glossario: {
      label: "Catálogo de sinais (glossário)",
      short: "Sinais",
      icon: "book",
      title: "Catálogo de sinais",
      intro:
        "Termos, protocolos e siglas usados no laboratório e na operação de redes, explicados pelo papel concreto que cumprem no tráfego. Cada entrada aponta para os tópicos onde o assunto é praticado.",
    },
    plano: {
      label: "Escala de quadro (plano de estudo)",
      short: "Escala",
      icon: "calendar",
      title: "Escala de quadro",
      intro:
        "Ritmo constante evita esquecer máscaras e comandos entre uma semana e outra. O plano respeita pré-requisitos, separa tempo para revisão espaçada (1, 3 e 8 semanas depois) e fecha cada etapa com um laboratório verificável.",
    },
  },
  labels: { setup: "Antes do primeiro cordão", timeline: "Quadros da central" },
};
