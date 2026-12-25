import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "cs-fund",
    label: "Fundamentos",
    description:
      "Redes, Linux, Windows, programação e criptografia: ninguém protege nem testa o que não entende.",
    color: "#a3e635",
    icon: "terminal",
  },
  {
    id: "cs-web",
    label: "Web, APIs & Aplicações",
    description: "Falhas de aplicações web, APIs, mobile e IA, do teste à correção no código.",
    color: "#38bdf8",
    icon: "globe",
  },
  {
    id: "cs-infra",
    label: "Redes & Infraestrutura",
    description: "Identidade, segmentação, Active Directory e redes sem fio.",
    color: "#fbbf24",
    icon: "network",
  },
  {
    id: "cs-nuvem",
    label: "Nuvem & Contêineres",
    description: "Responsabilidade compartilhada, identidade em nuvem, contêineres e Kubernetes.",
    color: "#22d3ee",
    icon: "cloud",
  },
  {
    id: "cs-blue",
    label: "Defesa (Blue Team)",
    description: "Hardening, SIEM, detecção, resposta a incidentes, forense e hunting.",
    color: "#93c5fd",
    icon: "shield",
  },
  {
    id: "cs-red",
    label: "Ofensiva autorizada (Red Team)",
    description: "Pentest e simulação de adversários, sempre com escopo e autorização por escrito.",
    color: "#f87171",
    icon: "crosshair",
  },
  {
    id: "cs-bin",
    label: "Binários & Pesquisa",
    description: "Memória, assembly, engenharia reversa, fuzzing e análise de malware.",
    color: "#fb923c",
    icon: "binary",
  },
  {
    id: "cs-intel",
    label: "Inteligência & Nível de Estado",
    description: "APTs, atribuição, infraestrutura crítica, defesa nacional e gestão de crise.",
    color: "#c084fc",
    icon: "radar",
  },
  {
    id: "cs-grc",
    label: "Lei, Risco & Governança",
    description: "Autorização, legislação, modelagem de ameaças, normas e LGPD.",
    color: "#5eead4",
    icon: "scale",
  },
  {
    id: "cs-carreira",
    label: "Carreira",
    description: "Relatórios, certificações, portfólio, entrevistas e caminhos no Brasil.",
    color: "#f472b6",
    icon: "briefcase",
  },
];
