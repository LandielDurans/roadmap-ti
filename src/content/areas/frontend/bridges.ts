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
  {
    from: "fe-nextjs",
    to: "fs-escolher-a-costura",
    kind: "aprofunda",
    why: "Você conhece as peças do framework. Lá se decide qual delas liga a tela ao servidor em cada caso.",
  },
  {
    from: "fe-dados-e-mutacoes",
    to: "fs-invalidar-ao-gravar",
    kind: "aprofunda",
    why: "A tela já se renova. Lá o assunto é tudo que uma gravação torna velho, do banco à aba do vizinho.",
  },
  {
    from: "fe-formularios",
    to: "fs-formulario-de-ponta-a-ponta",
    kind: "aprofunda",
    why: "O formulário está bem desenhado. Falta levá-lo até a linha gravada, com transação e recusa do banco.",
  },
  {
    from: "fe-testes-de-interface",
    to: "fs-testar-a-acao-com-banco",
    kind: "aprofunda",
    why: "Os testes param na tela. Lá eles atravessam a ação e conferem a tabela.",
  },
  {
    from: "fe-publicar-e-medir",
    to: "fs-publicar-com-gente-dentro",
    kind: "aprofunda",
    why: "Publicar tela é trocar arquivo. Com banco junto, a versão velha e a nova convivem.",
  },
  {
    from: "fe-typescript",
    to: "fs-esquema-na-porta",
    kind: "aprofunda",
    why: "O tipo some quando o programa roda. Lá um esquema confere o dado de verdade e devolve o tipo.",
  },
  {
    from: "fe-publicar-e-medir",
    to: "dv-caminho-da-mudanca",
    kind: "aprofunda",
    why: "Publicar a tela leva minutos. Aqui aparece o caminho quando há serviço, banco e fila atrás dela.",
  },
  {
    from: "fe-visualizacao-de-dados",
    to: "an-eixo-e-escala",
    kind: "aprofunda",
    why: "Você desenha o gráfico. Lá se mede quanto ele exagera.",
  },
  {
    from: "fe-visualizacao-de-dados",
    to: "an-forma-que-responde",
    kind: "prepara",
    why: "Antes do componente, descartar as formas que respondem pior.",
  },
  {
    from: "fe-publicar-e-medir",
    to: "an-tamanho-e-prazo",
    kind: "aprofunda",
    why: "O experimento está no ar. Lá se calcula se há gente bastante para ele responder.",
  },
  {
    from: "fe-ux-e-fluxos",
    to: "an-funil",
    kind: "aprofunda",
    why: "Você redesenhou o fluxo. Lá se vê em que passo as pessoas param.",
  },
];
