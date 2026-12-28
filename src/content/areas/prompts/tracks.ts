import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "pc-especificar",
    label: "Especificação",
    description:
      "Quem lê, o que conta como pronto, limites, exceções e regras que não brigam entre si.",
    color: "#dbe7f5",
    icon: "pen",
  },
  {
    id: "pc-forma",
    label: "Exemplos e molde",
    description: "O que o modelo copia, em que ordem lê e com que forma devolve.",
    color: "#ffd79a",
    icon: "puzzle",
  },
  {
    id: "pc-verificar",
    label: "Conferência",
    description: "Dividir, pedir o trecho, perguntar de fora e não empurrar a resposta.",
    color: "#9fe0c8",
    icon: "search",
  },
  {
    id: "pc-contexto",
    label: "Janela de contexto",
    description: "O que entra, quanto ocupa, o que atrapalha e o que já venceu.",
    color: "#a9c4ff",
    icon: "window",
  },
  {
    id: "pc-documentos",
    label: "Documentos e busca",
    description: "Preparar arquivo, extrair, resumir, comparar e pesquisar com a fonte aberta.",
    color: "#e6c9a8",
    icon: "book",
  },
  {
    id: "pc-conversa",
    label: "Conversa e agentes",
    description: "Instrução fixa, passagem, memória, assistente, ferramenta e ordem de serviço.",
    color: "#c9b8ff",
    icon: "message",
  },
  {
    id: "pc-midia",
    label: "Imagem e áudio",
    description:
      "Ler foto e formulário, descrever para quem não vê, virar áudio em ata e pedir imagem.",
    color: "#ffb3c7",
    icon: "eye",
  },
  {
    id: "pc-lingua",
    label: "Língua e tom",
    description: "Português do Brasil, tradução, linguagem simples, voz da casa e estereótipo.",
    color: "#b8e986",
    icon: "quote",
  },
  {
    id: "pc-cuidado",
    label: "Dados, direitos e defesa",
    description:
      "O que não se cola, o que se pode publicar, a norma da profissão e a ordem escondida.",
    color: "#ff9b8a",
    icon: "shield",
  },
  {
    id: "pc-teste",
    label: "Teste e comparação",
    description: "Casos, ficha de nota, rodada anotada e a conta que separa ganho de sorte.",
    color: "#8fdcf0",
    icon: "scale",
  },
  {
    id: "pc-codigo",
    label: "Python de apoio",
    description:
      "Molde com campos, conferência por regra, orçamento e placar, do zero e só com texto.",
    color: "#f0e08a",
    icon: "terminal",
  },
  {
    id: "pc-oficio",
    label: "Equipe e carreira",
    description: "Prompt com dono e histórico, revisão, biblioteca, mudança de modelo e portfólio.",
    color: "#d3dbe6",
    icon: "handshake",
  },
];
