import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "fs-base",
    label: "Base",
    description:
      "Programar o bastante para uma ação sair da tela, passar pelo servidor e parar numa tabela.",
    color: "#e8f4ef",
    icon: "sparkles",
  },
  {
    id: "fs-contrato",
    label: "Contrato entre as pontas",
    description:
      "Endereço, tipo, esquema e erro combinados entre quem pede e quem responde, inclusive quando mudam.",
    color: "#6ef7dc",
    icon: "handshake",
  },
  {
    id: "fs-dados",
    label: "Banco visto da tela",
    description: "Tabela, regra, consulta e migração que nascem do que a tela precisa mostrar.",
    color: "#a9c8ff",
    icon: "table",
  },
  {
    id: "fs-tela",
    label: "Tela que lê",
    description:
      "Componentes, o que roda no servidor e no navegador, listas, espera, vazio e recusa.",
    color: "#ffc2d4",
    icon: "window",
  },
  {
    id: "fs-gravar",
    label: "Tela que grava",
    description: "Formulário, erro no campo, clique repetido, duas pessoas editando e desfazer.",
    color: "#ffb08f",
    icon: "pen",
  },
  {
    id: "fs-acesso",
    label: "Conta e permissão",
    description: "Sessão, senha, conta de fora, papéis, vários clientes e o direito de sair.",
    color: "#ffd98a",
    icon: "key",
  },
  {
    id: "fs-tempo",
    label: "Cache e tempo real",
    description: "Onde está cada cópia do dado, quem a renova e como a tela fica sabendo.",
    color: "#8fd8f0",
    icon: "repeat",
  },
  {
    id: "fs-fora",
    label: "Arquivos e integrações",
    description: "Upload, fila, e-mail, serviço de terceiro, webhook e cobrança em teste.",
    color: "#cdb6ff",
    icon: "plug",
  },
  {
    id: "fs-prova",
    label: "Testes da fatia",
    description:
      "O teste certo para cada medo, com banco de verdade, navegador e tabela de permissões.",
    color: "#d2ee8c",
    icon: "flask",
  },
  {
    id: "fs-noar",
    label: "No ar e à vista",
    description: "Empacotar, publicar, voltar atrás, registrar, medir e segurar abuso.",
    color: "#ffa3a3",
    icon: "rocket",
  },
  {
    id: "fs-manter",
    label: "Manter e crescer",
    description: "Atendimento, uso medido, pastas, dependências e troca de peça sem parar.",
    color: "#e3c7a1",
    icon: "wrench",
  },
  {
    id: "fs-oficio",
    label: "Ofício e carreira",
    description:
      "Recortar, escolher tecnologia, trabalhar com agente, passar o posto e se apresentar.",
    color: "#b9d3c9",
    icon: "career",
  },
];
