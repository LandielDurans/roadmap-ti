import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "fe-fase-0",
    order: 0,
    code: "FASE 0",
    title: "Olhar antes de codar",
    description:
      "Pensar melhor que a ferramenta: julgamento, processo criativo, repertório e como a web chega até a tela.",
    outcomes: [
      "Você separa opinião, evidência e gosto ao avaliar uma tela.",
      "Você gera muitas direções e escolhe uma com critério.",
      "Você explica o caminho do endereço digitado até os pixels.",
    ],
    milestoneProjectIds: ["fe-p01-dez-direcoes"],
  },
  {
    id: "fe-fase-1",
    order: 1,
    code: "FASE 1",
    title: "HTML e CSS de verdade",
    description: "A base que a IA mais erra e que você precisa saber corrigir.",
    outcomes: [
      "Você escreve HTML que funciona sem CSS e com leitor de tela.",
      "Você monta qualquer layout com Flexbox e Grid sem número mágico.",
      "Você faz um componente se adaptar ao espaço que tem.",
    ],
    milestoneProjectIds: ["fe-p02-pagina-que-resiste"],
  },
  {
    id: "fe-fase-2",
    order: 2,
    code: "FASE 2",
    title: "Design que funciona",
    description:
      "Hierarquia, tipografia, cor, fluxo e texto: decidir com critério, não com enfeite.",
    outcomes: [
      "Você explica por que o olho vai aonde vai.",
      "Você escolhe tipografia e cor com contraste medido.",
      "Você escreve texto de interface que resolve a dúvida.",
      "Você transforma decisões em tokens reutilizáveis.",
    ],
    milestoneProjectIds: ["fe-p03-sistema-visual"],
  },
  {
    id: "fe-fase-3",
    order: 3,
    code: "FASE 3",
    title: "JavaScript e TypeScript",
    description: "A linguagem da interface, com tipos que pegam o erro antes do usuário.",
    outcomes: [
      "Você explica o laço de eventos com um exemplo.",
      "Você busca dados tratando espera, erro e cancelamento.",
      "Você modela estados impossíveis de representar errado.",
    ],
    milestoneProjectIds: ["fe-p04-componente-acessivel"],
  },
  {
    id: "fe-fase-4",
    order: 4,
    code: "FASE 4",
    title: "React e Next.js",
    description: "Componentes, estado, servidor e dados, com o porquê de cada decisão.",
    outcomes: [
      "Você decide onde o estado mora e justifica.",
      "Você separa o que roda no servidor do que roda no navegador.",
      "Você monta uma biblioteca pequena de componentes.",
    ],
    milestoneProjectIds: ["fe-p05-painel-de-dados"],
  },
  {
    id: "fe-fase-5",
    order: 5,
    code: "FASE 5",
    title: "Criar telas com IA",
    description:
      "Do briefing ao código: dirigir a IA como direção de arte, com crítica e iteração por imagem.",
    outcomes: [
      "Você escreve um briefing que gera telas diferentes do padrão.",
      "Você itera com captura de tela e critério, não com adjetivo.",
      "Você tem uma skill de front-end testada e barata.",
    ],
    milestoneProjectIds: ["fe-p06-tela-dirigida"],
  },
  {
    id: "fe-fase-6",
    order: 6,
    code: "FASE 6",
    title: "Interfaces para produtos com IA",
    description: "Desenhar e construir a tela de quem conversa, espera, confere e aprova uma IA.",
    outcomes: [
      "Você mostra resposta em fluxo sem a tela pular.",
      "Você deixa claro o que a IA fez, com que fonte e como desfazer.",
      "Você trata lentidão, erro e recusa como parte do design.",
    ],
    milestoneProjectIds: ["fe-p07-copiloto"],
  },
  {
    id: "fe-fase-7",
    order: 7,
    code: "FASE 7",
    title: "Movimento, dados e 3D",
    description: "Expressão com propósito: animar, visualizar e contar história sem pesar.",
    outcomes: [
      "Você anima para explicar mudança e respeita quem prefere menos movimento.",
      "Você escolhe o gráfico pela pergunta.",
      "Você usa 3D quando ele ajuda e mede o custo.",
    ],
    milestoneProjectIds: ["fe-p08-historia-visual"],
  },
  {
    id: "fe-fase-8",
    order: 8,
    code: "FASE 8",
    title: "Qualidade de produção",
    description: "Acessível, rápido, testado, seguro e medido.",
    outcomes: [
      "Você navega o produto inteiro só com teclado.",
      "Você acha o que atrasa a página com medição.",
      "Você impede regressão visual e funcional no pipeline.",
    ],
    milestoneProjectIds: ["fe-p05-painel-de-dados", "fe-p07-copiloto"],
  },
  {
    id: "fe-fase-9",
    order: 9,
    code: "FASE 9",
    title: "Conteúdo, portfólio e carreira",
    description: "Criar conteúdo que vale a leitura, criticar design e mostrar o que você sabe.",
    outcomes: [
      "Você produz conteúdo com ponto de vista, fonte e revisão.",
      "Você dá e recebe crítica de design sem virar disputa de gosto.",
      "Você apresenta um caso com problema, decisão e resultado.",
    ],
    milestoneProjectIds: ["fe-p08-historia-visual"],
  },
];
