import type { AreaBridge } from "@/domain/content";

// Só as passagens em que o outro lado muda o problema. O caminho de volta fica no arquivo da outra área.
export const BRIDGES: AreaBridge[] = [
  {
    from: "pc-o-que-o-modelo-recebe",
    to: "ia-como-llms-funcionam",
    kind: "aprofunda",
    why: "Aqui você sabe o que chega ao modelo a cada pedido. Lá está o que ele faz com esse texto para escolher a próxima palavra.",
  },
  {
    from: "pc-limpar-antes-de-colar",
    to: "ia-privacidade-etica-e-lgpd",
    kind: "aprofunda",
    why: "A tarja resolve o texto de hoje. Lá estão as bases legais, os princípios e os direitos de quem aparece nele.",
  },
  {
    from: "pc-texto-conta-busca-ou-regra",
    to: "ae-regra-fica-no-codigo",
    kind: "prepara",
    why: "Quem já separa texto, conta, busca e regra no papel reconhece, num sistema, a parte que não deve ficar com o modelo.",
  },
  {
    from: "pc-resposta-para-planilha",
    to: "ia-saidas-estruturadas",
    kind: "prepara",
    why: "Você pediu colunas e contou as linhas por fora. Lá o formato vira um esquema que a API obriga a resposta a seguir, e a conferência do valor continua sua.",
  },
  {
    from: "pc-ficha-de-contexto",
    to: "ia-claude-code-contexto-do-projeto",
    kind: "aprofunda",
    why: "A ficha de uma página vira um arquivo dentro do repositório, lido por um agente que mexe em código e precisa dela em toda sessão.",
  },
  {
    from: "pc-trecho-buscado-no-pedido",
    to: "ia-rag-fundamentos",
    kind: "prepara",
    why: "Depois de montar o pacote de trechos à mão, fica claro o que um buscador automático precisa entregar e como saber que entregou errado.",
  },
  {
    from: "pc-assistente-com-escopo",
    to: "ia-api-de-mensagens",
    kind: "prepara",
    why: "Escopo, recusa e encaminhamento já testados com gente continuam valendo quando o assistente passa a rodar dentro de um programa.",
  },
  {
    from: "pc-descrever-para-quem-nao-ve",
    to: "fe-acessibilidade",
    kind: "prepara",
    why: "A descrição certa ainda precisa chegar ao leitor de tela. Lá se testa a página inteira com ele e com o teclado.",
  },
  {
    from: "pc-linguagem-simples",
    to: "fe-texto-de-interface",
    kind: "aprofunda",
    why: "Do comunicado de uma página para o espaço de um botão, de uma mensagem de erro e de uma tela vazia.",
  },
  {
    from: "pc-amostra-pequena",
    to: "ae-comparar-versoes",
    kind: "aprofunda",
    why: "A conta da moeda resolve vinte casos numa planilha. Lá um programa reamostra um conjunto maior e devolve o intervalo da diferença.",
  },
  {
    from: "pc-prompt-como-molde",
    to: "ae-python-primeiros-registros",
    kind: "prepara",
    why: "Depois de ler e montar texto em Python, falta pouco para ler um arquivo com o registro das chamadas e contar o que falhou.",
  },
  {
    from: "pc-instrucao-escondida",
    to: "ae-conter-a-injecao",
    kind: "aprofunda",
    why: "Aqui a pessoa reconhece a ordem plantada num arquivo. Lá o sistema é montado para que ela chegue ao modelo e cause pouco estrago.",
  },
  {
    from: "pc-atacar-o-proprio-prompt",
    to: "cs-red-team-de-ia",
    kind: "aprofunda",
    why: "Você atacou o próprio texto, com dado inventado. Lá o alvo é um sistema inteiro, com método, escopo combinado e autorização por escrito.",
  },
  {
    from: "pc-mudar-de-familia",
    to: "ae-trocar-de-modelo",
    kind: "aprofunda",
    why: "O texto passou nos mesmos casos com o modelo novo. Lá a troca acontece com gente usando, em etapas e com caminho de volta.",
  },
  {
    from: "pc-resposta-para-planilha",
    to: "an-planilha-que-calcula",
    kind: "prepara",
    why: "A resposta chegou na planilha. Lá ela passa a calcular.",
  },
  {
    from: "pc-amostra-pequena",
    to: "an-intervalo",
    kind: "aprofunda",
    why: "Poucos casos dão uma folga grande. Lá você aprende a medi-la.",
  },
  {
    from: "pc-resumo-para-decidir",
    to: "an-relatorio-de-uma-pagina",
    kind: "aprofunda",
    why: "O resumo ajuda a decidir. Lá ele traz também a conta e o limite.",
  },
];
