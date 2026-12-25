import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "be-fund",
    label: "Fundamentos",
    description: "Lógica, terminal, Git, redes e HTTP: o chão que todo servidor pisa.",
    color: "#fcd34d",
    icon: "terminal",
  },
  {
    id: "be-java",
    label: "Java & JVM",
    description:
      "A linguagem, a biblioteca padrão, a concorrência e a máquina virtual que executa tudo.",
    color: "#fb923c",
    icon: "coffee",
  },
  {
    id: "be-dados",
    label: "Dados & Persistência",
    description: "SQL, PostgreSQL, JPA, migrações, NoSQL e cache: guardar certo e ler rápido.",
    color: "#38bdf8",
    icon: "data",
  },
  {
    id: "be-spring",
    label: "Spring & APIs",
    description: "Spring Boot, REST, validação, contratos e outros estilos de API.",
    color: "#4ade80",
    icon: "leaf",
  },
  {
    id: "be-arq",
    label: "Arquitetura & Sistemas distribuídos",
    description: "Limites de módulo, eventos, resiliência, consistência e desenho de sistemas.",
    color: "#a5b4fc",
    icon: "network",
  },
  {
    id: "be-ops",
    label: "Nuvem & Operação",
    description: "Contêineres, entrega contínua, Kubernetes, observabilidade e carga.",
    color: "#22d3ee",
    icon: "cloud",
  },
  {
    id: "be-seg",
    label: "Segurança",
    description:
      "Autenticação, autorização e defesa das falhas que mais aparecem em aplicações web.",
    color: "#f87171",
    icon: "shield",
  },
  {
    id: "be-ia",
    label: "IA no back-end",
    description:
      "LLMs, Claude em Java, Spring AI, busca vetorial, RAG, agentes e avaliação em produção.",
    color: "#c084fc",
    icon: "sparkles",
  },
  {
    id: "be-qualidade",
    label: "Testes & Qualidade",
    description: "Testes unitários e de integração, código limpo e padrões que se sustentam.",
    color: "#a3e635",
    icon: "listChecks",
  },
  {
    id: "be-carreira",
    label: "Carreira",
    description: "Portfólio, comunicação, entrevistas e crescimento até sênior.",
    color: "#f472b6",
    icon: "briefcase",
  },
];
