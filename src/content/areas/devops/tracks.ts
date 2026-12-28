import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "dv-base",
    label: "Base e automação",
    description:
      "Terminal, serviço, Git, script e Python: o bastante para publicar, voltar e não fazer nada duas vezes à mão.",
    color: "#cfe6ee",
    icon: "terminal",
  },
  {
    id: "dv-fluxo",
    label: "Fluxo de entrega",
    description:
      "Ramo curto, revisão, número de versão e as medidas que dizem se a entrega vai bem.",
    color: "#7cc0ff",
    icon: "git",
  },
  {
    id: "dv-pipeline",
    label: "Pipeline",
    description:
      "A máquina que confere cada mudança: em que ordem, onde, em quanto tempo e com que poder.",
    color: "#9fe6b8",
    icon: "pipeline",
  },
  {
    id: "dv-artefato",
    label: "Pacote e imagem",
    description: "Construir uma vez, em contêiner enxuto, e levar o mesmo pacote até quem usa.",
    color: "#ffcf8a",
    icon: "package",
  },
  {
    id: "dv-protecao",
    label: "Segredo e origem",
    description:
      "Configuração por ambiente, segredo que troca sem parar e prova de onde veio cada peça.",
    color: "#ffa79b",
    icon: "key",
  },
  {
    id: "dv-infra",
    label: "Infraestrutura em arquivo",
    description:
      "Descrever, ler o plano, guardar o estado, dividir em módulos e descobrir o desvio.",
    color: "#c8b8ff",
    icon: "layers",
  },
  {
    id: "dv-cluster",
    label: "Cluster",
    description:
      "Kubernetes para vários serviços: subir, abrir a entrada, cercar, atualizar e investigar.",
    color: "#7fe0e6",
    icon: "container",
  },
  {
    id: "dv-sinais",
    label: "Observabilidade",
    description:
      "Métrica, registro e rastro de muitos serviços, com pergunta antes e conta no fim.",
    color: "#e9ec8e",
    icon: "gauge",
  },
  {
    id: "dv-publicacao",
    label: "Publicação e volta",
    description: "Entregar por Git, publicar aos poucos, mudar o banco e voltar em minutos.",
    color: "#ffb0d4",
    icon: "switch",
  },
  {
    id: "dv-confianca",
    label: "Confiabilidade",
    description: "Indicador, meta, orçamento de erro, carga, falha provocada e retomada.",
    color: "#a8c8ff",
    icon: "shield",
  },
  {
    id: "dv-incidentes",
    label: "Incidentes e plantão",
    description:
      "Escala que se sustenta, condução calma, diagnóstico com prova e análise sem culpado.",
    color: "#ff9d6e",
    icon: "bell",
  },
  {
    id: "dv-plataforma",
    label: "Plataforma, custo e carreira",
    description:
      "Caminho pronto para outras equipes, conta com dono, agente com limite e trabalho à mostra.",
    color: "#d9c7ae",
    icon: "building",
  },
];
