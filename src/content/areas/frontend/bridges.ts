import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "fe-assincrono-e-rede",
    to: "be-apis-rest-com-spring",
    kind: "prepara",
    why: "Você já trata espera e erro na tela. Agora veja quem decide o status, a paginação e o formato da resposta.",
  },
  {
    from: "fe-seguranca-no-front",
    to: "cs-xss-csrf-e-navegador",
    kind: "aprofunda",
    why: "As defesas que você aplica aqui, vistas por quem tenta passar por elas num laboratório seu.",
  },
  {
    from: "fe-briefing-para-ia",
    to: "ia-exemplos-papeis-e-formato",
    kind: "aprofunda",
    why: "Um bom briefing já diz o quê e para quem. Exemplos, papel e formato fazem a resposta sair parecida todas as vezes.",
  },
  {
    from: "fe-chat-e-copilotos",
    to: "ia-api-de-mensagens",
    kind: "prepara",
    why: "Com a forma da conversa decidida, falta o que há por trás dela: papéis, histórico, streaming e motivo de parada.",
  },
  {
    from: "fe-conteudo-com-ia",
    to: "pc-voz-da-casa",
    kind: "aprofunda",
    why: "Da sua voz para a voz de uma instituição, escrita por muita gente com a mesma ficha.",
  },
  {
    from: "fe-voz-imagem-e-arquivos",
    to: "pc-perguntar-sobre-imagem",
    kind: "aprofunda",
    why: "O arquivo chega pela tela. Lá está o que o modelo costuma ler errado nele, e como conferir.",
  },
];
