import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "ia-fund",
    label: "Fundamentos de IA",
    description: "O que é IA, como um LLM funciona por dentro e onde ele falha.",
    color: "#7dd3fc",
    icon: "brain",
  },
  {
    id: "ia-prompt",
    label: "Prompt & Contexto",
    description: "Pedir com precisão, dar exemplos, decompor e escolher o que entra na janela.",
    color: "#fcd34d",
    icon: "message",
  },
  {
    id: "ia-claude",
    label: "Claude na prática",
    description: "App, Projetos, skills, Claude Code e API: usar o Claude com exatidão.",
    color: "#f0a58a",
    icon: "sparkles",
  },
  {
    id: "ia-busca",
    label: "Embeddings & Busca",
    description: "Vetores, índices, busca lexical e híbrida, ingestão de documentos.",
    color: "#5eead4",
    icon: "search",
  },
  {
    id: "ia-rag",
    label: "RAG",
    description: "Recuperar o trecho certo e responder com fonte, inclusive dizendo que não sabe.",
    color: "#4ade80",
    icon: "layers",
  },
  {
    id: "ia-grafos",
    label: "Grafos & GraphRAG",
    description: "Grafos de conhecimento, Cypher, extração de relações, busca local e global.",
    color: "#c084fc",
    icon: "graph",
  },
  {
    id: "ia-agentes",
    label: "Agentes & MCP",
    description: "Ferramentas, padrões de agente, MCP, múltiplos agentes e aprovação humana.",
    color: "#a5b4fc",
    icon: "bot",
  },
  {
    id: "ia-qualidade",
    label: "Avaliação, Segurança & Ética",
    description: "Evals, prompt injection, privacidade e uso responsável.",
    color: "#f87171",
    icon: "shield",
  },
  {
    id: "ia-producao",
    label: "Produção & Modelos",
    description: "Custo, latência, operação, modelos abertos, fine-tuning e arquitetura.",
    color: "#fb923c",
    icon: "gauge",
  },
  {
    id: "ia-carreira",
    label: "Carreira",
    description: "Portfólio com medida, entrevistas e atualização contínua.",
    color: "#f472b6",
    icon: "briefcase",
  },
  {
    id: "ia-skills",
    label: "Skills & Economia",
    description:
      "Skills cirúrgicas, testadas e medidas; contexto enxuto, modelo certo e o menor gasto para a melhor resposta.",
    color: "#fda4af",
    icon: "crosshair",
  },
  {
    id: "ia-modelos",
    label: "Modelos por dentro",
    description:
      "Do autograd ao LLM treinado do zero: dados, GPU, quantização e inferência em larga escala.",
    color: "#c4b5fd",
    icon: "layers",
  },
];
