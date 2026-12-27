import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "ae-base",
    label: "Base de Python e método",
    description:
      "O modo de trabalhar e a linguagem na medida: registro, tipo, espera simultânea e um modelo simulado para errar de graça.",
    color: "#f5b8ff",
    icon: "terminal",
  },
  {
    id: "ae-dados",
    label: "Dados do sistema",
    description:
      "Arquivo, consulta, caso, rótulo, conversa e exemplo de treino: tudo que entra, fica guardado e precisa de dono.",
    color: "#8fd3ff",
    icon: "data",
  },
  {
    id: "ae-qualidade",
    label: "Qualidade e avaliação",
    description: "Do requisito que pode reprovar ao portão no merge: como saber que ficou melhor.",
    color: "#ffd166",
    icon: "target",
  },
  {
    id: "ae-servico",
    label: "Serviço e contrato",
    description:
      "O que cerca a chamada ao modelo: porta única, saída conferida, rota, streaming, fila e lote.",
    color: "#9dd9c3",
    icon: "plug",
  },
  {
    id: "ae-confianca",
    label: "Falha, tempo e custo",
    description:
      "Repetir, limitar, guardar, desviar e medir: o serviço continua de pé e a conta fecha.",
    color: "#ffab76",
    icon: "gauge",
  },
  {
    id: "ae-busca",
    label: "Documentos em produção",
    description: "Carga diária, índice, permissão e vigilância da busca que alimenta a resposta.",
    color: "#b9c4ff",
    icon: "search",
  },
  {
    id: "ae-agentes",
    label: "Agentes e ferramentas",
    description: "Ferramenta que aguenta erro, efeito único, retomada, aprovação e isolamento.",
    color: "#7ee0e6",
    icon: "bot",
  },
  {
    id: "ae-operacao",
    label: "Operação e publicação",
    description:
      "Rastro, meta, alerta, publicação gradual, incidente e melhoria: o sistema depois do lançamento.",
    color: "#c3e88d",
    icon: "activity",
  },
  {
    id: "ae-protecao",
    label: "Segurança, privacidade e norma",
    description:
      "Limitar o estrago, agir em nome de alguém, atender o titular e provar que cumpre.",
    color: "#ff9aa8",
    icon: "shield",
  },
  {
    id: "ae-modelos",
    label: "Modelo próprio",
    description:
      "Hospedar, servir, dimensionar e ajustar modelo aberto quando a conta e o dado pedem.",
    color: "#d7b8ff",
    icon: "server",
  },
  {
    id: "ae-carreira",
    label: "Pessoas e carreira",
    description:
      "Combinar com produto e jurídico, desenhar no quadro, montar portfólio e passar na entrevista.",
    color: "#f3d9b1",
    icon: "briefcase",
  },
];
