import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "bd-sql",
    label: "SQL",
    description:
      "Perguntar, juntar, resumir, comparar e gravar em conjunto, com a resposta conferida por outro caminho.",
    color: "#b9d46a",
    icon: "table",
  },
  {
    id: "bd-modelo",
    label: "Modelagem",
    description:
      "O que é um fato, o que o identifica, que regra ele obedece e quando repetir de propósito.",
    color: "#f2c078",
    icon: "ruler",
  },
  {
    id: "bd-motor",
    label: "Por dentro do banco",
    description:
      "Página, memória, registro de escrita, versão da linha e faxina: a explicação por trás do resto.",
    color: "#d8c3a5",
    icon: "microchip",
  },
  {
    id: "bd-desempenho",
    label: "Desempenho",
    description: "Índice, plano, estimativa e a consulta lenta achada com medida.",
    color: "#f7e08a",
    icon: "gauge",
  },
  {
    id: "bd-concorrencia",
    label: "Concorrência",
    description: "Transação, isolamento, trava, impasse e disputa, provocados com duas sessões.",
    color: "#ffa38f",
    icon: "handshake",
  },
  {
    id: "bd-operacao",
    label: "Administração",
    description: "Servidor, conexões, vigilância, manutenção, dia ruim e banco gerenciado.",
    color: "#8fd6c1",
    icon: "sliders",
  },
  {
    id: "bd-copia",
    label: "Cópia e recuperação",
    description: "Promessa, cópia, volta a um instante, ensaio e dado corrompido.",
    color: "#7fd9e8",
    icon: "history",
  },
  {
    id: "bd-escala",
    label: "Réplica e escala",
    description: "Segundo servidor, atraso, troca de líder, partição e acordo entre máquinas.",
    color: "#9ecbff",
    icon: "component",
  },
  {
    id: "bd-mudanca",
    label: "Mudança com o banco no ar",
    description: "Alterar tabela, corrigir em volume, subir de versão e trocar de banco.",
    color: "#e7b7f0",
    icon: "wrench",
  },
  {
    id: "bd-seguranca",
    label: "Segurança e privacidade",
    description:
      "Permissão, regra por linha, cifra, trilha, dado pessoal e ataque ao próprio laboratório.",
    color: "#ffb3c7",
    icon: "key",
  },
  {
    id: "bd-outros",
    label: "Outros modelos",
    description: "Documento, chave e valor, coluna larga, grafo, série, mapa, vetor e arquivo.",
    color: "#c9c2ff",
    icon: "puzzle",
  },
  {
    id: "bd-carreira",
    label: "Carreira",
    description: "Outros relacionais, assistente de IA, portfólio e entrevista.",
    color: "#a9e59b",
    icon: "briefcase",
  },
];
